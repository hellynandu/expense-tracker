# Personal Expense Tracker

## Description
A comprehensive expense tracking web application to manage personal finances, track income and expenses, upload receipts, and generate financial reports.

## Features
✅ **Transaction Management**
- Add/Edit/Delete income and expenses
- Upload receipt images
- Multiple payment methods support
- Category-based organization

✅ **Financial Reports**
- Monthly income/expense summaries
- Category-wise spending breakdown
- Top expenses tracking
- Payment methods analysis

✅ **Visual Analytics**
- Progress bars for category spending
- Percentage calculations
- Color-coded transactions
- Balance tracking

## Technologies Used
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Template Engine:** EJS
- **File Upload:** Multer
- **Frontend:** HTML, CSS, JavaScript

## Installation & Setup

1. Clone or download the project

2. Install dependencies:
```bash
   npm install
```

3. Create MongoDB database (Atlas or Local)

4. Update connection string in `app.js`:
```javascript
   mongoose.connect('YOUR_MONGODB_CONNECTION_STRING');
```

5. Start the server:
```bash
   npm run dev
```

6. Open browser and go to:

7. Setup default categories:
## File Structure
expense-tracker/
├── models/
│   ├── Expense.js          # Expense data model
│   └── Category.js         # Category data model
├── views/
│   ├── home.ejs            # Dashboard page
│   ├── addExpense.ejs      # Add transaction form
│   ├── editExpense.ejs     # Edit transaction form
│   └── reports.ejs         # Reports & analytics
├── public/
│   └── css/
│       └── style.css       # All styles
├── uploads/
│   └── receipts/           # Uploaded receipt images
├── app.js                  # Main server file
└── package.json            # Project dependencies

## API Routes

### Transactions
- `GET /expenses` - View all transactions
- `GET /expenses/new?type=income` - Add income form
- `GET /expenses/new?type=expense` - Add expense form
- `POST /expenses/create` - Create transaction
- `GET /expenses/:id/edit` - Edit form
- `POST /expenses/:id/update` - Update transaction
- `POST /expenses/:id/delete` - Delete transaction
- `GET /expenses/filter/:type` - Filter by type

### Reports
- `GET /expenses/reports` - View reports
- `GET /expenses/reports?month=2024-01` - Monthly report

### Setup
- `GET /setup-categories` - Initialize default categories

## What I Learned

### Node.js & Express
- Advanced routing with parameters
- File upload handling with Multer
- Static file serving
- Form data processing

### MongoDB & Mongoose
- Schema relationships (references)
- Data aggregation pipelines
- Complex queries with filters
- Date range filtering

### Frontend
- Dynamic templates with EJS
- Conditional rendering
- Form handling with file uploads
- Responsive CSS design

### JavaScript
- Array methods (filter, reduce, map)
- Date manipulation
- Calculations and percentages
- ES6+ features

### New Concepts
- File storage and retrieval
- Image handling in web apps
- Financial calculations
- Data visualization with progress bars
- MongoDB aggregation for analytics

## Future Enhancements
- Budget goals and alerts
- Recurring transactions
- Data export (Excel/PDF)
- Charts and graphs
- Multi-user support
- Mobile responsive improvements

## Author
[Your Name]

## Screenshots
- Dashboard with transactions
- Add expense form with receipt upload
- Reports page with analytics
- Category breakdown visualization
