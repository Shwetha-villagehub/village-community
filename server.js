import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import mongoose from 'mongoose';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

// Import new routes
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import productRoutes from './routes/productRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import mediaRoutes from './routes/mediaRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- Configuration ---
const MONGODB_URI =
  process.env.MONGODB_URI ||
  process.env.MONGODB_URL ||
  process.env.MONGO_URL ||
  'mongodb://localhost:27017/villagecommunity';
const uploadRoot =
  process.env.UPLOAD_DIR ||
  path.join(process.env.RENDER_DISK_ROOT || __dirname, 'public', 'uploads');
const app = express();
const PORT = process.env.PORT || 5000;

app.set('trust proxy', 1);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure uploads directory exists
if (!fs.existsSync(uploadRoot)) {
  fs.mkdirSync(uploadRoot, { recursive: true });
}
app.use('/public/uploads', express.static(uploadRoot));

// --- Security Middleware ---
app.use(helmet()); // Set various HTTP headers for security

// Rate limiting to prevent brute-force attacks
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Max 100 requests per 15 minutes per IP
  message: 'Too many requests from this IP, please try again after 15 minutes',
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});
app.use('/api/', apiLimiter); // Apply to all API routes

// Job Application Schema
const JobApplicationSchema = new mongoose.Schema({
  jobId: Number,
  jobTitle: String,
  fullName: String,
  phone: String,
  email: String,
  message: String,
  resumePath: String,
  appliedAt: { type: Date, default: Date.now }
});
const JobApplication = mongoose.model('JobApplication', JobApplicationSchema);

// Note: For production, consider cloud storage (AWS S3, Google Cloud Storage)
// or MongoDB GridFS for large files instead of local file system.

// --- API Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/media', mediaRoutes);

app.get('/api/jobs', (req, res) => {
  res.json([]);
});

app.get('/api/orders', (req, res) => {
  res.json([]);
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    environment: process.env.NODE_ENV || 'development',
    uploadsPath: uploadRoot,
  });
});

// Resume Upload Configuration
const resumeStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(uploadRoot, 'resumes');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const uploadResume = multer({ storage: resumeStorage });

app.post('/api/jobs/apply', uploadResume.single('resume'), async (req, res) => {
  try {
    const application = new JobApplication({
      ...req.body,
      resumePath: req.file ? req.file.path : null
    });
    await application.save();
    res.status(201).json({ message: 'Application submitted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/job-applications', async (req, res) => {
  try {
    const applications = await JobApplication.find().sort({ appliedAt: -1 });
    res.json(applications);
  } catch (err) {
    console.error('Error fetching applications:', err);
    res.status(500).json({ error: err.message });
  }
});

const distDir = path.join(__dirname, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));

  app.get(/^(?!\/api).*/, (req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// --- Error Handling Middleware (optional, but good practice) ---
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something broke!');
});



// Remove the old in-memory mediaDb and its routes
// The MediaGallery and MediaUpload components will be updated to use the new videoRoutes
// For now, let's keep the server running with the new setup.

const startServer = async () => {
  try {
    // MongoDB connection with optimized settings for Atlas
    await mongoose.connect(MONGODB_URI, {
      maxPoolSize: 10,
      minPoolSize: 2,
      maxIdleTimeMS: 60000,
      connectTimeoutMS: 60000,      // 60 seconds for initial connection
      socketTimeoutMS: 120000,      // 120 seconds for socket operations
      serverSelectionTimeoutMS: 60000, // 60 seconds to find a primary
      retryWrites: true,
      retryReads: true,
      w: 'majority',
      family: 4  // Force IPv4 only
    });
    
    console.log('✅ MongoDB connected successfully!');
    console.log(`Connection pool: min=2, max=10`);
    
    app.listen(PORT, () => console.log(`🚀 Backend running at http://localhost:${PORT}`));
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  }
};

startServer();
