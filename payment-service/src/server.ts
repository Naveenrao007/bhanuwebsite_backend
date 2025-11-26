import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5005;

// Middleware
app.use(cors());
app.use(express.json());

// Prisma Client
const prisma = new PrismaClient();

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'OK', service: 'Payment Service' });
});

// Process payment
app.post('/api/payments/process', async (req: Request, res: Response) => {
  try {
    const { orderId, userId, amount, paymentMethod, paymentToken } = req.body;

    if (!orderId || !userId || !amount || !paymentMethod) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // In a real application, you would integrate with Stripe, PayPal, etc.
    // For now, we'll simulate a successful payment
    const payment = await prisma.payment.create({
      data: {
        orderId: parseInt(orderId),
        userId: parseInt(userId),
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

// Get payment status
app.get('/api/payments/:id', async (req: Request, res: Response) => {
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

app.listen(PORT, () => {
  console.log(`💳 Payment Service running on port ${PORT}`);
});
