const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const dotenv = require('dotenv');
const db = require('./database');
const { GoogleGenerativeAI } = require('@google/generative-ai');

dotenv.config();

const app = express();
const PORT = 3000;
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// Multer setup - image upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

// =====================
// ROUTES
// =====================

// Test route
app.get('/api/test', (req, res) => {
    res.json({ message: '✅ CivicFix Server Running!' });
});

// 1. Report new issue
app.post('/api/issues', upload.single('image'), (req, res) => {
    const { title, description, category, latitude, longitude, address, user_id } = req.body;
    const image_path = req.file ? req.file.filename : null;

    const sql = `INSERT INTO issues (title, description, category, image_path, latitude, longitude, address, user_id) 
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

    db.run(sql, [title, description, category, image_path, latitude, longitude, address, user_id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({
            success: true,
            issue_id: this.lastID,
            message: 'Issue reported successfully!'
        });
    });
});

// 2. Get all issues
app.get('/api/issues', (req, res) => {
    db.all(`SELECT * FROM issues ORDER BY created_at DESC`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// 3. Get single issue
app.get('/api/issues/:id', (req, res) => {
    db.get(`SELECT * FROM issues WHERE id = ?`, [req.params.id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(row);
    });
});

// 4. Vote on issue
app.post('/api/issues/:id/vote', (req, res) => {
    const { user_id } = req.body;
    const issue_id = req.params.id;

    db.get(`SELECT * FROM votes WHERE issue_id = ? AND user_id = ?`, [issue_id, user_id], (err, row) => {
        if (row) return res.status(400).json({ error: 'Already voted!' });

        db.run(`INSERT INTO votes (issue_id, user_id) VALUES (?, ?)`, [issue_id, user_id], (err) => {
            if (err) return res.status(500).json({ error: err.message });

            db.run(`UPDATE issues SET votes = votes + 1 WHERE id = ?`, [issue_id]);
            res.json({ success: true, message: 'Vote added!' });
        });
    });
});

// 5. Update issue status
app.put('/api/issues/:id/status', (req, res) => {
    const { status } = req.body;
    db.run(`UPDATE issues SET status = ? WHERE id = ?`, [status, req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, message: 'Status updated!' });
    });
});

// 6. Dashboard stats
app.get('/api/dashboard', (req, res) => {
    db.all(`SELECT 
    COUNT(*) as total,
    SUM(CASE WHEN status='pending' THEN 1 ELSE 0 END) as pending,
    SUM(CASE WHEN status='in_progress' THEN 1 ELSE 0 END) as in_progress,
    SUM(CASE WHEN status='resolved' THEN 1 ELSE 0 END) as resolved
    FROM issues`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows[0]);
    });
});

// 7. Gemini AI categorize route
app.post('/api/ai-categorize', async(req, res) => {
    try {
        const { image } = req.body;

        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const prompt = `You are a community issue detector. Analyze this image and identify the community problem.
    
    Respond in this exact JSON format only, no extra text:
    {
      "category": "one of: Pothole, Water Leakage, Streetlight, Garbage, Road Damage, Other",
      "description": "one line description of the issue in simple english",
      "severity": "one of: Low, Medium, High"
    }`;

        const result = await model.generateContent([
            prompt,
            {
                inlineData: {
                    mimeType: 'image/jpeg',
                    data: image
                }
            }
        ]);

        const text = result.response.text();
        const clean = text.replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(clean);

        res.json(parsed);
    } catch (err) {
        console.error('Gemini error:', err);
        res.status(500).json({ error: 'AI categorization failed' });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 CivicFix running on http://localhost:${PORT}`);
});