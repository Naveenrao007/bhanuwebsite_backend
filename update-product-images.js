// Update Product Images Script
// Run with: node update-product-images.js

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Function to get product-specific images based on category
function getProductImages(categorySlug) {
  const imageMap = {
    'men-tshirts': [
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&h=600&fit=crop',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=500&h=600&fit=crop',
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&h=600&fit=crop&q=80'
    ],
    'men-shirts': [
      'https://images.unsplash.com/photo-1594938291221-94f18e0e0e6a?w=500&h=600&fit=crop',
      'https://images.unsplash.com/photo-1603252109303-2751441dd157?w=500&h=600&fit=crop',
      'https://images.unsplash.com/photo-1594938291221-94f18e0e0e6a?w=500&h=600&fit=crop&q=80'
    ],
    'men-pants': [
      'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500&h=600&fit=crop',
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=500&h=600&fit=crop',
      'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=500&h=600&fit=crop'
    ],
    'women-dresses': [
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500&h=600&fit=crop',
      'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500&h=600&fit=crop',
      'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=500&h=600&fit=crop'
    ],
    'women-tops': [
      'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=500&h=600&fit=crop',
      'https://images.unsplash.com/photo-1571945153237-4929e783af4a?w=500&h=600&fit=crop',
      'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=500&h=600&fit=crop&q=80'
    ],
    'women-jeans': [
      'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500&h=600&fit=crop',
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=500&h=600&fit=crop',
      'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=500&h=600&fit=crop'
    ]
  };

  return imageMap[categorySlug] || [
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500&h=600&fit=crop',
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500&h=600&fit=crop&q=80'
  ];
}

async function updateProductImages() {
  try {
    console.log('🖼️  Starting to update product images...\n');

    // Get all products with their categories
    const products = await prisma.product.findMany({
      include: {
        category: true,
        variants: true
      }
    });

    let updatedCount = 0;
    let variantCount = 0;

    for (const product of products) {
      const categorySlug = product.category.slug;
      const newImages = getProductImages(categorySlug);

      // Update all variants of this product
      for (const variant of product.variants) {
        await prisma.productVariant.update({
          where: { id: variant.id },
          data: {
            images: newImages
          }
        });
        variantCount++;
      }

      updatedCount++;
      console.log(`✓ Updated images for: ${product.name} (${product.variants.length} variants)`);
    }

    console.log(`\n✅ Successfully updated:`);
    console.log(`   - Products: ${updatedCount}`);
    console.log(`   - Variants: ${variantCount}`);

  } catch (error) {
    console.error('❌ Error updating images:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateProductImages();

