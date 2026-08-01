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

// 1. Fetch and Display All Blogs
async function fetchBlogs() {
  const postsContainer = document.getElementById('posts-container');
  try {
    const response = await fetch('/api/blogs');
    const blogs = await response.json();

    if (blogs.length === 0) {
      postsContainer.innerHTML = '<p class="no-posts">No blog posts found. Create one!</p>';
      return;
    }

    // UPDATED BUTTONS WITH EMOJIS AND NEW CLASSES HERE:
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
  } catch (error) {
    console.error('Error fetching blogs:', error);
    postsContainer.innerHTML = '<p class="error">Failed to load posts. Please try again later.</p>';
  }
}

// 2. Submit New Blog Post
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
      // UPDATED FOR GITHUB PAGES / STATIC HOSTING:
      window.location.href = 'index.html';
    } else {
      const data = await response.json();
      alert(data.error || 'Failed to publish post.');
    }
  } catch (error) {
    console.error('Error creating blog:', error);
    alert('Something went wrong!');
  }
}

// 3. Edit Existing Blog Post
async function editBlog(id) {
  try {
    const response = await fetch('/api/blogs');
    const blogs = await response.json();
    const blogToEdit = blogs.find(blog => Number(blog.id) === Number(id));

    if (!blogToEdit) {
      alert('Blog post not found!');
      return;
    }

    const newTitle = prompt('Edit Title:', blogToEdit.title);
    if (newTitle === null) return; // User cancelled

    const newAuthor = prompt('Edit Author:', blogToEdit.author);
    if (newAuthor === null) return;

    const newCategory = prompt('Edit Category:', blogToEdit.category);
    if (newCategory === null) return;

    const newContent = prompt('Edit Content:', blogToEdit.content);
    if (newContent === null) return;

    const updatedBlog = {
      title: newTitle,
      author: newAuthor,
      category: newCategory,
      content: newContent
    };

    const updateResponse = await fetch(`/api/blogs/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedBlog)
    });

    if (updateResponse.ok) {
      alert('Blog updated successfully!');
      fetchBlogs(); // Refresh feed
    } else {
      alert('Failed to update blog.');
    }
  } catch (error) {
    console.error('Error updating blog:', error);
    alert('Something went wrong while editing!');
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
      alert('Failed to delete post.');
    }
  } catch (error) {
    console.error('Error deleting blog:', error);
    alert('Something went wrong!');
  }
}

// 5. Function to dynamically filter blog cards as you type
function searchBlogs() {
  const query = document.getElementById('search-input').value.toLowerCase();
  const blogCards = document.querySelectorAll('.blog-card');

  blogCards.forEach(card => {
    const title = card.querySelector('h3, .card-title, h2')?.textContent.toLowerCase() || '';
    const author = card.querySelector('.author-name, .author, .card-author')?.textContent.toLowerCase() || '';
    const category = card.querySelector('.category-badge, .category, .card-category')?.textContent.toLowerCase() || '';
    const content = card.querySelector('.card-excerpt, p')?.textContent.toLowerCase() || '';

    // Check if search query matches title, author, category, or body
    if (title.includes(query) || author.includes(query) || category.includes(query) || content.includes(query)) {
      card.style.display = 'block';
    } else {
      card.style.display = 'none';
    }
  });
}