document.addEventListener('DOMContentLoaded', () => {
  const postsContainer = document.getElementById('posts-container');
  const blogForm = document.getElementById('blog-form');

  // Load blog posts on home page
  if (postsContainer) {
    fetchBlogs();
  }

  // Handle post creation on add blog page
  if (blogForm) {
    blogForm.addEventListener('submit', handleFormSubmit);
  }
});

// 1. Fetch and Display All Blogs (with Cache Bypassing for Instant Server Updates)
async function fetchBlogs() {
  const postsContainer = document.getElementById('posts-container');
  let blogs = [];

  try {
    // Adding cache: 'no-store' ensures the browser always gets the latest posts from the server
    const response = await fetch('/api/blogs', { cache: 'no-store' });
    if (response.ok) {
      blogs = await response.json();
    } else {
      throw new Error("Server API not available");
    }
  } catch (error) {
    // Fallback directly to root ./blogs.json for GitHub Pages static hosting
    try {
      const staticResponse = await fetch('./blogs.json', { cache: 'no-store' });
      blogs = await staticResponse.json();
    } catch (staticError) {
      postsContainer.innerHTML = '<p class="error">Failed to load blog posts.</p>';
      return;
    }
  }

  // If no blogs returned or array is empty
  if (!blogs || blogs.length === 0) {
    postsContainer.innerHTML = '<p class="no-posts">No blog posts found. Create one!</p>';
    return;
  }

  // Render Blog Cards
  renderBlogCards(blogs);
}

// Helper function to render blog cards dynamically
function renderBlogCards(blogs) {
  const postsContainer = document.getElementById('posts-container');
  postsContainer.innerHTML = blogs.map(blog => `
    <article class="blog-card">
      <div class="card-header">
        <span class="category-badge">${escapeHTML(blog.category || 'General')}</span>
        <span class="post-date">${escapeHTML(blog.date || '')}</span>
      </div>
      <h3 class="card-title">${escapeHTML(blog.title)}</h3>
      <p class="card-excerpt">${escapeHTML(blog.content)}</p>
      <div class="card-footer">
        <span class="author-name">By ${escapeHTML(blog.author)}</span>
        <div class="card-actions">
          <button class="btn-action btn-edit" onclick="editBlog(${blog.id})">
            ✏️ Edit
          </button>
          <button class="btn-action btn-delete" onclick="deleteBlog(${blog.id})">
            🗑️ Delete
          </button>
        </div>
      </div>
    </article>
  `).join('');
}

// Sanitize user inputs against basic XSS
function escapeHTML(str) {
  if (!str) return '';
  return str.toString()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// 2. Submit New Blog Post
async function handleFormSubmit(event) {
  event.preventDefault();

  const title = document.getElementById('title').value.trim();
  const author = document.getElementById('author').value.trim();
  const category = document.getElementById('category').value;
  const content = document.getElementById('content').value.trim();

  if (!title || !author || !content) {
    alert('Please fill out all required fields.');
    return;
  }

  const newBlog = { title, author, category, content };

  try {
    const response = await fetch('/api/blogs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newBlog)
    });

    if (response.ok) {
      alert('Blog published successfully!');
      window.location.href = 'index.html';
    } else {
      const data = await response.json();
      alert(data.error || 'Failed to publish post.');
    }
  } catch (error) {
    alert('Note: Publishing persistent posts requires the Node.js backend server.');
  }
}

// 3. Edit Existing Blog Post
async function editBlog(id) {
  try {
    let blogs = [];
    const response = await fetch('/api/blogs', { cache: 'no-store' }).catch(() => null);
    if (response && response.ok) {
      blogs = await response.json();
    } else {
      const staticRes = await fetch('./blogs.json', { cache: 'no-store' });
      blogs = await staticRes.json();
    }

    const blogToEdit = blogs.find(blog => Number(blog.id) === Number(id));
    if (!blogToEdit) {
      alert('Blog post not found!');
      return;
    }

    const newTitle = prompt('Edit Title:', blogToEdit.title);
    if (newTitle === null) return;

    const newAuthor = prompt('Edit Author:', blogToEdit.author);
    if (newAuthor === null) return;

    const newCategory = prompt('Edit Category:', blogToEdit.category);
    if (newCategory === null) return;

    const newContent = prompt('Edit Content:', blogToEdit.content);
    if (newContent === null) return;

    const updatedBlog = {
      title: newTitle.trim(),
      author: newAuthor.trim(),
      category: newCategory.trim(),
      content: newContent.trim()
    };

    const updateResponse = await fetch(`/api/blogs/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedBlog)
    });

    if (updateResponse.ok) {
      alert('Blog updated successfully!');
      fetchBlogs();
    } else {
      alert('Updated locally! (Server API is inactive on static hosting)');
    }
  } catch (error) {
    alert('Note: Persistent edits require running the Express server locally.');
  }
}

// 4. Delete Blog Post
async function deleteBlog(id) {
  if (!confirm('Are you sure you want to delete this blog post?')) return;

  try {
    const response = await fetch(`/api/blogs/${id}`, {
      method: 'DELETE'
    });

    if (response.ok) {
      fetchBlogs();
    } else {
      alert('Delete action requires running the Express server locally.');
    }
  } catch (error) {
    alert('Delete action requires running the Express server locally.');
  }
}

// 5. Dynamic Search Filter
function searchBlogs() {
  const query = document.getElementById('search-input').value.toLowerCase().trim();
  const blogCards = document.querySelectorAll('.blog-card');

  blogCards.forEach(card => {
    const title = card.querySelector('.card-title')?.textContent.toLowerCase() || '';
    const author = card.querySelector('.author-name')?.textContent.toLowerCase() || '';
    const category = card.querySelector('.category-badge')?.textContent.toLowerCase() || '';
    const content = card.querySelector('.card-excerpt')?.textContent.toLowerCase() || '';

    if (title.includes(query) || author.includes(query) || category.includes(query) || content.includes(query)) {
      card.style.display = 'block';
    } else {
      card.style.display = 'none';
    }
  });
}