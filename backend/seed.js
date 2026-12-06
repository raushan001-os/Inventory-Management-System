const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { Product } = require('./models/Product');

dotenv.config();

const sampleProducts = [
  {
    name: 'Wireless Ergonomic Mouse',
    productId: 'PRD-1001',
    category: 'Electronics',
    price: 39.99,
    quantity: 45,
    supplierName: 'LogiTech Supply Co.',
    dateAdded: new Date('2026-12-01'),
  },
  {
    name: 'Mechanical Keyboard Pro',
    productId: 'PRD-1002',
    category: 'Electronics',
    price: 89.5,
    quantity: 8,
    supplierName: 'KeyChron Distributors',
    dateAdded: new Date('2026-12-02'),
  },
  {
    name: 'Adjustable Standing Desk',
    productId: 'PRD-1003',
    category: 'Furniture',
    price: 349.0,
    quantity: 12,
    supplierName: 'ErgoWorkspace Ltd.',
    dateAdded: new Date('2026-12-03'),
  },
  {
    name: 'Mesh Office Chair',
    productId: 'PRD-1004',
    category: 'Furniture',
    price: 215.0,
    quantity: 5,
    supplierName: 'ComfortSeat Imports',
    dateAdded: new Date('2026-12-04'),
  },
  {
    name: 'A4 Copy Paper (500 Sheets)',
    productId: 'PRD-1005',
    category: 'Office Supplies',
    price: 7.25,
    quantity: 120,
    supplierName: 'PaperMill Direct',
    dateAdded: new Date('2026-12-04'),
  },
  {
    name: 'USB-C Multiport Hub',
    productId: 'PRD-1006',
    category: 'Accessories',
    price: 49.0,
    quantity: 3,
    supplierName: 'Anker Wholesale',
    dateAdded: new Date('2026-12-05'),
  },
  {
    name: '27-inch IPS Monitor',
    productId: 'PRD-1007',
    category: 'Electronics',
    price: 279.99,
    quantity: 18,
    supplierName: 'VisionDisplay Corp.',
    dateAdded: new Date('2026-12-06'),
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();
    await Product.deleteMany({});
    await Product.insertMany(sampleProducts);
    console.log(`Seeded ${sampleProducts.length} sample products successfully.`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error(`Seeding failed: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();
