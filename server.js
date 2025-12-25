const express = require('express');
const app = express();
const { checkDataFiles } = require('./middleware/check-files-middleware');
const { authenticateAdmin } = require('./middleware/admins-middleware');
require('dotenv').config();

const port = process.env.PORT || 3000;

app.use(express.json());
app.use(checkDataFiles);

app.get("/api/status", (req, res) => {
  res.json({ status: 'Server is running', message: 'OK' });
  console.log(req.body);
});

const productsRouter = require('./routes/products');

app.use('/api/products', (req, res, next) => {
  if (req.method === 'POST' || req.method === 'PUT' || req.method === 'DELETE') {
    return authenticateAdmin(req, res, next);
  }
  next();
});

app.use('/api/products', productsRouter);

const adminsRouter = require('./routes/admins');
app.use('/api/admins', adminsRouter);

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});