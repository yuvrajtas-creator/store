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

const Product = mongoose.model('Product', productSchema);
const connect = () => mongoose.connection.readyState === 1 ? Promise.resolve() : mongoose.connect(process.env.MONGODB_URI);

const seedProducts = [
  { name: 'The Siena Coat', category: 'Outerwear', price: 289, oldPrice: 360, image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85', tag: 'Bestseller', description: 'A softly structured wool-blend coat with an easy, enveloping silhouette.', sizes: ['XS', 'S', 'M', 'L'], colors: ['Camel', 'Black'] },
  { name: 'Luna Silk Dress', category: 'Dresses', price: 198, image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=85', tag: 'New in', description: 'Cut from fluid silk with a cowl neckline and a liquid, bias-cut shape.', sizes: ['XS', 'S', 'M', 'L'], colors: ['Olive', 'Ink'] },
  { name: 'Sculpted Leather Bag', category: 'Accessories', price: 160, image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85', tag: '', description: 'A softly sculpted shoulder bag in vegetable-tanned leather.', sizes: ['One size'], colors: ['Espresso', 'Oat'] },
  { name: 'Haven Knit Set', category: 'Knitwear', price: 145, image: 'https://images.unsplash.com/photo-1618244972963-dbee1a7edc95?auto=format&fit=crop&w=900&q=85', tag: 'New in', description: 'The quiet luxury set you will reach for on slow mornings and late nights.', sizes: ['XS', 'S', 'M', 'L'], colors: ['Cream', 'Moss'] },
  { name: 'Alba Wide-Leg Trouser', category: 'Trousers', price: 119, oldPrice: 150, image: 'https://images.unsplash.com/photo-1506629905607-d9e0c8b2edb0?auto=format&fit=crop&w=900&q=85', tag: 'Sale', description: 'A clean, high-rise trouser with a generous leg and beautiful drape.', sizes: ['XS', 'S', 'M', 'L'], colors: ['Stone', 'Black'] },
  { name: 'Ribbed Essential Tee', category: 'Essentials', price: 48, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85', tag: '', description: 'A considered everyday tee in a substantial organic cotton rib.', sizes: ['XS', 'S', 'M', 'L', 'XL'], colors: ['White', 'Black'] }
];

app.get('/api/products', async (_req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products.length ? products : catalogProducts);
  } catch {
    res.json(seedProducts);
  }
});

app.get('/api/health', (_req, res) => res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'demo mode' }));
registerAuthRoutes(app, connect);

const port = process.env.PORT || 5000;
const start = async () => {
  if (process.env.MONGODB_URI) {
    try { await mongoose.connect(process.env.MONGODB_URI); console.log('MongoDB connected'); }
    catch (error) { console.log('MongoDB unavailable, serving demo catalog:', error.message); }
  } else console.log('No MONGODB_URI yet, serving demo catalog.');
  app.listen(port, () => console.log(`API running on http://localhost:${port}`));
};
start();
