
const express = require('express');

const app = express();
const PORT = 3000;

app.use(express.json());

// Temporary assets (stored in memory)
let assets = [
  {
    id: 1,
    name: 'Web Server',
    type: 'Server',
    environment: 'Production'
  },
  {
    id: 2,
    name: 'Employee Laptop',
    type: 'Computer',
    environment: 'Office'
  }
];

// Homepage
app.get('/', (req, res) => {
  res.send('CyberGuard backend is running!');
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'success',
    message: 'CyberGuard API is working!'
  });
});

// GET: Retrieve all assets
app.get('/api/assets', (req, res) => {
  res.json(assets);
});

// POST: Add a new asset
app.post('/api/assets', (req, res) => {
  const { name, type, environment } = req.body;

  if (
    typeof name !== 'string' || !name.trim() ||
    typeof type !== 'string' || !type.trim() ||
    typeof environment !== 'string' || !environment.trim()
  ) {
    return res.status(400).json({
      message: 'Name, type, and environment are required.'
    });
  }

  const newAsset = {
    id: Date.now(),
    name: name.trim(),
    type: type.trim(),
    environment: environment.trim()
  };

  assets.push(newAsset);

  res.status(201).json({
    message: 'Asset created successfully.',
    asset: newAsset
  });
});

// DELETE: Remove an asset by ID
app.delete('/api/assets/:id', (req, res) => {
  const assetId = Number(req.params.id);
  const assetExists = assets.some(asset => asset.id === assetId);

  if (!assetExists) {
    return res.status(404).json({
      message: 'Asset not found.'
    });
  }

  assets = assets.filter(asset => asset.id !== assetId);

  res.json({
    message: 'Asset deleted successfully.'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`CyberGuard backend running at http://localhost:${PORT}`);
});
