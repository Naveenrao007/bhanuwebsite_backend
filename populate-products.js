// Populate Dummy Products Script
// Run with: node populate-products.js

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Function to get product-specific images based on category
function getProductImages(categorySlug, productName) {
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

  // Return category-specific images or default
  return imageMap[categorySlug] || [
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500&h=600&fit=crop',
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500&h=600&fit=crop&q=80'
  ];
}

async function populateProducts() {
  try {
    console.log('🚀 Starting to populate dummy products...\n');

    // Create parent categories if they don't exist
    const parentCategories = [
      { name: 'Men', slug: 'men' },
      { name: 'Women', slug: 'women' },
      { name: 'Kids', slug: 'kids' },
      { name: 'Accessories', slug: 'accessories' }
    ];

    const categoryMap = {};
    
    for (const cat of parentCategories) {
      let category = await prisma.category.findUnique({ where: { slug: cat.slug } });
      if (!category) {
        category = await prisma.category.create({
          data: { name: cat.name, slug: cat.slug }
        });
        console.log(`✓ Created parent category: ${cat.name}`);
      }
      categoryMap[cat.slug] = category.id;
    }

    // Create subcategories if they don't exist
    const subCategories = [
      { name: 'Shirts', slug: 'men-shirts', parentSlug: 'men' },
      { name: 'Pants', slug: 'men-pants', parentSlug: 'men' },
      { name: 'T-Shirts', slug: 'men-tshirts', parentSlug: 'men' },
      { name: 'Dresses', slug: 'women-dresses', parentSlug: 'women' },
      { name: 'Tops', slug: 'women-tops', parentSlug: 'women' },
      { name: 'Jeans', slug: 'women-jeans', parentSlug: 'women' }
    ];

    for (const subCat of subCategories) {
      let category = await prisma.category.findUnique({ where: { slug: subCat.slug } });
      if (!category) {
        category = await prisma.category.create({
          data: {
            name: subCat.name,
            slug: subCat.slug,
            parentId: categoryMap[subCat.parentSlug]
          }
        });
        console.log(`✓ Created subcategory: ${subCat.name}`);
      }
      categoryMap[subCat.slug] = category.id;
    }

    // Get brands
    const brands = await prisma.brand.findMany();
    const brandMap = {};
    brands.forEach(brand => {
      brandMap[brand.name] = brand.id;
    });

    // Create brands if they don't exist
    const brandNames = ['Nike', 'Adidas', 'Puma', 'Zara', 'H&M', 'Levi\'s', 'Gucci', 'Calvin Klein'];
    for (const brandName of brandNames) {
      if (!brandMap[brandName]) {
        const brand = await prisma.brand.create({
          data: {
            name: brandName,
            logoUrl: `https://logo.clearbit.com/${brandName.toLowerCase().replace(/\s+/g, '').replace("'", '')}.com`
          }
        });
        brandMap[brandName] = brand.id;
        console.log(`✓ Created brand: ${brandName}`);
      }
    }

    const products = [
      // Men's T-Shirts
      {
        name: 'Classic Cotton T-Shirt',
        description: 'Comfortable 100% cotton t-shirt perfect for everyday wear',
        price: 29.99,
        categorySlug: 'men-tshirts',
        brandName: 'Nike',
        variants: [
          { size: 'S', color: 'Black', stock: 30 },
          { size: 'M', color: 'Black', stock: 50 },
          { size: 'L', color: 'Black', stock: 75 },
          { size: 'XL', color: 'Black', stock: 40 },
          { size: 'S', color: 'White', stock: 30 },
          { size: 'M', color: 'White', stock: 50 },
          { size: 'L', color: 'White', stock: 75 },
          { size: 'XL', color: 'White', stock: 40 },
        ]
      },
      {
        name: 'Sport Performance Tee',
        description: 'Moisture-wicking fabric for active lifestyle',
        price: 39.99,
        categorySlug: 'men-tshirts',
        brandName: 'Adidas',
        variants: [
          { size: 'S', color: 'Navy', stock: 25 },
          { size: 'M', color: 'Navy', stock: 45 },
          { size: 'L', color: 'Navy', stock: 60 },
          { size: 'XL', color: 'Navy', stock: 35 },
          { size: 'M', color: 'Gray', stock: 45 },
          { size: 'L', color: 'Gray', stock: 60 },
        ]
      },
      {
        name: 'Premium V-Neck T-Shirt',
        description: 'Soft premium cotton with modern fit',
        price: 34.99,
        categorySlug: 'men-tshirts',
        brandName: 'Puma',
        variants: [
          { size: 'S', color: 'Black', stock: 20 },
          { size: 'M', color: 'Black', stock: 40 },
          { size: 'L', color: 'Black', stock: 55 },
          { size: 'M', color: 'White', stock: 40 },
          { size: 'L', color: 'White', stock: 55 },
        ]
      },
      {
        name: 'Graphic Print T-Shirt',
        description: 'Stylish graphic design with comfortable fit',
        price: 24.99,
        categorySlug: 'men-tshirts',
        brandName: 'H&M',
        variants: [
          { size: 'S', color: 'Red', stock: 30 },
          { size: 'M', color: 'Red', stock: 50 },
          { size: 'L', color: 'Red', stock: 70 },
          { size: 'XL', color: 'Red', stock: 40 },
        ]
      },
      // Men's Shirts
      {
        name: 'Formal Dress Shirt',
        description: 'Classic formal shirt perfect for office wear',
        price: 59.99,
        categorySlug: 'men-shirts',
        brandName: 'Zara',
        variants: [
          { size: 'S', color: 'White', stock: 25 },
          { size: 'M', color: 'White', stock: 45 },
          { size: 'L', color: 'White', stock: 60 },
          { size: 'XL', color: 'White', stock: 35 },
          { size: 'M', color: 'Blue', stock: 45 },
          { size: 'L', color: 'Blue', stock: 60 },
        ]
      },
      {
        name: 'Casual Button-Down Shirt',
        description: 'Comfortable casual shirt for everyday occasions',
        price: 49.99,
        categorySlug: 'men-shirts',
        brandName: 'H&M',
        variants: [
          { size: 'S', color: 'Navy', stock: 20 },
          { size: 'M', color: 'Navy', stock: 40 },
          { size: 'L', color: 'Navy', stock: 55 },
          { size: 'M', color: 'Gray', stock: 40 },
          { size: 'L', color: 'Gray', stock: 55 },
        ]
      },
      // Men's Pants
      {
        name: 'Classic Jeans',
        description: 'Classic fit denim jeans',
        price: 79.99,
        categorySlug: 'men-pants',
        brandName: 'Levi\'s',
        variants: [
          { size: '30', color: 'Blue', stock: 30 },
          { size: '32', color: 'Blue', stock: 40 },
          { size: '34', color: 'Blue', stock: 55 },
          { size: '36', color: 'Blue', stock: 50 },
          { size: '32', color: 'Black', stock: 40 },
          { size: '34', color: 'Black', stock: 55 },
        ]
      },
      {
        name: 'Slim Fit Chinos',
        description: 'Versatile chinos perfect for casual and smart casual',
        price: 59.99,
        categorySlug: 'men-pants',
        brandName: 'Calvin Klein',
        variants: [
          { size: '30', color: 'Khaki', stock: 25 },
          { size: '32', color: 'Khaki', stock: 40 },
          { size: '34', color: 'Khaki', stock: 50 },
          { size: '32', color: 'Navy', stock: 40 },
          { size: '34', color: 'Navy', stock: 50 },
        ]
      },
      // Women's Dresses
      {
        name: 'Summer Floral Dress',
        description: 'Beautiful floral print dress perfect for summer',
        price: 79.99,
        categorySlug: 'women-dresses',
        brandName: 'Zara',
        variants: [
          { size: 'S', color: 'Pink', stock: 30 },
          { size: 'M', color: 'Pink', stock: 35 },
          { size: 'L', color: 'Pink', stock: 40 },
          { size: 'S', color: 'Blue', stock: 30 },
          { size: 'M', color: 'Blue', stock: 35 },
        ]
      },
      {
        name: 'Elegant Evening Dress',
        description: 'Stunning evening dress for special occasions',
        price: 129.99,
        categorySlug: 'women-dresses',
        brandName: 'Gucci',
        variants: [
          { size: 'S', color: 'Black', stock: 15 },
          { size: 'M', color: 'Black', stock: 20 },
          { size: 'L', color: 'Black', stock: 25 },
          { size: 'M', color: 'Red', stock: 20 },
        ]
      },
      {
        name: 'Casual Midi Dress',
        description: 'Comfortable midi length dress for everyday wear',
        price: 59.99,
        categorySlug: 'women-dresses',
        brandName: 'H&M',
        variants: [
          { size: 'S', color: 'White', stock: 25 },
          { size: 'M', color: 'White', stock: 30 },
          { size: 'L', color: 'White', stock: 35 },
          { size: 'M', color: 'Black', stock: 30 },
          { size: 'L', color: 'Black', stock: 35 },
        ]
      },
      // Women's Tops
      {
        name: 'Blouse with Ruffles',
        description: 'Elegant blouse with ruffled details',
        price: 49.99,
        categorySlug: 'women-tops',
        brandName: 'Zara',
        variants: [
          { size: 'S', color: 'White', stock: 20 },
          { size: 'M', color: 'White', stock: 40 },
          { size: 'L', color: 'White', stock: 45 },
          { size: 'M', color: 'Pink', stock: 40 },
        ]
      },
      {
        name: 'Crop Top',
        description: 'Trendy crop top perfect for summer',
        price: 29.99,
        categorySlug: 'women-tops',
        brandName: 'H&M',
        variants: [
          { size: 'S', color: 'Black', stock: 30 },
          { size: 'M', color: 'Black', stock: 40 },
          { size: 'L', color: 'Black', stock: 45 },
          { size: 'M', color: 'White', stock: 40 },
        ]
      },
      // Women's Jeans
      {
        name: 'Skinny Jeans',
        description: 'Classic skinny fit jeans',
        price: 69.99,
        categorySlug: 'women-jeans',
        brandName: 'Levi\'s',
        variants: [
          { size: '26', color: 'Blue', stock: 25 },
          { size: '28', color: 'Blue', stock: 35 },
          { size: '30', color: 'Blue', stock: 50 },
          { size: '32', color: 'Blue', stock: 45 },
          { size: '28', color: 'Black', stock: 35 },
          { size: '30', color: 'Black', stock: 50 },
        ]
      },
      {
        name: 'High-Waisted Jeans',
        description: 'Flattering high-waisted design',
        price: 74.99,
        categorySlug: 'women-jeans',
        brandName: 'Levi\'s',
        variants: [
          { size: '28', color: 'Blue', stock: 30 },
          { size: '30', color: 'Blue', stock: 45 },
          { size: '32', color: 'Blue', stock: 40 },
          { size: '30', color: 'Light Blue', stock: 45 },
        ]
      },
      // More Men's T-Shirts
      {
        name: 'Polo Shirt Classic',
        description: 'Classic polo shirt with collar, perfect for smart casual',
        price: 44.99,
        categorySlug: 'men-tshirts',
        brandName: 'Nike',
        variants: [
          { size: 'S', color: 'Navy', stock: 25 },
          { size: 'M', color: 'Navy', stock: 45 },
          { size: 'L', color: 'Navy', stock: 60 },
          { size: 'XL', color: 'Navy', stock: 35 },
          { size: 'M', color: 'White', stock: 45 },
          { size: 'L', color: 'White', stock: 60 },
        ]
      },
      {
        name: 'Long Sleeve Henley',
        description: 'Comfortable long sleeve henley shirt',
        price: 39.99,
        categorySlug: 'men-tshirts',
        brandName: 'Puma',
        variants: [
          { size: 'S', color: 'Gray', stock: 20 },
          { size: 'M', color: 'Gray', stock: 40 },
          { size: 'L', color: 'Gray', stock: 55 },
          { size: 'M', color: 'Black', stock: 40 },
          { size: 'L', color: 'Black', stock: 55 },
        ]
      },
      {
        name: 'Athletic Tank Top',
        description: 'Lightweight tank top for workouts',
        price: 24.99,
        categorySlug: 'men-tshirts',
        brandName: 'Adidas',
        variants: [
          { size: 'S', color: 'Black', stock: 30 },
          { size: 'M', color: 'Black', stock: 50 },
          { size: 'L', color: 'Black', stock: 70 },
          { size: 'M', color: 'White', stock: 50 },
          { size: 'L', color: 'White', stock: 70 },
        ]
      },
      // More Men's Shirts
      {
        name: 'Oxford Button-Down Shirt',
        description: 'Classic oxford shirt with button-down collar',
        price: 64.99,
        categorySlug: 'men-shirts',
        brandName: 'Calvin Klein',
        variants: [
          { size: 'S', color: 'White', stock: 20 },
          { size: 'M', color: 'White', stock: 40 },
          { size: 'L', color: 'White', stock: 55 },
          { size: 'M', color: 'Light Blue', stock: 40 },
          { size: 'L', color: 'Light Blue', stock: 55 },
        ]
      },
      {
        name: 'Flannel Shirt',
        description: 'Warm flannel shirt perfect for fall and winter',
        price: 54.99,
        categorySlug: 'men-shirts',
        brandName: 'Levi\'s',
        variants: [
          { size: 'S', color: 'Red/Black', stock: 25 },
          { size: 'M', color: 'Red/Black', stock: 45 },
          { size: 'L', color: 'Red/Black', stock: 60 },
          { size: 'M', color: 'Blue/White', stock: 45 },
          { size: 'L', color: 'Blue/White', stock: 60 },
        ]
      },
      {
        name: 'Denim Shirt',
        description: 'Classic denim shirt for casual wear',
        price: 49.99,
        categorySlug: 'men-shirts',
        brandName: 'Levi\'s',
        variants: [
          { size: 'S', color: 'Blue', stock: 20 },
          { size: 'M', color: 'Blue', stock: 40 },
          { size: 'L', color: 'Blue', stock: 55 },
          { size: 'M', color: 'Light Blue', stock: 40 },
        ]
      },
      // More Men's Pants
      {
        name: 'Cargo Pants',
        description: 'Functional cargo pants with multiple pockets',
        price: 69.99,
        categorySlug: 'men-pants',
        brandName: 'Nike',
        variants: [
          { size: '30', color: 'Khaki', stock: 25 },
          { size: '32', color: 'Khaki', stock: 40 },
          { size: '34', color: 'Khaki', stock: 50 },
          { size: '32', color: 'Black', stock: 40 },
          { size: '34', color: 'Black', stock: 50 },
        ]
      },
      {
        name: 'Slim Fit Jeans',
        description: 'Modern slim fit jeans',
        price: 84.99,
        categorySlug: 'men-pants',
        brandName: 'Levi\'s',
        variants: [
          { size: '30', color: 'Blue', stock: 30 },
          { size: '32', color: 'Blue', stock: 45 },
          { size: '34', color: 'Blue', stock: 60 },
          { size: '36', color: 'Blue', stock: 50 },
          { size: '32', color: 'Black', stock: 45 },
          { size: '34', color: 'Black', stock: 60 },
        ]
      },
      {
        name: 'Jogger Pants',
        description: 'Comfortable jogger pants for casual wear',
        price: 54.99,
        categorySlug: 'men-pants',
        brandName: 'Adidas',
        variants: [
          { size: 'S', color: 'Black', stock: 30 },
          { size: 'M', color: 'Black', stock: 50 },
          { size: 'L', color: 'Black', stock: 70 },
          { size: 'M', color: 'Gray', stock: 50 },
          { size: 'L', color: 'Gray', stock: 70 },
        ]
      },
      // More Women's Dresses
      {
        name: 'Maxi Dress',
        description: 'Elegant maxi dress perfect for any occasion',
        price: 89.99,
        categorySlug: 'women-dresses',
        brandName: 'Zara',
        variants: [
          { size: 'S', color: 'Navy', stock: 25 },
          { size: 'M', color: 'Navy', stock: 35 },
          { size: 'L', color: 'Navy', stock: 40 },
          { size: 'M', color: 'Black', stock: 35 },
          { size: 'L', color: 'Black', stock: 40 },
        ]
      },
      {
        name: 'Wrap Dress',
        description: 'Flattering wrap dress with elegant design',
        price: 79.99,
        categorySlug: 'women-dresses',
        brandName: 'H&M',
        variants: [
          { size: 'S', color: 'Floral', stock: 30 },
          { size: 'M', color: 'Floral', stock: 40 },
          { size: 'L', color: 'Floral', stock: 45 },
          { size: 'M', color: 'Solid Black', stock: 40 },
        ]
      },
      {
        name: 'Bodycon Dress',
        description: 'Stylish bodycon dress for night out',
        price: 59.99,
        categorySlug: 'women-dresses',
        brandName: 'Zara',
        variants: [
          { size: 'S', color: 'Black', stock: 20 },
          { size: 'M', color: 'Black', stock: 35 },
          { size: 'L', color: 'Black', stock: 40 },
          { size: 'M', color: 'Red', stock: 35 },
        ]
      },
      {
        name: 'A-Line Dress',
        description: 'Classic A-line dress with flared skirt',
        price: 69.99,
        categorySlug: 'women-dresses',
        brandName: 'H&M',
        variants: [
          { size: 'S', color: 'Blue', stock: 25 },
          { size: 'M', color: 'Blue', stock: 35 },
          { size: 'L', color: 'Blue', stock: 40 },
          { size: 'M', color: 'Pink', stock: 35 },
        ]
      },
      // More Women's Tops
      {
        name: 'Silk Blouse',
        description: 'Luxurious silk blouse for elegant occasions',
        price: 89.99,
        categorySlug: 'women-tops',
        brandName: 'Gucci',
        variants: [
          { size: 'S', color: 'White', stock: 15 },
          { size: 'M', color: 'White', stock: 25 },
          { size: 'L', color: 'White', stock: 30 },
          { size: 'M', color: 'Black', stock: 25 },
        ]
      },
      {
        name: 'Off-Shoulder Top',
        description: 'Trendy off-shoulder top perfect for summer',
        price: 39.99,
        categorySlug: 'women-tops',
        brandName: 'Zara',
        variants: [
          { size: 'S', color: 'White', stock: 25 },
          { size: 'M', color: 'White', stock: 40 },
          { size: 'L', color: 'White', stock: 45 },
          { size: 'M', color: 'Black', stock: 40 },
        ]
      },
      {
        name: 'Tank Top',
        description: 'Comfortable tank top for layering',
        price: 24.99,
        categorySlug: 'women-tops',
        brandName: 'H&M',
        variants: [
          { size: 'S', color: 'Black', stock: 30 },
          { size: 'M', color: 'Black', stock: 50 },
          { size: 'L', color: 'Black', stock: 60 },
          { size: 'S', color: 'White', stock: 30 },
          { size: 'M', color: 'White', stock: 50 },
          { size: 'L', color: 'White', stock: 60 },
        ]
      },
      {
        name: 'Knit Sweater',
        description: 'Cozy knit sweater for cooler days',
        price: 64.99,
        categorySlug: 'women-tops',
        brandName: 'Zara',
        variants: [
          { size: 'S', color: 'Beige', stock: 20 },
          { size: 'M', color: 'Beige', stock: 35 },
          { size: 'L', color: 'Beige', stock: 40 },
          { size: 'M', color: 'Gray', stock: 35 },
          { size: 'L', color: 'Gray', stock: 40 },
        ]
      },
      // More Women's Jeans
      {
        name: 'Bootcut Jeans',
        description: 'Classic bootcut style jeans',
        price: 79.99,
        categorySlug: 'women-jeans',
        brandName: 'Levi\'s',
        variants: [
          { size: '26', color: 'Blue', stock: 25 },
          { size: '28', color: 'Blue', stock: 35 },
          { size: '30', color: 'Blue', stock: 50 },
          { size: '32', color: 'Blue', stock: 45 },
          { size: '28', color: 'Black', stock: 35 },
          { size: '30', color: 'Black', stock: 50 },
        ]
      },
      {
        name: 'Straight Leg Jeans',
        description: 'Versatile straight leg jeans',
        price: 74.99,
        categorySlug: 'women-jeans',
        brandName: 'Levi\'s',
        variants: [
          { size: '26', color: 'Blue', stock: 20 },
          { size: '28', color: 'Blue', stock: 30 },
          { size: '30', color: 'Blue', stock: 45 },
          { size: '32', color: 'Blue', stock: 40 },
          { size: '30', color: 'Light Blue', stock: 45 },
        ]
      },
      {
        name: 'Wide Leg Jeans',
        description: 'Trendy wide leg jeans with modern fit',
        price: 84.99,
        categorySlug: 'women-jeans',
        brandName: 'Zara',
        variants: [
          { size: '28', color: 'Blue', stock: 25 },
          { size: '30', color: 'Blue', stock: 40 },
          { size: '32', color: 'Blue', stock: 35 },
          { size: '30', color: 'Black', stock: 40 },
        ]
      },
    ];

    let productCount = 0;
    let variantCount = 0;

    for (const productData of products) {
      const categoryId = categoryMap[productData.categorySlug];
      const brandId = brandMap[productData.brandName];

      if (!categoryId) {
        console.log(`⚠️  Category not found: ${productData.categorySlug}`);
        continue;
      }

      if (!brandId) {
        console.log(`⚠️  Brand not found: ${productData.brandName}`);
        continue;
      }

      // Check if product already exists
      const existing = await prisma.product.findFirst({
        where: {
          name: productData.name,
          categoryId: categoryId
        }
      });

      if (existing) {
        console.log(`⏭️  Skipping existing product: ${productData.name}`);
        continue;
      }

      // Create product with variants
      const product = await prisma.product.create({
        data: {
          name: productData.name,
          description: productData.description,
          price: productData.price,
          categoryId: categoryId,
          brandId: brandId,
          isActive: true,
          variants: {
            create: productData.variants.map(v => ({
              size: v.size,
              color: v.color,
              sku: `${productData.name.substring(0, 3).toUpperCase()}-${v.size}-${v.color.substring(0, 3).toUpperCase()}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
              stockQuantity: v.stock,
              priceModifier: 0,
              images: getProductImages(productData.categorySlug, productData.name)
            }))
          }
        }
      });

      productCount++;
      variantCount += productData.variants.length;
      console.log(`✓ Created: ${productData.name} (${productData.variants.length} variants)`);
    }

    console.log(`\n✅ Successfully populated:`);
    console.log(`   - Products: ${productCount}`);
    console.log(`   - Variants: ${variantCount}`);

  } catch (error) {
    console.error('❌ Error populating products:', error);
  } finally {
    await prisma.$disconnect();
  }
}

populateProducts();

