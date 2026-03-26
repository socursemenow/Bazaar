# 🛒 Bazaar — E-Commerce Marketplace

A full-stack Shopee-inspired e-commerce platform built with the MERN stack. Features multi-seller shops, real-time chat, order tracking, and an admin panel — all hosted for free.

![Bazaar](https://img.shields.io/badge/Stack-MERN-green) ![License](https://img.shields.io/badge/License-MIT-blue) ![Cost](https://img.shields.io/badge/Hosting-Free-orange)

---

## ✨ Features

### 🛍️ Buyer
- Browse products by category, search, price, and rating
- Product detail page with image gallery and seller info
- Add to cart, update quantity, remove items
- Checkout with address, payment method (COD / GCash / Card)
- Voucher/coupon support
- Order tracking with status progress bar
- Order history and cancellation
- Real-time chat with sellers
- Notification bell for order updates and messages

### 🏪 Seller
- Create and manage your own shop
- Add, edit, and delete products with image upload
- View incoming orders and revenue stats
- Low stock alerts
- Real-time notifications for new orders and messages
- Chat with buyers

### ⚙️ Admin
- Dashboard with site-wide stats (users, products, orders, revenue)
- Manage all users — change roles, delete accounts
- Manage all orders — update status inline
- Approve or hide products

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS v4, Redux Toolkit |
| Backend | Node.js, Express 5, Socket.io |
| Database | MongoDB Atlas (Mongoose) |
| Auth | JWT + Refresh Tokens (httpOnly cookies) |
| Real-time | Socket.io |
| Images | Base64 stored in MongoDB |
| Deployment | Vercel (frontend) + Render (backend) |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (free)
- Git

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/bazaar.git
cd bazaar
```

### 2. Setup the backend
```bash
cd server
npm install
cp .env.example .env
# Fill in your .env values
npm run dev
```

### 3. Setup the frontend
```bash
cd client
npm install
npm run dev
```

### 4. Seed sample data
```bash
cd server
node utils/seed.js
```

This creates 12 sample products and a seller account:
```
Email:    seller@bazaar.ph
Password: password123
```

### 5. Promote to admin (optional)
```bash
node utils/makeAdmin.js
```

---

## 🔑 Environment Variables

Create `server/.env` based on `server/.env.example`:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

MONGO_URI=mongodb+srv://...
JWT_SECRET=your_secret
JWT_REFRESH_SECRET=your_refresh_secret
```

---

## 📁 Project Structure

```
bazaar/
├── client/                  # React + Vite frontend
│   └── src/
│       ├── components/      # Navbar, Footer, common UI
│       ├── features/        # Redux slices (auth, cart, product, order)
│       ├── pages/           # All page components
│       └── services/        # Axios instance, Socket.io
│
└── server/                  # Node + Express backend
    ├── config/              # DB, Redis connections
    ├── controllers/         # Route handlers
    ├── middleware/          # Auth, upload
    ├── models/              # Mongoose schemas
    ├── routes/              # Express routers
    ├── socket/              # Socket.io events
    └── utils/               # Seed, slugify, makeAdmin
```

---

## 🌐 Deployment

| Service | Purpose | Cost |
|---|---|---|
| Vercel | Frontend hosting | Free |
| Render | Backend hosting | Free |
| MongoDB Atlas | Database | Free (512MB) |

See the full deployment guide in `DEPLOYMENT.md`.

---

## 📸 Screenshots

> Coming soon

---

## 📄 License

MIT © 2026 Bazaar PH