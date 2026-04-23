import express from 'express';
import Category from '../models/Category.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// @route   GET /api/categories
// @desc    Get all categories
// @access  Public
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find();
    res.json(categories);
  } catch (error) {
    res.status(500).send('Server Error');
  }
});

// @route   POST /api/categories
// @desc    Add a category
// @access  Private Admin
router.post('/', protect, authorize(['admin']), async (req, res) => {
  try {
    const { name, description, icon } = req.body;
    const category = new Category({ name, description, icon });
    await category.save();
    res.status(201).json(category);
  } catch (error) {
    res.status(500).send('Server Error');
  }
});

export default router;
