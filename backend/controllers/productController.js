const mongoose = require('mongoose');
const { Product, PRODUCT_CATEGORIES } = require('../models/Product');

const getLowStockThreshold = () => {
  const parsed = Number(process.env.LOW_STOCK_THRESHOLD);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 10;
};

/**
 * Validate and sanitize incoming product payload.
 * Returns { data, errors } where errors is null if valid.
 */
const validateProductPayload = (body) => {
  const errors = {};

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const productId = typeof body.productId === 'string' ? body.productId.trim().toUpperCase() : '';
  const category = typeof body.category === 'string' ? body.category.trim() : '';
  const supplierName = typeof body.supplierName === 'string' ? body.supplierName.trim() : '';

  const price = body.price === '' || body.price === null || body.price === undefined
    ? NaN
    : Number(body.price);

  const quantity = body.quantity === '' || body.quantity === null || body.quantity === undefined
    ? NaN
    : Number(body.quantity);

  const dateAdded = body.dateAdded ? new Date(body.dateAdded) : new Date();

  if (!name || name.length < 2) {
    errors.name = 'Product name must be at least 2 characters';
  }
  if (!productId || productId.length < 2) {
    errors.productId = 'Product ID must be at least 2 characters';
  } else if (!/^[A-Z0-9_-]+$/.test(productId)) {
    errors.productId = 'Product ID can only contain letters, numbers, hyphens, and underscores';
  }
  if (!PRODUCT_CATEGORIES.includes(category)) {
    errors.category = 'Please select a valid category';
  }
  if (!Number.isFinite(price) || price <= 0) {
    errors.price = 'Price must be a valid number greater than 0';
  }
  if (!Number.isFinite(quantity) || quantity < 0 || !Number.isInteger(quantity)) {
    errors.quantity = 'Quantity must be a whole number of 0 or more';
  }
  if (!supplierName || supplierName.length < 2) {
    errors.supplierName = 'Supplier name must be at least 2 characters';
  }
  if (Number.isNaN(dateAdded.getTime())) {
    errors.dateAdded = 'Please provide a valid date';
  }

  return {
    data: {
      name,
      productId,
      category,
      price: Number.isFinite(price) ? Math.round(price * 100) / 100 : price,
      quantity,
      supplierName,
      dateAdded,
    },
    errors: Object.keys(errors).length > 0 ? errors : null,
  };
};

/**
 * GET /api/products/stats
 * Returns inventory statistics, low-stock items, and recently added products.
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const threshold = getLowStockThreshold();
    const products = await Product.find().sort({ dateAdded: -1, createdAt: -1 }).lean();

    let totalStockQuantity = 0;
    let totalInventoryValue = 0;
    const lowStockProducts = [];
    const categoryMap = new Map();

    for (const product of products) {
      totalStockQuantity += product.quantity;
      totalInventoryValue += product.price * product.quantity;

      if (product.quantity <= threshold) {
        lowStockProducts.push(product);
      }

      const existing = categoryMap.get(product.category) || {
        category: product.category,
        count: 0,
        quantity: 0,
        value: 0,
      };
      existing.count += 1;
      existing.quantity += product.quantity;
      existing.value += product.price * product.quantity;
      categoryMap.set(product.category, existing);
    }

    lowStockProducts.sort((a, b) => a.quantity - b.quantity);

    const recentlyAddedProducts = products.slice(0, 5);
    const categoryBreakdown = Array.from(categoryMap.values()).sort((a, b) => b.value - a.value);

    res.status(200).json({
      success: true,
      data: {
        totalProducts: products.length,
        totalStockQuantity,
        lowStockCount: lowStockProducts.length,
        outOfStockCount: products.filter((p) => p.quantity === 0).length,
        totalInventoryValue: Math.round(totalInventoryValue * 100) / 100,
        lowStockThreshold: threshold,
        lowStockProducts,
        recentlyAddedProducts,
        categoryBreakdown,
        categories: PRODUCT_CATEGORIES,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/products
 * List products with optional ?search=, ?category=, and ?stock= filters.
 */
const getProducts = async (req, res, next) => {
  try {
    const { search, category, stock } = req.query;
    const filter = {};
    const threshold = getLowStockThreshold();

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ name: regex }, { productId: regex }, { supplierName: regex }];
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (stock === 'low') {
      filter.quantity = { $lte: threshold };
    } else if (stock === 'out') {
      filter.quantity = 0;
    } else if (stock === 'in') {
      filter.quantity = { $gt: threshold };
    }

    const products = await Product.find(filter).sort({ dateAdded: -1, createdAt: -1 }).lean();

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/products/:id
 * Fetch a single product by MongoDB _id.
 */
const getProductById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(400);
      throw new Error('Invalid product record ID');
    }

    const product = await Product.findById(req.params.id).lean();
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/products
 * Create a new product in MongoDB.
 */
const createProduct = async (req, res, next) => {
  try {
    const { data, errors } = validateProductPayload(req.body);
    if (errors) {
      return res.status(400).json({
        success: false,
        message: Object.values(errors)[0],
        errors,
      });
    }

    const existing = await Product.findOne({ productId: data.productId }).lean();
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Product ID "${data.productId}" is already in use`,
        errors: { productId: `Product ID "${data.productId}" is already in use` },
      });
    }

    const created = await Product.create(data);

    res.status(201).json({
      success: true,
      message: 'Product added successfully',
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/products/:id
 * Update an existing product by MongoDB _id.
 */
const updateProduct = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(400);
      throw new Error('Invalid product record ID');
    }

    const existingProduct = await Product.findById(req.params.id);
    if (!existingProduct) {
      res.status(404);
      throw new Error('Product not found');
    }

    const { data, errors } = validateProductPayload(req.body);
    if (errors) {
      return res.status(400).json({
        success: false,
        message: Object.values(errors)[0],
        errors,
      });
    }

    const duplicate = await Product.findOne({
      productId: data.productId,
      _id: { $ne: req.params.id },
    }).lean();

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: `Product ID "${data.productId}" is already assigned to another product`,
        errors: { productId: `Product ID "${data.productId}" is already in use` },
      });
    }

    existingProduct.name = data.name;
    existingProduct.productId = data.productId;
    existingProduct.category = data.category;
    existingProduct.price = data.price;
    existingProduct.quantity = data.quantity;
    existingProduct.supplierName = data.supplierName;
    existingProduct.dateAdded = data.dateAdded;

    const updated = await existingProduct.save();

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/products/:id
 * Delete a product by MongoDB _id.
 */
const deleteProduct = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(400);
      throw new Error('Invalid product record ID');
    }

    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      res.status(404);
      throw new Error('Product not found');
    }

    res.status(200).json({
      success: true,
      message: `Deleted "${deleted.name}" (${deleted.productId})`,
      data: deleted,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
