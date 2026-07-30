# Shelfwood — Simple E-commerce Store

A complete mini e-commerce project built for **Task 1**:

- **Frontend:** HTML, CSS, JavaScript (vanilla, no framework/build step)
- **Backend:** Express.js (Node.js)
- **Database:** a JSON file (`data/db.json`) acting as a lightweight database —
  no separate DB server to install. Swap in MongoDB/MySQL/PostgreSQL later if you want.

## Features

- 🛒 Shopping cart (add, update quantity, remove — stored in the session)
- 📄 Product listing with category filter + search, and a product details page
- 📦 Order processing (checkout form → stock is validated & reduced → order saved)
- 👤 User registration & login (passwords hashed with bcrypt, sessions via `express-session`)
- 🧾 Order history page per logged-in user
- 🎨 A distinctive "general store price-tag" visual design (see `public/css/style.css`)

## Project structure

```
ecommerce-project/
├── server.js               # Express app entry point
├── db.js                   # Tiny JSON-file "database" helper
├── data/db.json            # Products, users, orders live here
├── middleware/
│   └── requireAuth.js      # Blocks routes unless logged in
├── routes/
│   ├── auth.js             # /api/auth/register, /login, /logout, /me
│   ├── products.js         # /api/products, /api/products/:id
│   ├── cart.js              # /api/cart (session-based cart)
│   └── orders.js           # /api/orders (place order, order history)
└── public/                 # Static frontend
    ├── index.html          # Product listing / home page
    ├── product.html        # Product details
    ├── cart.html           # Shopping cart
    ├── checkout.html       # Shipping form → places the order
    ├── order-confirmation.html
    ├── orders.html         # Order history (requires login)
    ├── login.html / register.html
    ├── css/style.css
    └── js/                 # One JS file per page + common.js helpers
```

## Getting started

1. **Install Node.js** (v18+) if you don't have it already.
2. Open a terminal in this folder and install dependencies:

   ```bash
   npm install
   ```

3. Start the server:

   ```bash
   npm start
   ```

4. Open your browser at **http://localhost:3000**

That's it — no database setup, no `.env` file required to get it running locally.

## How it works (quick tour)

- **Browsing:** `index.html` calls `GET /api/products` and renders each product as a
  "price tag" card. Filtering by category or searching just adds query params.
- **Cart:** Adding a product calls `POST /api/cart`, which stores `{ productId, quantity }`
  in the user's session (works even before logging in).
- **Checkout:** `checkout.html` requires you to be logged in. Submitting the shipping
  form calls `POST /api/orders`, which validates stock, reduces it, saves an order
  record tied to your user ID, and empties your cart.
- **Accounts:** `register.html` / `login.html` call the `/api/auth` routes. Passwords
  are hashed with `bcryptjs` before being saved — never stored in plain text.
- **Order history:** `orders.html` calls `GET /api/orders`, which only returns orders
  belonging to the logged-in user.

## Notes for extending this

- To move from the JSON file to a real database, only `db.js` needs to change —
  every route just calls `readDB()` / `writeDB()`.
- To add product images of your own, replace the `image` URLs in `data/db.json`.
- Session data (and the cart) resets if you restart the server, since it's stored
  server-side in memory by default — for a persistent cart across restarts, swap
  the default `express-session` memory store for a file or database-backed store.
