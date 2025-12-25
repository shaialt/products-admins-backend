const router = require('express').Router();
const fs = require('fs');
const path = require('path');
const filepath = path.join(__dirname, '../data', 'admins.json');
const bcrypt = require('bcrypt');

router.get('/', (req, res) => {
    try {
        const data = fs.readFileSync(filepath, 'utf-8');
        if (!data) {
            return res.json([]);
        } 
        else {
            const admins = JSON.parse(data);
            res.status(200).json(admins);
        }
    } 
    catch (err) {
        res.status(500).json({ error: 'Failed to read admins data' });
    }
});

router.get('/:id', (req, res) => {
    try {
        const data = fs.readFileSync(filepath, 'utf-8');
        const admins = data ? JSON.parse(data) : [];
        
        const admin = admins.find(a => a.id === req.params.id);
        
        if (!admin) {
            return res.status(404).json({ error: 'Admin not found' });
        }
        
        res.status(200).json(admin);
    } 
    catch (err) {
        res.status(500).json({ error: 'Failed to read admins data' });
    }
});

router.post('/', async (req, res) => {
    const newAdmin = req.body;
    if (!newAdmin || !newAdmin.id?.trim() || !newAdmin.name?.trim() || !newAdmin.username?.trim() || !newAdmin.password?.trim()) {
        return res.status(400).json({ error: 'Missing required fields: id, name, username, password' });
    }

    if (newAdmin.password.length < 6) {
        return res.status(400).json({ error: 'Password must be a string with at least 6 characters' });
    }
    try {
        const data = fs.readFileSync(filepath, 'utf-8');
        const admins = data ? JSON.parse(data) : [];

        if (admins.find(admin => admin.id === newAdmin.id)) {
            return res.status(409).json({ error: 'Admin with this ID already exists' });
        }

        if (admins.find(admin => admin.username === newAdmin.username)) {
            return res.status(409).json({ error: 'Admin with this username already exists' });
        }

        const hashedPassword = await bcrypt.hash(newAdmin.password, 10);
        newAdmin.password = hashedPassword;

        admins.push(newAdmin);

        fs.writeFileSync(filepath, JSON.stringify(admins));
        res.status(201).json(newAdmin);
    } 
    catch (err) {
        res.status(500).json({ error: 'Failed to save admin data' });
    }
});

router.put('/:id', async (req, res) => {
    const updatedData = req.body;
    
    try {
        const data = fs.readFileSync(filepath, 'utf-8');
        const admins = data ? JSON.parse(data) : [];
        
        const adminIndex = admins.findIndex(admin => admin.id === req.params.id);
        
        if (adminIndex === -1) {
            return res.status(404).json({ error: 'Admin not found' });
        }

        if (updatedData.password) {
            if (updatedData.password.length < 6) {
                return res.status(400).json({ error: 'Password must be a string with at least 6 characters' });
            }
            updatedData.password = await bcrypt.hash(updatedData.password, 10);
        }
        
        admins[adminIndex] = { ...admins[adminIndex], ...updatedData };
        
        fs.writeFileSync(filepath, JSON.stringify(admins));
        res.status(200).json(admins[adminIndex]);
    } 
    catch (err) {
        res.status(500).json({ error: 'Failed to update admin' });
    }
});

router.delete('/:id', (req, res) => {
    try {
        const data = fs.readFileSync(filepath, 'utf-8');
        const admins = data ? JSON.parse(data) : [];  // ← admins
        
        const adminIndex = admins.findIndex(admin => admin.id === req.params.id);  // ← admins
        
        if (adminIndex === -1) {
            return res.status(404).json({ error: 'Admin not found' });
        }
        
        const deletedAdmin = admins.splice(adminIndex, 1)[0];  // ← admins
        
        fs.writeFileSync(filepath, JSON.stringify(admins));  // ← admins
        res.status(200).json({ 
            message: 'Admin deleted successfully', 
            admin: deletedAdmin 
        });
    } 
    catch (err) {
        res.status(500).json({ error: 'Failed to delete admin' });
    }
});

module.exports = router;