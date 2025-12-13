const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs');  // Add this line
const Expense = require('./models/Expense');
const Category = require('./models/Category');
const app = express();
const PORT = 3000;

mongoose.connect('mongodb://localhost:27017/expense-tracker')
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch(err => console.log('❌ MongoDB connection error:', err));

// Ensure the uploads/receipts directory exists
const receiptsDir = 'uploads/receipts';
try {
    const stat = fs.statSync(receiptsDir);
    if (!stat.isDirectory()) {
        fs.unlinkSync(receiptsDir);
        fs.mkdirSync(receiptsDir, { recursive: true });
    }
} catch (err) {
    if (err.code === 'ENOENT') {
        fs.mkdirSync(receiptsDir, { recursive: true });
    } else {
        throw err;
    }
}

// Configure Multer for file uploads
const storage = multer.diskStorage({
    destination: function(req, file, cb) {
        cb(null, 'uploads/receipts/');
    },
    filename: function(req, file, cb) {
        const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1000) + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});

const fileFilter = (req, file, cb) => {
    // Accept only images
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed!'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB max
});

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));
app.set('view engine', 'ejs');

// Route to setup default categories (run this once)
app.get('/setup-categories', async (req, res) => {
    try {
        // Check if categories already exist
        const count = await Category.countDocuments();
        if (count > 0) {
            return res.send('Categories already exist!');
        }

        // Create default categories
        const defaultCategories = [
            // Income categories
            { name: 'Salary', type: 'income', icon: '💼' },
            { name: 'Freelance', type: 'income', icon: '💻' },
            { name: 'Investment', type: 'income', icon: '📈' },
            { name: 'Gift', type: 'income', icon: '🎁' },
            { name: 'Other Income', type: 'income', icon: '💰' },

            // Expense categories
            { name: 'Food & Dining', type: 'expense', icon: '🍕' },
            { name: 'Transportation', type: 'expense', icon: '🚗' },
            { name: 'Shopping', type: 'expense', icon: '🛍️' },
            { name: 'Entertainment', type: 'expense', icon: '🎬' },
            { name: 'Bills & Utilities', type: 'expense', icon: '💡' },
            { name: 'Health', type: 'expense', icon: '🏥' },
            { name: 'Education', type: 'expense', icon: '📚' },
            { name: 'Rent', type: 'expense', icon: '🏠' },
            { name: 'Other Expense', type: 'expense', icon: '💸' }
        ];

        await Category.insertMany(defaultCategories);
        res.send('✅ Default categories created successfully!');
    } catch (error) {
        res.status(500).send('Error: ' + error.message);
    }
});

// Test route
app.get('/', (req, res) => {
    res.send('<h1>Expense Tracker is Running! 💰</h1>');
});

// Home page - Show all expenses
app.get('/expenses', async (req, res) => {
    try {
        const expenses = await Expense.find()
            .populate('category')
            .sort({ date: -1 });

        // Calculate totals
        const totalIncome = expenses
            .filter(e => e.type === 'income')
            .reduce((sum, e) => sum + e.amount, 0);

        const totalExpense = expenses
            .filter(e => e.type === 'expense')
            .reduce((sum, e) => sum + e.amount, 0);

        const balance = totalIncome - totalExpense;

        res.render('home', {
            expenses,
            totalIncome,
            totalExpense,
            balance
        });
    } catch (error) {
        res.status(500).send('Error: ' + error.message);
    }
});

// Show add expense form
app.get('/expenses/new', async (req, res) => {
    try {
        const type = req.query.type || 'expense';
        const categories = await Category.find({ type: type });
        res.render('addExpense', { type, categories });
    } catch (error) {
        res.status(500).send('Error: ' + error.message);
    }
});

// Create new expense (with file upload)
app.post('/expenses/create', upload.single('receipt'), async (req, res) => {
    try {
        const { title, amount, type, category, date, paymentMethod, description } = req.body;

        const expenseData = {
            title,
            amount: parseFloat(amount),
            type,
            category,
            date: new Date(date),
            paymentMethod,
            description
        };

        // If file was uploaded, save the path
        if (req.file) {
            expenseData.receiptImage = 'uploads/receipts/' + req.file.filename;
        }

        await Expense.create(expenseData);
        res.redirect('/expenses');
    } catch (error) {
        res.status(500).send('Error: ' + error.message);
    }
});

// Show edit form
app.get('/expenses/:id/edit', async (req, res) => {
    try {
        const expense = await Expense.findById(req.params.id).populate('category');
        const categories = await Category.find({ type: expense.type });
        res.render('editExpense', { expense, categories });
    } catch (error) {
        res.status(500).send('Error: ' + error.message);
    }
});

// Update expense
app.post('/expenses/:id/update', upload.single('receipt'), async (req, res) => {
    try {
        const { title, amount, type, category, date, paymentMethod, description, removeReceipt } = req.body;

        const updateData = {
            title,
            amount: parseFloat(amount),
            type,
            category,
            date: new Date(date),
            paymentMethod,
            description
        };

        // Handle receipt image
        if (removeReceipt === 'on') {
            updateData.receiptImage = null;
        }

        if (req.file) {
            updateData.receiptImage = 'uploads/receipts/' + req.file.filename;
        }

        await Expense.findByIdAndUpdate(req.params.id, updateData);
        res.redirect('/expenses');
    } catch (error) {
        res.status(500).send('Error: ' + error.message);
    }
});

// Delete expense
app.post('/expenses/:id/delete', async (req, res) => {
    try {
        await Expense.findByIdAndDelete(req.params.id);
        res.redirect('/expenses');
    } catch (error) {
        res.status(500).send('Error: ' + error.message);
    }
});

// Redirect root to expenses
app.get('/', (req, res) => {
    res.redirect('/expenses');
});

// Reports page
app.get('/expenses/reports', async (req, res) => {
    try {
        const month = req.query.month;
        let startDate, endDate, selectedMonth;

        if (month) {
            // Filter by selected month
            const [year, monthNum] = month.split('-');
            startDate = new Date(year, monthNum - 1, 1);
            endDate = new Date(year, monthNum, 0, 23, 59, 59);
            selectedMonth = month;
        } else {
            // Current month
            const now = new Date();
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
            selectedMonth = now.toISOString().slice(0, 7);
        }

        // Get all transactions in date range
        const transactions = await Expense.find({
            date: { $gte: startDate, $lte: endDate }
        }).populate('category');

        // Calculate monthly income and expense
        const monthlyIncome = transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);

        const monthlyExpense = transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);

        const savings = monthlyIncome - monthlyExpense;

        // Expense by category
        const expenseByCategory = await Expense.aggregate([
            {
                $match: {
                    type: 'expense',
                    date: { $gte: startDate, $lte: endDate }
                }
            },
            {
                $group: {
                    _id: '$category',
                    total: { $sum: '$amount' }
                }
            },
            { $sort: { total: -1 } }
        ]);

        // Populate category details
        for (let item of expenseByCategory) {
            const category = await Category.findById(item._id);
            item.name = category.name;
            item.icon = category.icon;
        }

        // Payment methods breakdown
        const paymentMethods = await Expense.aggregate([
            {
                $match: {
                    date: { $gte: startDate, $lte: endDate }
                }
            },
            {
                $group: {
                    _id: '$paymentMethod',
                    count: { $sum: 1 },
                    total: { $sum: '$amount' }
                }
            },
            { $sort: { total: -1 } }
        ]);

        // Top 5 expenses
        const topExpenses = await Expense.find({
            type: 'expense',
            date: { $gte: startDate, $lte: endDate }
        })
        .populate('category')
        .sort({ amount: -1 })
        .limit(5);

        res.render('report', {
            monthlyIncome,
            monthlyExpense,
            savings,
            expenseByCategory,
            paymentMethods,
            topExpenses,
            selectedMonth
        });
    } catch (error) {
        res.status(500).send('Error: ' + error.message);
    }
});

// Filter by type
app.get('/expenses/filter/:type', async (req, res) => {
    try {
        const type = req.params.type;

        // Fetch all expenses for accurate overall totals
        const allExpenses = await Expense.find();

        // Fetch filtered expenses for display
        const expenses = await Expense.find({ type })
            .populate('category')
            .sort({ date: -1 });

        // Calculate overall totals from all expenses
        const totalIncome = allExpenses
            .filter(e => e.type === 'income')
            .reduce((sum, e) => sum + e.amount, 0);

        const totalExpense = allExpenses
            .filter(e => e.type === 'expense')
            .reduce((sum, e) => sum + e.amount, 0);

        const balance = totalIncome - totalExpense;

        res.render('home', {
            expenses,
            totalIncome,
            totalExpense,
            balance
        });
    } catch (error) {
        res.status(500).send('Error: ' + error.message);
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
