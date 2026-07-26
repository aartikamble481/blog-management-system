document.addEventListener('DOMContentLoaded', () => {
  const postsContainer = document.getElementById('posts-container');
  const blogForm = document.getElementById('blog-form');

  // Load blog posts if on the home page
  if (postsContainer) {
    fetchBlogs();
  }

  // Handle post creation if on the add blog page
  if (blogForm) {
    blogForm.addEventListener('submit', handleFormSubmit);
  }
});

// ==========================================
// 1. FETCH & DISPLAY BLOGS (ADD CODE HERE)
// ==========================================
async function fetchBlogs() {
  const postsContainer = document.getElementById('posts-container');
  try {
    const response = await fetch('/api/blogs');
    const blogs = await response.json();

    if (blogs.length === 0) {
      postsContainer.innerHTML = '<p class="no-posts">No blog posts found. Create one!</p>';
      return;
    }

    postsContainer.innerHTML = blogs.map(blog => `
      <article class="blog-card">
        <div class="card-header">
          <span class="category-badge">${blog.category || 'General'}</span>
          <span class="post-date">${blog.date || ''}</span>
        </div>
        <h3 class="card-title">${blog.title}</h3>
        <p class="card-excerpt">${blog.content}</p>
        <div class="card-footer">
          <span class="author-name">By ${blog.author}</span>
          <button class="btn-delete" onclick="deleteBlog(${blog.id})">Delete</button>
        </div>
      </article>
    `).join('');
  } catch (error) {
    console.error('Error fetching blogs:', error);
    postsContainer.innerHTML = '<p class="error">Failed to load posts. Please try again later.</p>';
  }
}

// ==========================================
// 2. SUBMIT NEW BLOG POST
// ==========================================
async function handleFormSubmit(event) {
  event.preventDefault();

  const newBlog = {
    title: document.getElementById('title').value,
    author: document.getElementById('author').value,
    category: document.getElementById('category').value,
    content: document.getElementById('content').value
  };

  try {
    const response = await fetch('/api/blogs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newBlog)
    });

    if (response.ok) {
      alert('Blog published successfully!');
      window.location.href = '/';
    } else {
      const data = await response.json();
      alert(data.error || 'Failed to publish post.');
    }
  } catch (error) {
    console.error('Error creating blog:', error);
    alert('Something went wrong!');
  }
}

// ==========================================
// 3. DELETE BLOG POST
// ==========================================
async function deleteBlog(id) {
  if (!confirm('Are you sure you want to delete this blog post?')) return;

  try {
    const response = await fetch(`/api/blogs/${id}`, {
      method: 'DELETE'
    });

    if (response.ok) {
      fetchBlogs(); // Reload the list automatically after deletion
    } else {
      alert('Failed to delete post.');
    }
  } catch (error) {
    console.error('Error deleting blog:', error);
    alert('Something went wrong!');
  }
}