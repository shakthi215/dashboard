# Retail Sales Management System - Architecture Document

## Overview

A full-stack retail sales management application with advanced filtering, searching, sorting, and pagination capabilities. Built with React, Node.js/Express, and MongoDB.

## Backend Architecture

### Technology Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB
- **Key Libraries**: Cors, Dotenv

### Project Structure
\`\`\`
backend/
├── src/
│   ├── index.js           # Server entry point, DB connection
│   └── routes/
│       ├── search.js      # Full-text search endpoint
│       ├── filter.js      # Multi-filter endpoint
│       └── stats.js       # Filter options and statistics
├── package.json
└── README.md
\`\`\`

### API Endpoints

1. **GET /api/search**
   - Parameters: `q` (search term), `sort`, `page`, `limit`
   - Returns: Searched sales records with pagination

2. **GET /api/filter**
   - Parameters: Multiple filter fields, `sort`, `page`, `limit`
   - Returns: Filtered sales records with pagination

3. **GET /api/stats**
   - Returns: Available options for all filters

### Database Indexes
- Text index on `customer.name` and `customer.phone` for full-text search
- Index on `date` for sorting by date
- Indexes on filter fields for performance: region, gender, category, payment_method

### Query Building Strategy
- Dynamic MongoDB query construction based on active filters
- Support for text search, range filters, and multi-select filters
- Efficient pagination with skip and limit

## Frontend Architecture

### Technology Stack
- **Framework**: React 18
- **Build Tool**: Vite
- **HTTP Client**: Axios
- **Styling**: CSS3

### Project Structure
\`\`\`
frontend/
├── src/
│   ├── components/
│   │   ├── SearchBar.jsx       # Search input
│   │   ├── FilterPanel.jsx     # Multi-select filters
│   │   ├── SortDropdown.jsx    # Sorting options
│   │   ├── TransactionTable.jsx # Data display
│   │   └── Pagination.jsx      # Page navigation
│   ├── App.jsx                 # Main app component
│   ├── App.css                 # Global styles
│   └── main.jsx                # Entry point
├── index.html
├── vite.config.js
└── package.json
\`\`\`

### Component Architecture

**App.jsx** - Main container managing:
- State for search, filters, sort, pagination
- Data fetching logic
- Filter change handlers

**SearchBar** - Simple input for text search
**FilterPanel** - Multi-select checkboxes and range inputs for all filters
**SortDropdown** - Dropdown for sorting options
**TransactionTable** - Data table with formatted columns
**Pagination** - Navigation controls

### Data Flow

1. User interacts with SearchBar, FilterPanel, SortDropdown
2. Changes trigger state updates in App.jsx
3. useEffect watches for state changes
4. Fetch request sent to backend with all parameters
5. Backend processes filters, applies sorting, returns paginated data
6. Frontend renders TransactionTable with new data
7. Pagination component updates based on total count

### Filter State Management
\`\`\`javascript
{
  regions: [],              // Multi-select
  genders: [],             // Multi-select
  ageMin: 0,
  ageMax: 120,             // Range
  categories: [],          // Multi-select
  tags: [],                // Multi-select
  paymentMethods: [],      // Multi-select
  dateFrom: '',
  dateTo: ''               // Date range
}
\`\`\`

## Data Flow Diagram

\`\`\`
Frontend Input (Search/Filters)
    ↓
App.jsx State Update
    ↓
useEffect Triggers API Call
    ↓
Backend Receives Query Parameters
    ↓
MongoDB Query Building
    ↓
Apply Filters → Apply Search → Apply Sort
    ↓
Pagination (skip, limit)
    ↓
Return Results
    ↓
Frontend Renders TransactionTable
    ↓
User Sees Results
\`\`\`

## Key Features Implementation

### 1. Search
- Full-text search on customer name and phone
- Case-insensitive
- Works alongside filters and sorting
- Implementation: MongoDB text indexes

### 2. Filtering
- Multi-select for: Region, Gender, Category, Tags, Payment Method
- Range inputs for: Age, Date
- Filters work independently and in combination
- Implementation: MongoDB `$in` and range operators

### 3. Sorting
- By Date (Newest/Oldest)
- By Quantity (High/Low)
- By Customer Name (A-Z, Z-A)
- Preserves active filters and search
- Implementation: MongoDB sort documents

### 4. Pagination
- 10 items per page
- Previous/Next navigation
- Retains all active filters, search, and sort
- Implementation: Skip and limit in MongoDB

## Edge Case Handling

- **No Results**: Display "No results found" message
- **Conflicting Filters**: Backend applies all criteria, returns empty if no match
- **Invalid Ranges**: Backend validates numeric inputs
- **Large Combinations**: MongoDB indexes ensure performance
- **Missing Fields**: Handle null/undefined values in rendering

## Performance Optimizations

1. **Database Indexes**: Indexes on frequently searched/filtered fields
2. **Pagination**: Load only 10 items per page
3. **Query Optimization**: Only select needed fields
4. **Lazy Loading**: Components render data as received

## Deployment

- **Frontend**: Deploy to Vercel/Netlify
- **Backend**: Deploy to Heroku/Vercel Functions/Railway
- **Database**: MongoDB Atlas (free tier available)
- **Environment Variables**: Configure API endpoints and MongoDB URI

## Error Handling

- Frontend: Try-catch blocks for API calls with user-friendly messages
- Backend: Try-catch blocks with appropriate HTTP status codes
- Database: Connection error handling and retry logic
