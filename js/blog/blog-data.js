let blogs = [];

async function fetchBlogs() {
  const response = await fetch(`${window.portfolioConfig.apiBaseUrl}/Blogposts`);
  if (!response.ok) {
    throw new Error(`Failed to fetch blogposts: ${response.status}`);
  }

  const data = await response.json();
  return data.map((blog) => {
    const date = String(blog.date || '').slice(0, 10);
    return {
      title: blog.title,
      description: blog.description,
      date,
      isFuture: date && new Date(date) > new Date()
    };
  });
}

function sortBlogs(blogList, sortBy) {
  const sorted = [...blogList];

  if (sortBy === 'date-asc') {
    return sorted.sort((a, b) => new Date(a.date) - new Date(b.date));
  }

  return sorted.sort((a, b) => new Date(b.date) - new Date(a.date));
}

function renderBlogs(blogList) {
  const blogTimeline = document.getElementById('blog-timeline');
  if (!blogTimeline) {
    return;
  }

  blogTimeline.replaceChildren();
  blogList.forEach((blog) => {
    const article = document.createElement('article');
    article.className = `blog-card${blog.isFuture ? ' future-post' : ''}`;

    const date = document.createElement('span');
    date.className = 'blog-date';
    date.textContent = blog.date;

    const title = document.createElement('h3');
    title.textContent = blog.title || '';

    const description = document.createElement('p');
    description.textContent = blog.description || '';

    article.append(date, title, description);
    blogTimeline.append(article);
  });
}

function updateBlogs(sortMethod) {
  renderBlogs(sortBlogs(blogs, sortMethod));
}

const blogSortSelect = document.getElementById('blog-sort-select');

async function refreshBlogs() {
  try {
    blogs = await fetchBlogs();
    updateBlogs(blogSortSelect ? blogSortSelect.value : 'date-desc');
  } catch (error) {
    console.error('Error while loading blogs:', error);
  }
}

if (blogSortSelect) {
  blogSortSelect.addEventListener('change', () => updateBlogs(blogSortSelect.value));
}

window.addEventListener('portfolio:content-changed', refreshBlogs);
refreshBlogs();
