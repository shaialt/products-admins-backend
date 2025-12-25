const router = require('express').Router();
const fs = require('fs');
const path = require('path');
const filepath = path.join(__dirname, '../data', 'products.json');

router.get('/', (req, res) => {
    try {
        const data = fs.readFileSync(filepath, 'utf-8');
        const products = data ? JSON.parse(data) : [];
        res.status(200).json(products);
    } 
    catch (err) {
        res.status(500).json({ error: 'Failed to read products data' });
    }
});

router.get('/:id', (req, res) => {
    try {
        const data = fs.readFileSync(filepath, 'utf-8');
        const products = data ? JSON.parse(data) : [];
        
        const product = products.find(product => product.id === req.params.id);
        
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        res.status(200).json(product);
    } 
    catch (err) {
        res.status(500).json({ error: 'Failed to read products data' });
    }
});

router.get('/category/:category', (req, res) => {
    try {
        const data = fs.readFileSync(filepath, 'utf-8');
        const products = data ? JSON.parse(data) : [];
        const filteredProducts = products.filter(product => product.category === req.params.category);
        res.status(200).json(filteredProducts);
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to read products data' });
    }
});

router.post('/', (req, res) => {
    const newProduct = req.body;
    if (!newProduct || !newProduct.id?.trim() || !newProduct.name?.trim() || !newProduct.price || !newProduct.quantity || !newProduct.category?.trim()) {
        return res.status(400).json({ error: 'Missing required fields: id, name, price, quantity, category' });
    }

    if (typeof newProduct.price !== 'number' || newProduct.price <= 0) {
        return res.status(400).json({ error: 'Price must be a positive number' });
    }

    if (typeof newProduct.quantity !== 'number' || newProduct.quantity < 0) {
        return res.status(400).json({ error: 'Quantity must be a positive number' });
    }
    try {
        const data = fs.readFileSync(filepath, 'utf-8');
        const products = data ? JSON.parse(data) : [];

        if (products.find(product => product.id === newProduct.id)) {
            return res.status(409).json({ error: 'Product with this ID already exists' });
        }

        products.push(newProduct);

        fs.writeFileSync(filepath, JSON.stringify(products));
        res.status(201).json(newProduct);
    } 
    catch (err) {
        res.status(500).json({ error: 'Failed to save product data' });
    }
});

router.put('/:id', (req, res) => {
    const updatedData = req.body;
    
    try {
        const data = fs.readFileSync(filepath, 'utf-8');
        const products = data ? JSON.parse(data) : [];
        
        const productIndex = products.findIndex(p => p.id === req.params.id);
        
        if (productIndex === -1) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        products[productIndex] = { ...products[productIndex], ...updatedData };
        
        fs.writeFileSync(filepath, JSON.stringify(products));
        res.status(200).json(products[productIndex]);
    } 
    catch (err) {
        res.status(500).json({ error: 'Failed to update product' });
    }
});

router.delete('/:id', (req, res) => {
    try {
        const data = fs.readFileSync(filepath, 'utf-8');
        const products = data ? JSON.parse(data) : [];
        
        const productIndex = products.findIndex(p => p.id === req.params.id);
        
        if (productIndex === -1) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        const deletedProduct = products.splice(productIndex, 1)[0];
        
        fs.writeFileSync(filepath, JSON.stringify(products));
        res.status(200).json({ 
            message: 'Product deleted successfully', 
            product: deletedProduct 
        });
    } 
    catch (err) {
        res.status(500).json({ error: 'Failed to delete product' });
    }
});

router.delete('/file', (req, res) => {
    try {
        if (fs.existsSync(filepath)) {
            fs.unlinkSync(filepath);
            res.status(200).json({ message: 'Products file deleted successfully' });
        }
        else {
            res.status(404).json({ error: 'Products file not found' });
        }
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to delete products file' });
    }
});

module.exports = router;