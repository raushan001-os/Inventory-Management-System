const mongoose = require('mongoose');

const PRODUCT_CATEGORIES = [
  'Electronics',
  'Furniture',
  'Office Supplies',
  'Clothing',
  'Accessories',
  'Food & Beverages',
  'Other',
];

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      minlength: [2, 'Product name must be at least 2 characters long'],
      maxlength: [120, 'Product name cannot exceed 120 characters'],
    },
    productId: {
      type: String,
      required: [true, 'Product ID is required'],
      unique: true,
      trim: true,
      uppercase: true,
      minlength: [2, 'Product ID must be at least 2 characters long'],
      maxlength: [40, 'Product ID cannot exceed 40 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: PRODUCT_CATEGORIES,
        message: `Category must be one of: ${PRODUCT_CATEGORIES.join(', ')}`,
      },
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0, 'Quantity cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Quantity must be a whole number',
      },
    },
    supplierName: {
      type: String,
      required: [true, 'Supplier name is required'],
      trim: true,
      minlength: [2, 'Supplier name must be at least 2 characters long'],
      maxlength: [100, 'Supplier name cannot exceed 100 characters'],
    },
    dateAdded: {
      type: Date,
      required: [true, 'Date added is required'],
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

productSchema.index({ name: 1 });
productSchema.index({ category: 1 });

const Product = mongoose.model('Product', productSchema);

module.exports = { Product, PRODUCT_CATEGORIES };
