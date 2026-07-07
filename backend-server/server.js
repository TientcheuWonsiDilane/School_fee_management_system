import express from "express"
import mongoose from "mongoose"
import cors from 'cors';
import dotenv from 'dotenv/config';

import authRoutes from "./routes/auth.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import adminRoutes from "./routes/admin.routes.js";

const app = express();

const PORT = process.env.PORT || 7000;


app.use(cors());
app.use(express.json());

// Connect to MongoDB Atlas
const dbURI = process.env.MONGO_URI;
try {
  await mongoose.connect(dbURI);
  console.log('✅ Connected perfectly to MongoDB Atlas!');
} catch (err) {
  console.error('❌ MongoDB connection error:', err);
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);

// Test route
app.get('/api/test', (req, res) => {
    res.json({ message: "Backend pipeline is fully operational!" });
});



app.listen(PORT, () => {
    console.log(`🚀 Backend server running on http://localhost:${PORT}`);
});
