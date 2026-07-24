const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Middleware to parse form data and JSON body
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve static files from the 'public' directory (CSS, JS, images)
app.use(express.static(path.join(__dirname, 'public')));

// ==========================================
// 1. HTML PAGE ROUTES
// ==========================================

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Route for your addblog.html file
app.get(['/addblog', '/add-blog'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'addblog.html'));
});

// ==========================================
// 2. API ENDPOINTS (GET & POST)
// ==========================================

// GET API: Fetch all blogs
app.get('/api/blogs', (req, res) => {
  fs.readFile(path.join(__dirname, 'blogs.json'), 'utf8', (err, data) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to read blog data' });
    }
    res.json(JSON.parse(data || '[]'));
  });
});

// POST API: Add a new blog
app.post('/api/blogs', (req, res) => {
  const { title, author, category, content } = req.body;

  if (!title || !author || !content) {
    return res.status(400).json({ error: 'Please fill in all required fields.' });
  }

  const blogsPath = path.join(__dirname, 'blogs.json');

  fs.readFile(blogsPath, 'utf8', (err, data) => {
    let blogs = [];
    if (!err && data) {
      blogs = JSON.parse(data);
    }

    const newBlog = {
      id: Date.now(),
      title,
      author,
      category: category || 'General',
      content,
      date: new Date().toISOString().split('T')[0]
    };

    blogs.unshift(newBlog);

    fs.writeFile(blogsPath, JSON.stringify(blogs, null, 2), (err) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to save blog post.' });
      }
      res.status(201).json({ message: 'Blog created successfully!', blog: newBlog });
    });
  });
});

// ==========================================
// 3. START SERVER
// ==========================================

app.listen(PORT, () => {
  console.log(`Server running smoothly on http://localhost:${PORT}`);
});