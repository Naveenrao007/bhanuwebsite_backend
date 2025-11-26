import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import axios from 'axios';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5003;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory cart storage (no Redis required)
const cartStorage = new Map<string, { items: any[] }>();

console.log('✅ Cart Service using in-memory storage (Redis disabled)');

// Service URLs
const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://localhost:5001';
const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:5002';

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
  res.json({ status: 'OK', service: 'Cart Service' });
});

// Get user cart
app.get('/api/cart', async (req: Request, res: Response) => {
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

    const cartKey = `cart:${userId}`;
    const cart = cartStorage.get(cartKey) || { items: [] };

    // Fetch product details for cart items
    const itemsWithDetails = await Promise.all(
      cart.items.map(async (item: any) => {
        try {
          const productResponse = await axios.get(`${PRODUCT_SERVICE_URL}/api/products/${item.productId}`);
          return {
            ...item,
            product: productResponse.data.product,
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

// Add item to cart
app.post('/api/cart', async (req: Request, res: Response) => {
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

    const { productId, variantId, quantity } = req.body;

    if (!productId || !quantity) {
      return res.status(400).json({ error: 'Product ID and quantity are required' });
    }

    const cartKey = `cart:${userId}`;
    const cart = cartStorage.get(cartKey) || { items: [] };

    // Check if item already exists
    const existingItemIndex = cart.items.findIndex(
      (item: any) => item.productId === productId && item.variantId === variantId
    );

    if (existingItemIndex >= 0) {
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      cart.items.push({ productId, variantId, quantity });
    }

    cartStorage.set(cartKey, cart);

    res.json({ message: 'Item added to cart', cart });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update cart item
app.put('/api/cart/:itemId', async (req: Request, res: Response) => {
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

    const { quantity } = req.body;
    const cartKey = `cart:${userId}`;
    const cart = cartStorage.get(cartKey) || { items: [] };

    const itemIndex = cart.items.findIndex((item: any, index: number) => index.toString() === req.params.itemId);
    if (itemIndex === -1) {
      return res.status(404).json({ error: 'Item not found in cart' });
    }

    cart.items[itemIndex].quantity = quantity;
    cartStorage.set(cartKey, cart);

    res.json({ message: 'Cart updated', cart });
  } catch (error) {
    console.error('Update cart error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Remove item from cart
app.delete('/api/cart/:itemId', async (req: Request, res: Response) => {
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

    const cartKey = `cart:${userId}`;
    const cart = cartStorage.get(cartKey) || { items: [] };

    cart.items = cart.items.filter((item: any, index: number) => index.toString() !== req.params.itemId);
    cartStorage.set(cartKey, cart);

    res.json({ message: 'Item removed from cart', cart });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`🛒 Cart Service running on port ${PORT}`);
});


