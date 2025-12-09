# Backend - Retail Sales Management API

Node.js + Express backend for sales data management.

## Setup

1. Install dependencies: `npm install`
2. Configure `.env` with MongoDB connection string
3. Run server: `npm start`

## API Endpoints

- `GET /api/search?q=search_term&sort=date_newest&page=1&limit=10`
- `GET /api/filter?regions=X&genders=M&categories=Y&page=1`
- `GET /api/stats` - Get filter options and statistics
