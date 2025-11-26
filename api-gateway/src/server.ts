import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createProxyMiddleware } from 'http-proxy-middleware';
import jwt from 'jsonwebtoken';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
// CORS configuration - allow frontend origin
app.use(cors({
  origin: [
    'http://localhost:5173', 
    'http://localhost:3000', 
    'http://localhost:5174',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174',
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['Authorization'],
}));

// Handle preflight requests
app.options('*', cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  if (req.path.startsWith('/api/auth')) {
    console.log(`[API Gateway] Incoming ${req.method} ${req.originalUrl || req.path}`);
    console.log(`[API Gateway] Request Body:`, JSON.stringify(req.body, null, 2));
    console.log(`[API Gateway] Request Headers:`, {
      'content-type': req.headers['content-type'],
      'origin': req.headers.origin,
      'authorization': req.headers.authorization ? 'Bearer ***' : undefined,
    });
  }
  next();
});

// Service URLs
const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://localhost:5001';
const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:5002';
const CART_SERVICE_URL = process.env.CART_SERVICE_URL || 'http://localhost:5003';
const ORDER_SERVICE_URL = process.env.ORDER_SERVICE_URL || 'http://localhost:5004';
const PAYMENT_SERVICE_URL = process.env.PAYMENT_SERVICE_URL || 'http://localhost:5005';

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'OK', service: 'API Gateway' });
});

// Authentication middleware (skip for auth routes)
const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  // Skip authentication for public routes
  // req.path is relative to mount point, so /api/auth becomes /auth when mounted at /api
  const publicPaths = [
    '/auth/register',
    '/auth/login',
    '/api/auth/register',
    '/api/auth/login',
  ];
  
  const isPublicPath = publicPaths.some(path => 
    req.path === path || req.path.startsWith(path + '/')
  );
  
  if (
    isPublicPath ||
    (req.path.startsWith('/products') && req.method === 'GET') ||
    (req.path.startsWith('/categories') && req.method === 'GET') ||
    (req.path.startsWith('/brands') && req.method === 'GET') ||
    (req.path.startsWith('/api/products') && req.method === 'GET') ||
    (req.path.startsWith('/api/categories') && req.method === 'GET') ||
    (req.path.startsWith('/api/brands') && req.method === 'GET')
  ) {
    return next();
  }

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    (req as any).user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

// Proxy routes - Auth routes FIRST (before auth middleware)
// User Service - Auth endpoints (public, no auth required)
app.use(
  '/api/auth',
  createProxyMiddleware({
    target: USER_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {
      '^/api/auth': '/api/auth',
    },
    onProxyReq: (proxyReq, req: any, res) => {
      console.log(`[API Gateway] Proxying ${req.method} ${req.originalUrl || req.url} to User Service at ${USER_SERVICE_URL}`);
      console.log(`[API Gateway] Request Body:`, JSON.stringify(req.body, null, 2));
      
      // When express.json() has parsed the body, the original stream is consumed
      // We need to manually write the parsed body to the proxy request
      if (req.body && Object.keys(req.body).length > 0 && req.method !== 'GET' && req.method !== 'HEAD') {
        const bodyData = JSON.stringify(req.body);
        // Remove any existing content-length header
        proxyReq.removeHeader('content-length');
        // Set headers
        proxyReq.setHeader('Content-Type', 'application/json');
        proxyReq.setHeader('Content-Length', Buffer.byteLength(bodyData));
        // Write the body - this replaces the consumed stream
        proxyReq.write(bodyData);
      }
    },
    onProxyRes: (proxyRes, req, res) => {
      console.log(`[API Gateway] ✅ Received ${proxyRes.statusCode} from User Service for ${req.method} ${req.originalUrl || req.url}`);
      
      // Log response body for debugging
      let responseBody = '';
      proxyRes.on('data', (chunk) => {
        responseBody += chunk.toString();
      });
      proxyRes.on('end', () => {
        try {
          const parsed = JSON.parse(responseBody);
          console.log(`[API Gateway] Response Body:`, JSON.stringify(parsed, null, 2));
        } catch (e) {
          console.log(`[API Gateway] Response Body (raw):`, responseBody);
        }
      });
    },
    onError: (err: any, req, res) => {
      console.error('[API Gateway] ❌ Proxy error for', req.originalUrl || req.url, ':', err.message);
      console.error('[API Gateway] Error code:', err.code);
      console.error('[API Gateway] Error stack:', err.stack);
      console.error('[API Gateway] User Service URL:', USER_SERVICE_URL);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Service unavailable', details: err.message });
      }
    },
  })
);

// Apply authentication middleware to remaining routes (after auth proxy)
// This middleware should NOT catch /api/auth routes since they're already handled above
// But we add a safety check just in case
app.use('/api', (req: Request, res: Response, next: NextFunction) => {
  // Skip auth middleware for /api/auth routes (already proxied above)
  // req.originalUrl contains the full path, req.path is relative to mount point
  const fullPath = req.originalUrl || req.path;
  if (fullPath.startsWith('/api/auth')) {
    console.log(`[API Gateway] Skipping auth middleware for ${fullPath}`);
    return next();
  }
  authenticateToken(req, res, next);
});

app.use(
  '/api/users',
  createProxyMiddleware({
    target: USER_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {
      '^/api/users': '/api/users',
    },
  })
);

// Product Service
app.use(
  '/api/products',
  createProxyMiddleware({
    target: PRODUCT_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {
      '^/api/products': '/api/products',
    },
  })
);

// Admin Product Routes (require authentication)
app.use(
  '/api/admin/products',
  createProxyMiddleware({
    target: PRODUCT_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {
      '^/api/admin/products': '/api/admin/products',
    },
  })
);

app.use(
  '/api/categories',
  createProxyMiddleware({
    target: PRODUCT_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {
      '^/api/categories': '/api/categories',
    },
  })
);

app.use(
  '/api/brands',
  createProxyMiddleware({
    target: PRODUCT_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {
      '^/api/brands': '/api/brands',
    },
  })
);

// Cart Service
app.use(
  '/api/cart',
  createProxyMiddleware({
    target: CART_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {
      '^/api/cart': '/api/cart',
    },
  })
);

// Order Service
app.use(
  '/api/orders',
  createProxyMiddleware({
    target: ORDER_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {
      '^/api/orders': '/api/orders',
    },
  })
);

// Payment Service
app.use(
  '/api/payments',
  createProxyMiddleware({
    target: PAYMENT_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {
      '^/api/payments': '/api/payments',
    },
  })
);

// Error handling
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Gateway Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`🚀 API Gateway running on port ${PORT}`);
  console.log(`📡 Proxying to services:`);
  console.log(`   - User Service: ${USER_SERVICE_URL}`);
  console.log(`   - Product Service: ${PRODUCT_SERVICE_URL}`);
  console.log(`   - Cart Service: ${CART_SERVICE_URL}`);
  console.log(`   - Order Service: ${ORDER_SERVICE_URL}`);
  console.log(`   - Payment Service: ${PAYMENT_SERVICE_URL}`);
});
