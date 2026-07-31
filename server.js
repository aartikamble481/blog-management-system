const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware to parse incoming request data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the public folder
app.use(express.static(path.join(__dirname, 'public')));

// In-memory array pre-loaded with sample blog posts
let blogsArray = [
  {
    id: 1784900308879,
    title: "How AI is changing web development in 2026",
    author: "Aarti Kamble",
    category: "Web Dev",
    content: "AI tools are no longer optional for developers. They are speeding up full-stack development workflows and code generation.",
    date: "2026-07-24"
  },
  {
    id: 1784900308880,
    title: "Mastering CSS Grid and Modern Layouts",
    author: "Alex Rivera",
    category: "CSS Design",
    content: "Combining CSS Flexbox and CSS Grid gives you complete creative control over responsive UI components.",
    date: "2026-07-30"
  },
  {
    id: 1784900308881,
    title: "Building RESTful APIs with Express.js",
    author: "Aarti Kamble",
    category: "Technology",
    content: "Express.js simplifies route handling and request management in Node.js for scalable backend development.",
    date: "2026-07-31"
  }
];

// Page Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/addblog', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'addblog.html'));
});

// GET API: Fetch all blogs from the array
app.get('/api/blogs', (req, res) => {
  res.json(blogsArray);
});
  
// DELETE API: Remove a blog post by ID
app.delete('/api/blogs/:id', (req, res) => {
  const blogId = Number(req.params.id);

  // Find index of post with matching ID
  const index = blogsArray.findIndex(blog => Number(blog.id) === blogId);

  if (index === -1) {
    return res.status(404).json({ error: 'Blog post not found' });
  }

  // Remove the blog post from the array
  blogsArray.splice(index, 1);

  res.json({ message: 'Blog post deleted successfully!' });
});

// PUT API: Update an existing blog post by ID
app.put('/api/blogs/:id', (req, res) => {
  const blogId = Number(req.params.id);
  const { title, author, category, content } = req.body;

  const index = blogsArray.findIndex(blog => Number(blog.id) === blogId);

  if (index === -1) {
    return res.status(404).json({ error: 'Blog post not found' });
  }

  if (!title || !author || !content) {
    return res.status(400).json({ error: 'Please fill in all required fields.' });
  }

  // Update post fields
  blogsArray[index] = {
    ...blogsArray[index],
    title,
    author,
    category: category || 'General',
    content
  };

  res.json({ message: 'Blog updated successfully!', blog: blogsArray[index] });
});

// POST API: Add a new blog post to the array
app.post('/api/blogs', (req, res) => {
  const { title, author, category, content } = req.body;

  if (!title || !author || !content) {
    return res.status(400).json({ error: 'Please fill in all required fields.' });
  }

  const newBlog = {
    id: Date.now(),
    title,
    author,
    category: category || 'General',
    content,
    date: new Date().toISOString().split('T')[0]
  };

  // Add the new blog to the front of the array
  blogsArray.unshift(newBlog);

  res.status(201).json({ message: 'Blog created successfully!', blog: newBlog });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});