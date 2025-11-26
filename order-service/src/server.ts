import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import axios from 'axios';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5004;

// Middleware
app.use(cors());
app.use(express.json());

// Prisma Client
const prisma = new PrismaClient();

// Service URLs
const CART_SERVICE_URL = process.env.CART_SERVICE_URL || 'http://localhost:5003';
const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:5002';
const PAYMENT_SERVICE_URL = process.env.PAYMENT_SERVICE_URL || 'http://localhost:5005';
const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://localhost:5001';

// Helper to get user ID from token
const getUserIdFromToken = async (token: string): Promise<string | null> => {
  try {
    const response = await axios.get(`${USER_SERVICE_URL}/api/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data.user.id;
  } catch (error) {
    return null;
  }
};

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'OK', service: 'Order Service' });
});

// Get user orders
app.get('/api/orders', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }

    const userId = await getUserIdFromToken(token);
    if (!userId) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    const orders = await prisma.order.findMany({
      where: { userId: parseInt(userId) },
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

// Get single order
app.get('/api/orders/:id', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }

    const userId = await getUserIdFromToken(token);
    if (!userId) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    const order = await prisma.order.findFirst({
      where: {
        id: parseInt(req.params.id),
        userId: parseInt(userId),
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

// Create order
app.post('/api/orders', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }

    const userId = await getUserIdFromToken(token);
    if (!userId) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    const { shippingAddress, paymentId } = req.body;

    // Get cart items
    const cartResponse = await axios.get(`${CART_SERVICE_URL}/api/cart`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const cartItems = cartResponse.data.cart.items;
    if (!cartItems || cartItems.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // Calculate total and prepare order items
    let totalAmount = 0;
    const orderItems = [];

    for (const item of cartItems) {
      const productResponse = await axios.get(`${PRODUCT_SERVICE_URL}/api/products/${item.productId}`);
      const product = productResponse.data.product;
      const itemTotal = parseFloat(product.price.toString()) * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        productId: item.productId,
        variantId: item.variantId || null,
        quantity: item.quantity,
        price: product.price,
        productName: product.name,
      });
    }

    // Create order with transaction
    const order = await prisma.order.create({
      data: {
        userId: parseInt(userId),
        totalAmount,
        paymentId: paymentId ? parseInt(paymentId) : null,
        status: 'pending',
        items: {
          create: orderItems.map((item: any) => ({
            productId: parseInt(item.productId),
            variantId: item.variantId ? parseInt(item.variantId) : null,
            quantity: item.quantity,
            price: item.price,
            productName: item.productName,
          })),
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

app.listen(PORT, () => {
  console.log(`📦 Order Service running on port ${PORT}`);
});
