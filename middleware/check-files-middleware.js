const fs = require('fs');
const path = require('path');

function checkDataFiles(req, res, next) {
    const productsPath = path.join(__dirname, '..' , 'data', 'products.json');
    const adminsPath = path.join(__dirname, '..', 'data', 'admins.json');
    
    if (!fs.existsSync(productsPath)) {
        fs.writeFileSync(productsPath, '[]');
    }
    
    if (!fs.existsSync(adminsPath)) {
        fs.writeFileSync(adminsPath, '[]');
    }
    
    next();
}

module.exports = { checkDataFiles };