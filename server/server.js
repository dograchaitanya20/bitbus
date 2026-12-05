require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');


const app = express();
app.use(cors());
app.use(express.json());

const Product = require('./models/Product');

app.get('/', (req, res) => {
  res.send('hello');
});

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'API running' });
});

// CREATE
app.post('/api/products', async (req, res) => {
  try {
    const { name, sku, price, quantity } = req.body;
    const product = new Product({ name, sku, price, quantity });
    await product.save();
    res.status(201).json({ success: true, data: product });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'SKU already exists' });
    }
    res.status(400).json({ success: false, message: error.message });
  }
});


// LOW STOCK
app.get('/api/products/low-stock', async (req, res) => {
  try {
    const products = await Product.find({ quantity: { $lt: 5 } });
    res.json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// READ (all, with optional ?search=)
app.get('/api/products', async (req, res) => {
  try {
    const { search } = req.query;
    const filter = search ? { name: { $regex: search, $options: 'i' } } : {};
    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// UPDATE
app.put('/api/products/:id', async (req, res) => {
  try {
    const { name, sku, price, quantity } = req.body;
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { name, sku, price, quantity },
      { new: true, runValidators: true }
    );
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, data: product });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE
app.delete('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, message: 'Product deleted' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// STOCK IN
app.post('/api/products/:id/stock-in', async (req, res) => {
  try {
    const amount = Number(req.body.quantity);
    if (!Number.isInteger(amount) || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Quantity must be a positive whole number' });
    }
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    product.quantity += amount;
    await product.save();
    res.json({ success: true, data: product });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// STOCK OUT (never below 0)
app.post('/api/products/:id/stock-out', async (req, res) => {
  try {
    const amount = Number(req.body.quantity);
    if (!Number.isInteger(amount) || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Quantity must be a positive whole number' });
    }
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    if (product.quantity < amount) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Available: ${product.quantity}`,
      });
    }
    product.quantity -= amount;
    await product.save();
    res.json({ success: true, data: product });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// 404 catch-all (must stay last)
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
    app.listen(process.env.PORT || 5000, () => {
      console.log('Server running on port 5000');
    });
  } catch (error) {
    console.error('Failed to start:', error.message);
    process.exit(1);
  }
}

startServer();