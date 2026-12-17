import 'dotenv/config';
import mongoose from 'mongoose';
import { products } from '../shared/products.js';

const productSchema = new mongoose.Schema({}, { strict: false });
const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required');
await mongoose.connect(process.env.MONGODB_URI);
await Product.bulkWrite(products.map(product => ({
  updateOne: {
    filter: { name: product.name },
    update: { $set: (({ _id, ...catalogProduct }) => catalogProduct)(product) },
    upsert: true
  }
})));
console.log(`Seeded ${products.length} products into MongoDB`);
await mongoose.disconnect();
