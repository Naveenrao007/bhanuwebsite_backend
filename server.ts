import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createClient } from 'redis';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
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

app.options('*', cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Single database connection - all tables in one database
const prisma = new PrismaClient();

// Redis connection for cart
const redisClient = createClient({
  url: `redis://${process.env.REDIS_HOST || 'localhost'}:${process.env.REDIS_PORT || 6379}`,
});

redisClient.on('error', (err) => console.error('Redis Client Error', err));
redisClient.connect().then(() => console.log('✅ Connected to Redis'));

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'OK', service: 'Unified Backend Service' });
});

// Authentication middleware
const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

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

// ============================================
// AUTH ROUTES (Public)
// ============================================

// Register user
app.post('/api/auth/register', async (req: Request, res: Response) => {
  try {
    const { email, password, firstName, lastName, phone } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName: firstName || null,
        lastName: lastName || null,
        phone: phone || null,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        createdAt: true,
      },
    });

    const token = jwt.sign(
      { userId: user.id.toString(), email: user.email },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user.id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
      token,
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'User already exists' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login user
app.post('/api/auth/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user.id.toString(), email: user.email },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      user: {
        id: user.id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ============================================
// USER ROUTES (Protected)
// ============================================

app.get('/api/users/me', authenticateToken, async (req: Request, res: Response) => {
  try {
    const decoded = (req as any).user;
    const userId = parseInt(decoded.userId);

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user: { ...user, id: user.id.toString() } });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/users/me', authenticateToken, async (req: Request, res: Response) => {
  try {
    const decoded = (req as any).user;
    const userId = parseInt(decoded.userId);
    const { firstName, lastName, phone } = req.body;

    const updateData: any = {};
    if (firstName !== undefined) updateData.firstName = firstName;
    if (lastName !== undefined) updateData.lastName = lastName;
    if (phone !== undefined) updateData.phone = phone;

    const user = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
      },
    });

    res.json({ message: 'Profile updated successfully', user: { ...user, id: user.id.toString() } });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ============================================
// PRODUCT ROUTES (Public GET, Protected POST/PUT/DELETE)
// ============================================

app.get('/api/products', async (req: Request, res: Response) => {
  try {
    const { category, brand, minPrice, maxPrice, search, page = '1', limit = '20' } = req.query;
    
    const where: any = { isActive: true };

    if (category) where.categoryId = parseInt(category as string);
    if (brand) where.brandId = parseInt(brand as string);
    
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice as string);
      if (maxPrice) where.price.lte = parseFloat(maxPrice as string);
    }

    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          brand: {
            select: {
              id: true,
              name: true,
              logoUrl: true,
            },
          },
          variants: true,
        },
        skip,
        take: parseInt(limit as string),
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      products,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/products/:id', async (req: Request, res: Response) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        brand: {
          select: {
            id: true,
            name: true,
            logoUrl: true,
          },
        },
        variants: true,
      },
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ product });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/categories', async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
    });
    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/brands', async (req: Request, res: Response) => {
  try {
    const brands = await prisma.brand.findMany({
      orderBy: { name: 'asc' },
    });
    res.json({ brands });
  } catch (error) {
    console.error('Get brands error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ============================================
// ADMIN ROUTES (Protected)
// ============================================

// Get all products (admin - includes inactive)
app.get('/api/admin/products', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { page = '1', limit = '50', search } = req.query;
    
    const where: any = {};
    
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: true,
          brand: true,
          variants: true,
        },
        skip,
        take: parseInt(limit as string),
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      products,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    console.error('Get admin products error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create product (admin)
app.post('/api/admin/products', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { name, description, price, categoryId, brandId, isActive, variants } = req.body;

    if (!name || !price || !categoryId) {
      return res.status(400).json({ error: 'Name, price, and categoryId are required' });
    }

    const product = await prisma.product.create({
      data: {
        name,
        description: description || null,
        price: parseFloat(price),
        categoryId: parseInt(categoryId),
        brandId: brandId ? parseInt(brandId) : null,
        isActive: isActive !== undefined ? isActive : true,
        variants: variants && variants.length > 0 ? {
          create: variants.map((v: any) => ({
            size: v.size,
            color: v.color,
            sku: v.sku || `${name.substring(0, 3).toUpperCase()}-${v.size}-${v.color.substring(0, 3).toUpperCase()}-${Date.now()}`,
            stockQuantity: v.stockQuantity || 0,
            priceModifier: v.priceModifier || 0,
            images: v.images || [],
          })),
        } : undefined,
      },
      include: {
        category: true,
        brand: true,
        variants: true,
      },
    });

    res.status(201).json({ product, message: 'Product created successfully' });
  } catch (error: any) {
    console.error('Create product error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// Update product (admin)
app.put('/api/admin/products/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description, price, categoryId, brandId, isActive } = req.body;

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (price !== undefined) updateData.price = parseFloat(price);
    if (categoryId !== undefined) updateData.categoryId = parseInt(categoryId);
    if (brandId !== undefined) updateData.brandId = brandId ? parseInt(brandId) : null;
    if (isActive !== undefined) updateData.isActive = isActive;

    const product = await prisma.product.update({
      where: { id: parseInt(id) },
      data: updateData,
      include: {
        category: true,
        brand: true,
        variants: true,
      },
    });

    res.json({ product, message: 'Product updated successfully' });
  } catch (error: any) {
    console.error('Update product error:', error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// Delete product (admin)
app.delete('/api/admin/products/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.product.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: 'Product deleted successfully' });
  } catch (error: any) {
    console.error('Delete product error:', error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// Create product variant (admin)
app.post('/api/admin/products/:productId/variants', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { productId } = req.params;
    const { size, color, sku, stockQuantity, priceModifier, images } = req.body;

    if (!size || !color) {
      return res.status(400).json({ error: 'Size and color are required' });
    }

    const variant = await prisma.productVariant.create({
      data: {
        productId: parseInt(productId),
        size,
        color,
        sku: sku || `VAR-${productId}-${size}-${color.substring(0, 3).toUpperCase()}-${Date.now()}`,
        stockQuantity: stockQuantity || 0,
        priceModifier: priceModifier || 0,
        images: images || [],
      },
    });

    res.status(201).json({ variant, message: 'Variant created successfully' });
  } catch (error: any) {
    console.error('Create variant error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// Update product variant (admin)
app.put('/api/admin/products/:productId/variants/:variantId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { productId, variantId } = req.params;
    const { size, color, sku, stockQuantity, priceModifier, images } = req.body;

    const updateData: any = {};
    if (size !== undefined) updateData.size = size;
    if (color !== undefined) updateData.color = color;
    if (sku !== undefined) updateData.sku = sku;
    if (stockQuantity !== undefined) updateData.stockQuantity = stockQuantity;
    if (priceModifier !== undefined) updateData.priceModifier = priceModifier;
    if (images !== undefined) updateData.images = images;

    const variant = await prisma.productVariant.update({
      where: { id: parseInt(variantId) },
      data: updateData,
    });

    res.json({ variant, message: 'Variant updated successfully' });
  } catch (error: any) {
    console.error('Update variant error:', error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Variant not found' });
    }
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// Delete product variant (admin)
app.delete('/api/admin/products/:productId/variants/:variantId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { variantId } = req.params;

    await prisma.productVariant.delete({
      where: { id: parseInt(variantId) },
    });

    res.json({ message: 'Variant deleted successfully' });
  } catch (error: any) {
    console.error('Delete variant error:', error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Variant not found' });
    }
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// ============================================
// CART ROUTES (Protected)
// ============================================

const getUserIdFromToken = (req: Request): number | null => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return null;
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as any;
    return parseInt(decoded.userId);
  } catch {
    return null;
  }
};

app.get('/api/cart', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = getUserIdFromToken(req);
    if (!userId) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    const cartKey = `cart:${userId}`;
    const cartData = await redisClient.get(cartKey);
    const cart = cartData ? JSON.parse(cartData) : { items: [] };

    // Fetch product details for cart items
    const itemsWithDetails = await Promise.all(
      cart.items.map(async (item: any) => {
        try {
          const product = await prisma.product.findUnique({
            where: { id: parseInt(item.productId) },
            include: {
              category: true,
              brand: true,
              variants: true,
            },
          });
          return {
            ...item,
            product,
          };
        } catch (error) {
          return item;
        }
      })
    );

    res.json({ cart: { items: itemsWithDetails } });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/cart', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = getUserIdFromToken(req);
    if (!userId) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    const { productId, variantId, quantity } = req.body;

    if (!productId || !quantity) {
      return res.status(400).json({ error: 'Product ID and quantity are required' });
    }

    const cartKey = `cart:${userId}`;
    const cartData = await redisClient.get(cartKey);
    const cart = cartData ? JSON.parse(cartData) : { items: [] };

    const existingItemIndex = cart.items.findIndex(
      (item: any) => item.productId === productId && item.variantId === variantId
    );

    if (existingItemIndex >= 0) {
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      cart.items.push({ productId, variantId, quantity });
    }

    await redisClient.set(cartKey, JSON.stringify(cart));

    res.json({ message: 'Item added to cart', cart });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/cart/:itemId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = getUserIdFromToken(req);
    if (!userId) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    const { quantity } = req.body;
    const cartKey = `cart:${userId}`;
    const cartData = await redisClient.get(cartKey);
    const cart = cartData ? JSON.parse(cartData) : { items: [] };

    const itemIndex = cart.items.findIndex((item: any, index: number) => index.toString() === req.params.itemId);
    if (itemIndex === -1) {
      return res.status(404).json({ error: 'Item not found in cart' });
    }

    cart.items[itemIndex].quantity = quantity;
    await redisClient.set(cartKey, JSON.stringify(cart));

    res.json({ message: 'Cart updated', cart });
  } catch (error) {
    console.error('Update cart error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/cart/:itemId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = getUserIdFromToken(req);
    if (!userId) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    const cartKey = `cart:${userId}`;
    const cartData = await redisClient.get(cartKey);
    const cart = cartData ? JSON.parse(cartData) : { items: [] };

    cart.items = cart.items.filter((item: any, index: number) => index.toString() !== req.params.itemId);
    await redisClient.set(cartKey, JSON.stringify(cart));

    res.json({ message: 'Item removed from cart', cart });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ============================================
// ORDER ROUTES (Protected)
// ============================================

app.get('/api/orders', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = getUserIdFromToken(req);
    if (!userId) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        items: true,
        shippingAddress: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ orders });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/orders/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = getUserIdFromToken(req);
    if (!userId) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    const order = await prisma.order.findFirst({
      where: {
        id: parseInt(req.params.id),
        userId,
      },
      include: {
        items: true,
        shippingAddress: true,
      },
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({ order });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/orders', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = getUserIdFromToken(req);
    if (!userId) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    const { shippingAddress, paymentId } = req.body;

    // Get cart items
    const cartKey = `cart:${userId}`;
    const cartData = await redisClient.get(cartKey);
    const cart = cartData ? JSON.parse(cartData) : { items: [] };

    const cartItems = cart.items;
    if (!cartItems || cartItems.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // Calculate total and prepare order items
    let totalAmount = 0;
    const orderItems = [];

    for (const item of cartItems) {
      const product = await prisma.product.findUnique({
        where: { id: parseInt(item.productId) },
      });
      
      if (!product) continue;

      const itemTotal = parseFloat(product.price.toString()) * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        productId: parseInt(item.productId),
        variantId: item.variantId ? parseInt(item.variantId) : null,
        quantity: item.quantity,
        price: product.price,
        productName: product.name,
      });
    }

    // Create order
    const order = await prisma.order.create({
      data: {
        userId,
        totalAmount,
        paymentId: paymentId ? parseInt(paymentId) : null,
        status: 'pending',
        items: {
          create: orderItems,
        },
        shippingAddress: shippingAddress
          ? {
              create: shippingAddress,
            }
          : undefined,
      },
      include: {
        items: true,
        shippingAddress: true,
      },
    });

    res.status(201).json({ message: 'Order created successfully', order });
  } catch (error: any) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// ============================================
// PAYMENT ROUTES (Protected)
// ============================================

app.post('/api/payments/process', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = getUserIdFromToken(req);
    if (!userId) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    const { orderId, amount, paymentMethod } = req.body;

    if (!orderId || !amount || !paymentMethod) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const payment = await prisma.payment.create({
      data: {
        orderId: parseInt(orderId),
        userId,
        amount,
        paymentMethod,
        status: 'processing',
      },
    });

    // Simulate payment processing
    setTimeout(async () => {
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: 'completed',
          transactionId: `TXN-${Date.now()}`,
        },
      });
    }, 2000);

    res.status(201).json({
      message: 'Payment processing initiated',
      payment: {
        id: payment.id,
        orderId: payment.orderId,
        amount: payment.amount,
        status: payment.status,
      },
    });
  } catch (error: any) {
    console.error('Process payment error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

app.get('/api/payments/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const payment = await prisma.payment.findUnique({
      where: { id: parseInt(req.params.id) },
    });

    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    res.json({ payment });
  } catch (error) {
    console.error('Get payment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Error handling
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Server Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`🚀 Unified Backend Service running on port ${PORT}`);
  console.log(`📡 All endpoints available at: http://localhost:${PORT}`);
});

