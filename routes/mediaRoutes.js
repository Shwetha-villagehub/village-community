import express from 'express';
import path from 'path';
import Media from '../models/Media.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const media = await Media.find({}).sort({ createdAt: -1 });
    res.json(media);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Failed to fetch media' });
  }
});

router.post('/upload', upload.single('media'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Media file is required' });
    }

    const mediaType = req.file.mimetype.startsWith('video/') ? 'video' : 'image';
    const media = new Media({
      name: path.parse(req.file.originalname).name,
      url: `/public/uploads/${req.file.filename}`,
      type: mediaType,
      mimeType: req.file.mimetype,
      size: req.file.size,
    });

    await media.save();
    res.status(201).json(media);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Failed to upload media' });
  }
});

export default router;
