# Inventory App

A small full-stack inventory app: a REST API (Node.js, Express, MongoDB) with a React frontend for managing products and stock.

## Features

- Create, read, update and delete products
- Search products by name
- Stock-in and stock-out, with stock never allowed to go below 0
- Low-stock listing (quantity below 5)
- Unique SKU per product, with a clear error for duplicates
- React UI: product table, add-product form, and + / - stock buttons with API error messages

## Running the server

```
cd server
npm install
```

Create a `.env` file in `server/`:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/practice
```

Make sure MongoDB is running, then:

```
node server.js
```

## Running the client

```
cd client
npm install
npm run dev
```

Open http://localhost:5173 (the API must be running on port 5000).

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Check that the API is running |
| POST | `/api/products` | Create a product |
| GET | `/api/products` | List products (newest first). Optional `?search=pen` |
| GET | `/api/products/low-stock` | Products with quantity below 5 |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |
| POST | `/api/products/:id/stock-in` | Add stock. Body: `{ "quantity": 10 }` |
| POST | `/api/products/:id/stock-out` | Remove stock. Body: `{ "quantity": 5 }` |

## Product Fields

| Field | Type | Rules |
|-------|------|-------|
| name | String | Required |
| sku | String | Required, unique, stored in uppercase |
| price | Number | Required, minimum 0 |
| quantity | Number | Default 0, minimum 0 |

## Responses

- Success: `{ "success": true, "data": ... }`
- Error: `{ "success": false, "message": "..." }`
- Status codes used: 200, 201, 400 (validation), 404 (not found), 409 (duplicate SKU)

## Tech Stack

Node.js, Express, MongoDB, Mongoose, dotenv, cors, React (Vite)

