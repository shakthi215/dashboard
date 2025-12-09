# Retail Sales Management System

A comprehensive full-stack sales management platform with advanced search, filtering, sorting, and pagination capabilities for handling large datasets.

## Tech Stack

- **Frontend**: React 18, Vite, Axios, CSS3
- **Backend**: Node.js, Express.js, MongoDB
- **Database**: MongoDB with text indexes for optimized search

## Features

### Search Implementation
- Full-text search on customer name and phone number
- Case-insensitive search
- Works in combination with filters and sorting
- Real-time results as user types

### Filter Implementation
- Multi-select filters: Region, Gender, Category, Tags, Payment Method
- Range filters: Age, Date
- Filters work independently and in combination
- Clear all filters button for convenience
- Filter options dynamically loaded from database

### Sorting Implementation
- Sort by Date (Newest First/Oldest First)
- Sort by Quantity (High to Low/Low to High)
- Sort by Customer Name (A-Z/Z-A)
- Sorting preserves active search, filters, and pagination state

### Pagination Implementation
- 10 items per page
- Previous/Next navigation
- Current page indicator
- Pagination controls disabled at boundaries
- All active filters, search, and sort retained across pages

## Setup Instructions

### Prerequisites
- Node.js 16+
- MongoDB (local or MongoDB Atlas account)
- npm/yarn

### Backend Setup

1. Navigate to backend directory:
   \`\`\`bash
   cd backend
   \`\`\`

2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

3. Create `.env` file with MongoDB connection string:
   \`\`\`
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/truestate_retail
   PORT=5000
   \`\`\`

4. Start the server:
   \`\`\`bash
   npm start
   \`\`\`

Server runs on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
   \`\`\`bash
   cd frontend
   \`\`\`

2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

3. Set environment variable (optional):
   \`\`\`
   VITE_API_URL=http://localhost:5000/api
   \`\`\`

4. Start development server:
   \`\`\`bash
   npm run dev
   \`\`\`

Frontend runs on `http://localhost:5173`

### Build for Production

Frontend:
\`\`\`bash
cd frontend
npm run build
npm run preview
\`\`\`

## Project Structure

\`\`\`
root/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── routes/
│   │   │   ├── search.js
│   │   │   ├── filter.js
│   │   │   └── stats.js
│   │   └── index.js
│   ├── package.json
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── SearchBar.jsx
│   │   │   ├── FilterPanel.jsx
│   │   │   ├── SortDropdown.jsx
│   │   │   ├── TransactionTable.jsx
│   │   │   └── Pagination.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── public/
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── docs/
│   └── architecture.md
└── README.md
\`\`\`

## API Endpoints

- `GET /api/search?q=term&sort=date_newest&page=1&limit=10` - Search transactions
- `GET /api/filter?regions=X&categories=Y&page=1` - Filter transactions with multiple criteria
- `GET /api/stats` - Get available filter options and statistics

## Database Schema

### Sales Collection
\`\`\`javascript
{
  _id: ObjectId,
  customer: {
    id: String,
    name: String,
    phone: String,
    gender: String,
    age: Number,
    region: String,
    type: String
  },
  product: {
    id: String,
    name: String,
    brand: String,
    category: String,
    tags: [String]
  },
  sales: {
    quantity: Number,
    price_per_unit: Number,
    discount_percentage: Number,
    total_amount: Number,
    final_amount: Number
  },
  date: Date,
  payment_method: String,
  order_status: String,
  delivery_type: String,
  store_id: String,
  store_location: String,
  salesperson_id: String,
  employee_name: String
}
\`\`\`

## Deployment Guide

### Deploy Backend to Railway/Render/Vercel

1. Push code to GitHub
2. Connect repository to deployment platform
3. Set environment variables
4. Deploy

### Deploy Frontend to Vercel/Netlify

1. Push code to GitHub
2. Connect repository to Vercel/Netlify
3. Set build command: `npm run build`
4. Set publish directory: `dist`
5. Deploy

## Performance Considerations

- Database indexes on frequently searched/filtered fields
- Pagination limits memory usage
- Efficient MongoDB queries with proper operators
- Client-side state management to minimize re-renders
- CSS optimizations for smooth UI

## Known Limitations

- Requires MongoDB connection
- Large dataset handling depends on database performance
- Real-time updates not implemented (polling needed)

## Future Enhancements

- WebSocket integration for real-time updates
- Advanced analytics dashboard
- Export to CSV/Excel
- User authentication and authorization
- Rate limiting and caching
