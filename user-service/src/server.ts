import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Prisma Client
const prisma = new PrismaClient({
  log: ['query', 'error', 'warn'],
});

// Test database connection on startup
prisma.$connect()
  .then(() => {
    console.log('✅ Prisma connected to database');
    // Test query
    return prisma.$queryRaw`SELECT 1 as test`;
  })
  .then(() => {
    console.log('✅ Database query test successful');
  })
  .catch((error) => {
    console.error('❌ Database connection error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
    });
  });

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'OK', service: 'User Service' });
});

// Register user
app.post('/api/auth/register', async (req: Request, res: Response) => {
  console.log(`[User Service] ========== REGISTER ENDPOINT HIT ==========`);
  console.log(`[User Service] Received POST /api/auth/register`);
  console.log(`[User Service] Request Body:`, JSON.stringify(req.body, null, 2));
  console.log(`[User Service] Request Headers:`, JSON.stringify(req.headers, null, 2));
  
  try {
    const { email, password, firstName, lastName, phone } = req.body;
    
    console.log(`[User Service] Extracted data:`, {
      email,
      password: password ? '***' : undefined,
      firstName,
      lastName,
      phone,
    });

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Check if user exists
    console.log(`[User Service] Checking if user exists: ${email}`);
    let existingUser;
    try {
      existingUser = await prisma.user.findUnique({
        where: { email },
      });
      console.log(`[User Service] User lookup result:`, existingUser ? 'User exists' : 'User does not exist');
    } catch (dbError: any) {
      console.error(`[User Service] ❌ Database query error:`, dbError);
      console.error(`[User Service] Error code:`, dbError.code);
      console.error(`[User Service] Error message:`, dbError.message);
      return res.status(500).json({ 
        error: 'Database error', 
        details: process.env.NODE_ENV === 'development' ? dbError.message : undefined 
      });
    }

    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' });
    }

    // Hash password
    console.log(`[User Service] Hashing password...`);
    const passwordHash = await bcrypt.hash(password, 10);
    console.log(`[User Service] Password hashed successfully`);

    // Create user
    console.log(`[User Service] Creating user in database...`);
    let user;
    try {
      user = await prisma.user.create({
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
      console.log(`[User Service] User created successfully:`, user.id);
    } catch (createError: any) {
      console.error(`[User Service] ❌ User creation error:`, createError);
      console.error(`[User Service] Error code:`, createError.code);
      console.error(`[User Service] Error message:`, createError.message);
      if (createError.code === 'P2002') {
        return res.status(409).json({ error: 'User already exists' });
      }
      return res.status(500).json({ 
        error: 'Failed to create user', 
        details: process.env.NODE_ENV === 'development' ? createError.message : undefined 
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id.toString(), email: user.email },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );

    const response = {
      message: 'User registered successfully',
      user: {
        id: user.id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
      token,
    };
    
    console.log(`[User Service] ✅ Registration successful for: ${email}`);
    console.log(`[User Service] Sending response:`, JSON.stringify({ ...response, token: '***' }, null, 2));
    
    res.status(201).json(response);
  } catch (error: any) {
    console.error(`[User Service] ❌ Registration error:`, error);
    console.error(`[User Service] Error message:`, error.message);
    console.error(`[User Service] Error stack:`, error.stack);
    console.error(`[User Service] Error details:`, {
      message: error.message,
      code: error.code,
      meta: error.meta,
    });
    
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'User already exists' });
    }
    
    // More detailed error response for debugging
    res.status(500).json({ 
      error: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Login user
app.post('/api/auth/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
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

// Get user profile
app.get('/api/users/me', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as any;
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

// Update user profile
app.put('/api/users/me', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as any;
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

app.listen(PORT, () => {
  console.log(`👤 User Service running on port ${PORT}`);
});
