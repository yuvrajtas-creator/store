import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { products as catalogProducts } from '../shared/products.js';
import { registerAuthRoutes } from '../shared/auth.js';

const app = express();
app.use(cors());
app.use(express.json());

const productSchema = new mongoose.Schema({
  name: String,
  category: String,
  price: Number,
  oldPrice: Number,
  image: String,
  tag: String,
  description: String,
  sizes: [String],
  colors: [String]
}, { timestamps: true });

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
const seedProducts = [
  { name: 'The Siena Coat', category: 'Outerwear', price: 289, oldPrice: 360, image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85', tag: 'Bestseller' },
  { name: 'Luna Silk Dress', category: 'Dresses', price: 198, image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=85', tag: 'New in' },
  { name: 'Sculpted Leather Bag', category: 'Accessories', price: 160, image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85', tag: '' },
  { name: 'Haven Knit Set', category: 'Knitwear', price: 145, image: 'https://images.unsplash.com/photo-1618244972963-dbee1a7edc95?auto=format&fit=crop&w=900&q=85', tag: 'New in' },
  { name: 'Alba Wide-Leg Trouser', category: 'Trousers', price: 119, oldPrice: 150, image: 'https://images.unsplash.com/photo-1506629905607-d9e0c8b2edb0?auto=format&fit=crop&w=900&q=85', tag: 'Sale' },
  { name: 'Ribbed Essential Tee', category: 'Essentials', price: 48, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85', tag: '' }
];

let connection;
const connect = () => {
  if (!process.env.MONGODB_URI) return Promise.resolve();
  if (!connection) connection = mongoose.connect(process.env.MONGODB_URI);
  return connection;
};

app.get('/api/products', async (_req, res) => {
  try {
    await connect();
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products.length ? products : catalogProducts);
  } catch {
    res.json(seedProducts);
  }
});

app.get('/api/health', (_req, res) => res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'demo mode' }));
registerAuthRoutes(app, connect);

export default app;
