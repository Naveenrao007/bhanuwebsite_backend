import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5002;

// Middleware
app.use(cors());
app.use(express.json());

// Prisma Client
const prisma = new PrismaClient();

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'OK', service: 'Product Service' });
});

// Get all products with filters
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

// Get single product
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

// Get all categories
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

// Get all brands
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
// ADMIN ENDPOINTS - Product CRUD Operations
// ============================================

// Get all products (including inactive) - Admin
app.get('/api/admin/products', async (req: Request, res: Response) => {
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

// Create product - Admin
app.post('/api/admin/products', async (req: Request, res: Response) => {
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

// Update product - Admin
app.put('/api/admin/products/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description, price, categoryId, brandId, isActive } = req.body;

    const updateData: any = {};
    if (name) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (price) updateData.price = parseFloat(price);
    if (categoryId) updateData.categoryId = parseInt(categoryId);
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

// Delete product - Admin
app.delete('/api/admin/products/:id', async (req: Request, res: Response) => {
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

// Create product variant - Admin
app.post('/api/admin/products/:productId/variants', async (req: Request, res: Response) => {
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

// Update product variant - Admin
app.put('/api/admin/products/:productId/variants/:variantId', async (req: Request, res: Response) => {
  try {
    const { variantId } = req.params;
    const { size, color, sku, stockQuantity, priceModifier, images } = req.body;

    const updateData: any = {};
    if (size) updateData.size = size;
    if (color) updateData.color = color;
    if (sku) updateData.sku = sku;
    if (stockQuantity !== undefined) updateData.stockQuantity = parseInt(stockQuantity);
    if (priceModifier !== undefined) updateData.priceModifier = parseFloat(priceModifier);
    if (images) updateData.images = images;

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

// Delete product variant - Admin
app.delete('/api/admin/products/:productId/variants/:variantId', async (req: Request, res: Response) => {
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

app.listen(PORT, () => {
  console.log(`🛍️ Product Service running on port ${PORT}`);
});
