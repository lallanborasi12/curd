require('dotenv').config();
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const app = express();
const port = process.env.PORT || 3001;
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/curd-app';

const itemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  phone: { type: String, required: true },
  image: { type: String, required: true }
}, { timestamps: true });

const Item = mongoose.model('Item', itemSchema);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log(`Connected to MongoDB at ${mongoUri}`);
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  });





app.get('/api/items', async (req, res) => {
  const items = await Item.find().sort({ createdAt: -1 });
  res.json(items);
});

app.get('/api/items/:id', async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }
  res.json(item);
});


app.post('/api/items', async (req, res) => {
  const { name, description, phone, image } = req.body;
  if (!name || !description || !phone, image ) {
    return res.status(400).json({ error: 'Name, description and phone are required.' });
  }
  const newItem = new Item({ name, description, phone, image });
  await newItem.save();
  res.status(201).json(newItem);
});



app.put('/api/items/:id', async (req, res) => {
  const { name, description, phone, image } = req.body;
  if (!name || !description || !phone ||image) {
    return res.status(400).json({ error: 'Name, description, phone and image are required.' });
  }
  const item = await Item.findByIdAndUpdate(
    req.params.id,
    { name, description, phone, image},
    { new: true, runValidators: true }
  );
  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }
  res.json(item);
});

app.delete('/api/items/:id', async (req, res) => {
  const item = await Item.findByIdAndDelete(req.params.id);
  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }
  res.status(204).end();
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});































app.listen(port, () => {
  console.log(`CRUD app listening at http://localhost:${port}`);
});
