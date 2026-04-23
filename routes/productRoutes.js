import express from 'express';
import Product from '../models/Product.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// @route   GET /api/products
// @desc    Get all products
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = {};
    if (category && category !== 'All') query.category = category;
    if (search) query.name = { $regex: search, $options: 'i' };

    const products = await Product.find(query).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).send('Server Error');
  }
});

// @route   POST /api/products
// @desc    Add a product
// @access  Private Admin
router.post('/', protect, authorize(['admin']), upload.single('image'), async (req, res) => {
  try {
    const { name, price, description, image, sellerName, category, stock } = req.body;
    const uploadedImagePath = req.file ? `/public/uploads/${req.file.filename}` : image;
    const product = new Product({
      name,
      price: Number(price),
      description,
      image: uploadedImagePath,
      sellerName,
      category,
      stock: Number(stock || 0),
    });
    await product.save();
    res.status(201).json({ message: 'Product listed successfully!', product });
  } catch (error) {
    res.status(500).send('Server Error');
  }
});

export default router;
