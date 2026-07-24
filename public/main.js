document.addEventListener('DOMContentLoaded', () => {
  const postsContainer = document.getElementById('posts-container');
  const blogForm = document.getElementById('blog-form');

  // Load blogs on the home page
  if (postsContainer) {
    fetchBlogs();
  }

  // Handle new blog submission
  if (blogForm) {
    blogForm.addEventListener('submit', handleFormSubmit);
  }
});

// Fetch all blogs from backend API
async function fetchBlogs() {
  const postsContainer = document.getElementById('posts-container');
  
  try {
    const response = await fetch('/api/blogs');
    const blogs = await response.json();

    if (blogs.length === 0) {
      postsContainer.innerHTML = '<p class="no-posts">No blog posts found. Be the first to create one!</p>';
      return;
    }

    postsContainer.innerHTML = blogs.map(blog => `
      <article class="blog-card">
        <div class="card-image">
          <span class="category-tag">${blog.category || 'General'}</span>
        </div>
        <div class="card-content">
          <span class="post-date">${blog.date}</span>
          <h4>${blog.title}</h4>
          <p>${blog.content}</p>
          <div class="card-footer">
            <span class="author">By ${blog.author}</span>
          </div>
        </div>
      </article>
    `).join('');

  } catch (error) {
    console.error('Error fetching blogs:', error);
    postsContainer.innerHTML = '<p class="error-msg">Failed to load blogs. Please try again later.</p>';
  }
}

// Submit new blog via API
async function handleFormSubmit(e) {
  e.preventDefault();

  const title = document.getElementById('title').value;
  const author = document.getElementById('author').value;
  const category = document.getElementById('category').value;
  const content = document.getElementById('content').value;

  try {
    const response = await fetch('/api/blogs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ title, author, category, content })
    });

    if (response.ok) {
      alert('Blog Published Successfully! 🎉');
      window.location.href = '/';
    } else {
      const errData = await response.json();
      alert(`Error: ${errData.error || 'Failed to publish post.'}`);
    }
  } catch (error) {
    console.error('Error submitting blog:', error);
    alert('Something went wrong. Please check your connection.');
  }
}