let projects = [];

async function fetchProjects() {
  const response = await fetch(`${window.portfolioConfig.apiBaseUrl}/Projects`);
  if (!response.ok) {
    throw new Error(`Failed to fetch projects: ${response.status}`);
  }

  return response.json();
}

function sortProjects(projectList, sortBy) {
  const sorted = [...projectList];

  if (sortBy === 'year-desc') {
    return sorted.sort((a, b) => b.year - a.year);
  }

  if (sortBy === 'year-asc') {
    return sorted.sort((a, b) => a.year - b.year);
  }

  if (sortBy === 'name-asc') {
    return sorted.sort((a, b) => a.name.localeCompare(b.name));
  }

  if (sortBy === 'name-desc') {
    return sorted.sort((a, b) => b.name.localeCompare(a.name));
  }

  if (sortBy === 'random') {
    for (let i = sorted.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [sorted[i], sorted[j]] = [sorted[j], sorted[i]];
    }
  }

  return sorted;
}

function safeProjectLink(value) {
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value, window.location.href);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

function createProjectCard(project) {
  const card = document.createElement('article');
  card.className = 'project-card';

  const imagePath = String(project.img || '').trim();
  if (imagePath) {
    const imageContainer = document.createElement('div');
    imageContainer.className = 'project-image';

    const image = document.createElement('img');
    image.src = imagePath.startsWith('img/') ? imagePath : `img/${imagePath}`;
    image.loading = 'lazy';
    image.alt = `Preview van ${project.name}`;
    imageContainer.append(image);
    card.append(imageContainer);
  }

  const info = document.createElement('div');
  info.className = 'project-info';

  const title = document.createElement('h4');
  title.textContent = project.name || '';
  info.append(title);

  if (project.description) {
    const description = document.createElement('p');
    description.textContent = project.description;
    info.append(description);
  }

  const href = safeProjectLink(project.link);
  if (href) {
    const link = document.createElement('a');
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'project-link';
    link.textContent = 'Check it out';
    info.append(link);
  }

  card.append(info);
  return card;
}

function createProjectGrid(projectList) {
  const grid = document.createElement('div');
  grid.className = 'projects-grid';
  projectList.forEach((project) => grid.append(createProjectCard(project)));
  return grid;
}

function renderProjects(projectList, sortMethod) {
  const wrapper = document.getElementById('years-wrapper');
  if (!wrapper) {
    return;
  }

  wrapper.replaceChildren();
  if (projectList.length === 0) {
    wrapper.textContent = 'No projects yet.';
    return;
  }

  if (sortMethod === 'year-desc' || sortMethod === 'year-asc') {
    const years = [...new Set(projectList.map((project) => project.year))];
    years.forEach((year) => {
      const block = document.createElement('div');
      block.className = 'year-block';

      const heading = document.createElement('h3');
      heading.className = 'year-title';
      heading.textContent = `Year ${year}`;

      block.append(heading);
      block.append(createProjectGrid(projectList.filter((project) => project.year === year)));
      wrapper.append(block);
    });
    return;
  }

  if (sortMethod === 'name-asc' || sortMethod === 'name-desc') {
    const letters = [...new Set(
      projectList.map((project) => String(project.name || '').charAt(0).toUpperCase())
    )];

    letters.forEach((letter) => {
      const block = document.createElement('div');
      block.className = 'letter-block';

      const heading = document.createElement('h3');
      heading.className = 'letter-title';
      heading.textContent = letter;

      block.append(heading);
      block.append(createProjectGrid(
        projectList.filter(
          (project) => String(project.name || '').charAt(0).toUpperCase() === letter
        )
      ));
      wrapper.append(block);
    });
    return;
  }

  wrapper.append(createProjectGrid(projectList));
}

const sortSelect = document.getElementById('project-sort-select');
const randomButton = document.getElementById('randomize-btn');

function sortAndRender(sortMethod) {
  renderProjects(sortProjects(projects, sortMethod), sortMethod);
}

function toggleRandomButton(selectedValue) {
  if (!randomButton) {
    return;
  }

  randomButton.classList.toggle('hidden', selectedValue !== 'random');
}

function refreshProjects() {
  return fetchProjects()
    .then((items) => {
      projects = items;
      sortAndRender(sortSelect ? sortSelect.value : 'year-asc');
    })
    .catch((error) => {
      console.error('Error while loading projects:', error);
    });
}

if (sortSelect) {
  sortSelect.addEventListener('change', () => {
    toggleRandomButton(sortSelect.value);
    sortAndRender(sortSelect.value);
  });
}

if (randomButton) {
  randomButton.addEventListener('click', () => sortAndRender('random'));
}

window.addEventListener('portfolio:content-changed', refreshProjects);
refreshProjects();
