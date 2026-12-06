# StockPulse — Inventory Management Dashboard (MERN Stack)

A clean, modern, and beginner-friendly **Inventory Management Dashboard** built with the **MERN Stack** (**MongoDB**, **Express.js**, **React.js**, and **Node.js**).

Designed with a crisp **white, light grey, and blue** dashboard interface, it enables teams to track total inventory valuation, monitor low-stock alerts, and perform full product CRUD operations backed by MongoDB.

---

## Features

- **Dashboard Overview**
  - Displays **Total Products**
  - Displays **Total Stock Quantity**
  - Displays **Low-Stock Products** (count + dedicated alert list)
  - Displays **Total Inventory Value** (`price × quantity`)
  - Displays **Recently Added Products** and **Inventory Value by Category**
  - Automatically recalculates all statistics after every add, edit, or delete operation

- **Product Management**
  - Add new products via a validated modal form (with optional Product ID generator)
  - Edit existing product details and stock levels
  - Delete products with a confirmation modal before removal
  - View all products in a responsive table showing **Product ID, Product Name, Category, Price, Quantity, Supplier Name, and Date Added**
  - Search products by name (plus Product ID or supplier)
  - Filter products by category and stock status (`All`, `In Stock`, `Low Stock`, `Out of Stock`)

- **Notifications & Validation**
  - Client-side and server-side form validation with field-level error feedback
  - Duplicate Product ID detection and centralized API error handling
  - Toast notifications for success and error states

---

## Tech Stack

- **Frontend:** React.js (Vite), Axios, Modern CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose

---

## Project Structure

```text
inventory-management-dashboard/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── productController.js
│   ├── middleware/
│   │   └── errorMiddleware.js
│   ├── models/
│   │   └── Product.js
│   ├── routes/
│   │   └── productRoutes.js
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── DeleteConfirmModal.jsx
│   │   │   ├── Icons.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProductFormModal.jsx
│   │   │   ├── ProductTable.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StatCards.jsx
│   │   │   └── ToastContainer.jsx
│   │   ├── pages/
│   │   │   ├── DashboardView.jsx
│   │   │   └── ProductsView.jsx
│   │   ├── services/
│   │   │   └── productService.js
│   │   ├── utils/
│   │   │   └── formatters.js
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Installation & Setup

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string

### 1. Navigate to the project folder
```bash
cd inventory-management-dashboard
```

### 2. Setup Backend
```bash
cd backend
npm install
```

Verify or update `backend/.env` (created from `backend/.env.example`):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/inventory_management
LOW_STOCK_THRESHOLD=10
```

*(Optional)* Seed sample products into MongoDB:
```bash
npm run seed
```

### 3. Setup Frontend
```bash
cd ../frontend
npm install
```

*(Optional)* Vite automatically proxies `/api` requests to `http://localhost:5000`. If your backend runs on another URL, create `frontend/.env` based on `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

---

## Running the Application

Open **two terminal windows**:

1. **Start the Backend Server:**
   ```bash
   cd inventory-management-dashboard/backend
   npm run dev
   ```
   Backend API runs at `http://localhost:5000`.

2. **Start the Frontend App:**
   ```bash
   cd inventory-management-dashboard/frontend
   npm run dev
   ```
   Frontend dashboard runs at `http://localhost:5173`.

---

## REST API Endpoints

Base URL: `http://localhost:5000/api/products`

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `GET` | `/api/health` | Check API health |
| `GET` | `/api/products/stats` | Get dashboard totals, low-stock items, and recent products |
| `GET` | `/api/products` | List products (`?search=`, `?category=`, `?stock=in\|low\|out`) |
| `GET` | `/api/products/:id` | Get a single product by MongoDB `_id` |
| `POST` | `/api/products` | Create a new product |
| `PUT` | `/api/products/:id` | Update an existing product |
| `DELETE` | `/api/products/:id` | Delete a product |

### Sample Request Body (`POST` / `PUT`)
```json
{
  "name": "Wireless Ergonomic Mouse",
  "productId": "PRD-1001",
  "category": "Electronics",
  "price": 39.99,
  "quantity": 45,
  "supplierName": "LogiTech Supply Co.",
  "dateAdded": "2026-12-06"
}
```
