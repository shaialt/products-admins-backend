const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');

async function authenticateAdmin(req, res, next) {
    const { username, password } = req.query;
    
    if (!username || !password) {
        return res.status(401).json({ error: 'Missing credentials' });
    }
    
    try {
        const adminsPath = path.join(__dirname, '..', 'data', 'admins.json');        
        const data = fs.readFileSync(adminsPath, 'utf-8');
        const admins = data ? JSON.parse(data) : [];
        
        const admin = admins.find(admin => admin.username === username);

        if (!admin) {
            return res.status(403).json({ error: 'Invalid credentials' });
        }

        const isValid = await bcrypt.compare(password, admin.password);
        
        if (!isValid) {
            return res.status(403).json({ error: 'Invalid credentials' });
        }
        
        next();
    } 
    catch (err) {
        return res.status(500).json({ error: 'Authentication failed' });
    }
}

module.exports = { authenticateAdmin };