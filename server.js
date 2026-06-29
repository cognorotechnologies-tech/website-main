const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// File paths
const PRODUCTS_FILE = path.join(__dirname, 'data', 'products.json');
const ADMINS_FILE = path.join(__dirname, 'data', 'admins.json');
const CARTS_FILE = path.join(__dirname, 'data', 'carts.json');

// Initialize data files
async function initDataFiles() {
  try {
    await fs.mkdir(path.join(__dirname, 'data'), { recursive: true });
    
    // Initialize products
    try {
      await fs.access(PRODUCTS_FILE);
    } catch {
      const initialProducts = [
        {
          id: 1,
          name: "Wireless Headphones",
          description: "High-quality wireless headphones with noise cancellation",
          price: 99.99,
          image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
          category: "Electronics",
          stock: 50
        },
        {
          id: 2,
          name: "Smart Watch",
          description: "Feature-rich smartwatch with fitness tracking",
          price: 199.99,
          image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500",
          category: "Electronics",
          stock: 30
        },
        {
          id: 3,
          name: "Laptop Backpack",
          description: "Durable laptop backpack with multiple compartments",
          price: 49.99,
          image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500",
          category: "Accessories",
          stock: 75
        },
        {
          id: 4,
          name: "Running Shoes",
          description: "Comfortable running shoes with cushioned sole",
          price: 79.99,
          image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500",
          category: "Footwear",
          stock: 60
        }
      ];
      await fs.writeFile(PRODUCTS_FILE, JSON.stringify(initialProducts, null, 2));
    }

    // Initialize admin
    try {
      await fs.access(ADMINS_FILE);
    } catch {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const admin = {
        id: 1,
        username: 'admin',
        password: hashedPassword,
        email: 'admin@ecommerce.com'
      };
      await fs.writeFile(ADMINS_FILE, JSON.stringify([admin], null, 2));
    }

    // Initialize carts
    try {
      await fs.access(CARTS_FILE);
    } catch {
      await fs.writeFile(CARTS_FILE, JSON.stringify({}, null, 2));
    }
  } catch (error) {
    console.error('Error initializing data files:', error);
  }
}

// Helper functions
async function readJSON(file) {
  try {
    const data = await fs.readFile(file, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

async function writeJSON(file, data) {
  await fs.writeFile(file, JSON.stringify(data, null, 2));
}

// Auth middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
}

// Routes

// Get all products
app.get('/api/products', async (req, res) => {
  try {
    const products = await readJSON(PRODUCTS_FILE);
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Get single product
app.get('/api/products/:id', async (req, res) => {
  try {
    const products = await readJSON(PRODUCTS_FILE);
    const product = products.find(p => p.id === parseInt(req.params.id));
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// Admin login
app.post('/api/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const admins = await readJSON(ADMINS_FILE);
    const admin = admins.find(a => a.username === username);

    if (!admin) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, admin.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: admin.id, username: admin.username }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, username: admin.username });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// Get cart
app.get('/api/cart', async (req, res) => {
  try {
    const cartId = req.query.cartId || 'default';
    const carts = await readJSON(CARTS_FILE);
    res.json(carts[cartId] || { items: [], total: 0 });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch cart' });
  }
});

// Add to cart
app.post('/api/cart', async (req, res) => {
  try {
    const { productId, quantity = 1, cartId = 'default' } = req.body;
    const products = await readJSON(PRODUCTS_FILE);
    const product = products.find(p => p.id === parseInt(productId));

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const carts = await readJSON(CARTS_FILE);
    if (!carts[cartId]) {
      carts[cartId] = { items: [], total: 0 };
    }

    const existingItem = carts[cartId].items.find(item => item.productId === parseInt(productId));
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      carts[cartId].items.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity
      });
    }

    carts[cartId].total = carts[cartId].items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    await writeJSON(CARTS_FILE, carts);

    res.json(carts[cartId]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add to cart' });
  }
});

// Remove from cart
app.delete('/api/cart/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    const cartId = req.query.cartId || 'default';
    const carts = await readJSON(CARTS_FILE);

    if (carts[cartId]) {
      carts[cartId].items = carts[cartId].items.filter(item => item.productId !== parseInt(productId));
      carts[cartId].total = carts[cartId].items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      await writeJSON(CARTS_FILE, carts);
    }

    res.json(carts[cartId] || { items: [], total: 0 });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove from cart' });
  }
});

// Admin routes - protected
app.post('/api/admin/products', authenticateToken, async (req, res) => {
  try {
    const { name, description, price, image, category, stock } = req.body;
    const products = await readJSON(PRODUCTS_FILE);
    
    const newProduct = {
      id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1,
      name,
      description,
      price: parseFloat(price),
      image,
      category,
      stock: parseInt(stock)
    };

    products.push(newProduct);
    await writeJSON(PRODUCTS_FILE, products);
    res.json(newProduct);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create product' });
  }
});

app.put('/api/admin/products/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, image, category, stock } = req.body;
    const products = await readJSON(PRODUCTS_FILE);
    
    const index = products.findIndex(p => p.id === parseInt(id));
    if (index === -1) {
      return res.status(404).json({ error: 'Product not found' });
    }

    products[index] = {
      ...products[index],
      name,
      description,
      price: parseFloat(price),
      image,
      category,
      stock: parseInt(stock)
    };

    await writeJSON(PRODUCTS_FILE, products);
    res.json(products[index]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update product' });
  }
});

app.delete('/api/admin/products/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const products = await readJSON(PRODUCTS_FILE);
    const filtered = products.filter(p => p.id !== parseInt(id));
    
    await writeJSON(PRODUCTS_FILE, filtered);
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// Start server
initDataFiles().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
