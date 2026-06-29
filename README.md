# Ecommerce Website with Admin Panel

A full-stack ecommerce website built with Node.js, Express, and vanilla JavaScript. Features a responsive design for both customers and administrators.

## Features

### Customer Features
- Browse products with search and category filtering
- View product details
- Add products to shopping cart
- Responsive design for mobile and desktop
- Shopping cart management

### Admin Features
- Secure admin login system
- Add new products
- Edit existing products
- Delete products
- View all products in admin panel

## Technology Stack

- **Backend**: Node.js, Express.js
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Data Storage**: JSON files (can be upgraded to database)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

3. Open your browser and navigate to:
```
http://localhost:3000
```

## Default Admin Credentials

- **Username**: `admin`
- **Password**: `admin123`

**Important**: Change the admin password in production!

## Project Structure

```
.
├── server.js              # Express server and API routes
├── package.json           # Dependencies and scripts
├── data/                  # JSON data files (auto-created)
│   ├── products.json     # Product data
│   ├── admins.json       # Admin user data
│   └── carts.json        # Shopping cart data
├── public/               # Frontend files
│   ├── index.html        # Home page
│   ├── products.html     # Products listing page
│   ├── product.html      # Product detail page
│   ├── cart.html         # Shopping cart page
│   ├── admin.html        # Admin panel
│   ├── styles.css        # Responsive styles
│   └── script.js         # Shared JavaScript functions
└── README.md             # This file
```

## API Endpoints

### Public Endpoints
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `GET /api/cart` - Get cart items
- `POST /api/cart` - Add item to cart
- `DELETE /api/cart/:productId` - Remove item from cart

### Admin Endpoints (Require Authentication)
- `POST /api/admin/login` - Admin login
- `POST /api/admin/products` - Create new product
- `PUT /api/admin/products/:id` - Update product
- `DELETE /api/admin/products/:id` - Delete product

## Responsive Design

The website is fully responsive and works on:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (320px - 767px)

## Development Notes

- The JWT secret key is set in `server.js`. Change it in production!
- Data is stored in JSON files for simplicity. For production, consider using MongoDB or PostgreSQL.
- Image URLs use external sources (Unsplash). You can modify this to upload images.
- Shopping carts are stored per session using localStorage.

## Security Considerations for Production

1. Change the JWT_SECRET to a strong, random string
2. Use environment variables for sensitive data
3. Implement rate limiting
4. Add input validation and sanitization
5. Use HTTPS
6. Implement proper session management
7. Add CSRF protection
8. Consider using a proper database instead of JSON files

## License

ISC

