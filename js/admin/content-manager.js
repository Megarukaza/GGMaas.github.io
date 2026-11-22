const contentEndpoints = {
  blogposts: `${window.portfolioConfig.apiBaseUrl}/Blogposts`,
  projects: `${window.portfolioConfig.apiBaseUrl}/Projects`
};

const contentDefinitions = {
  blogposts: {
    formId: 'blogpost-form',
    formTitleId: 'blogpost-form-title',
    listId: 'blogpost-list',
    statusId: 'blogpost-status',
    fields: {
      title: 'blogpost-title',
      description: 'blogpost-description'
    },
    createTitle: 'Add blogpost',
    editTitle: 'Edit blogpost',
    savedMessage: 'Blogpost saved.'
  },
  projects: {
    formId: 'project-form',
    formTitleId: 'project-form-title',
    listId: 'project-list',
    statusId: 'project-status',
    fields: {
      name: 'project-name',
      description: 'project-description',
      img: 'project-image',
      link: 'project-link',
      year: 'project-year'
    },
    createTitle: 'Add project',
    editTitle: 'Edit project',
    savedMessage: 'Project saved.'
  }
};

async function getContentError(response) {
  try {
    const problem = await response.json();
    return problem.title || problem.detail || `Request failed (${response.status}).`;
  } catch {
    return `Request failed (${response.status}).`;
  }
}

async function requestContent(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    credentials: 'include'
  });

  if (!response.ok) {
    throw new Error(await getContentError(response));
  }

  return response;
}

function setContentStatus(type, message, isError = false) {
  const status = document.getElementById(contentDefinitions[type].statusId);
  status.textContent = message;
  status.classList.toggle('is-error', isError);
}

function getContentPayload(type, form) {
  const formData = new FormData(form);

  if (type === 'blogposts') {
    return {
      title: formData.get('title').trim(),
      description: formData.get('description').trim()
    };
  }

  return {
    name: formData.get('name').trim(),
    description: formData.get('description').trim(),
    img: formData.get('img').trim(),
    link: formData.get('link').trim(),
    year: Number(formData.get('year'))
  };
}

function resetContentForm(type) {
  const definition = contentDefinitions[type];
  const form = document.getElementById(definition.formId);
  const cancelButton = form.querySelector(`[data-cancel-edit="${type}"]`);

  form.reset();
  delete form.dataset.itemId;
  document.getElementById(definition.formTitleId).textContent = definition.createTitle;
  cancelButton.hidden = true;
}

function editContentItem(type, item) {
  const definition = contentDefinitions[type];
  const form = document.getElementById(definition.formId);

  Object.entries(definition.fields).forEach(([field, elementId]) => {
    const value = item[field];
    document.getElementById(elementId).value = value == null ? '' : value;
  });

  form.dataset.itemId = item.id;
  document.getElementById(definition.formTitleId).textContent = definition.editTitle;
  form.querySelector(`[data-cancel-edit="${type}"]`).hidden = false;
  form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function createContentListItem(type, item) {
  const listItem = document.createElement('li');
  listItem.className = 'content-list-item';

  const title = document.createElement('strong');
  title.textContent = type === 'blogposts' ? item.title : item.name;
  listItem.append(title);

  const actions = document.createElement('div');
  actions.className = 'content-item-actions';

  const editButton = document.createElement('button');
  editButton.type = 'button';
  editButton.className = 'account-secondary-btn';
  editButton.textContent = 'Edit';
  editButton.setAttribute('aria-label', `Edit ${title.textContent}`);
  editButton.addEventListener('click', () => editContentItem(type, item));

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.className = 'content-delete-btn';
  deleteButton.textContent = 'Delete';
  deleteButton.setAttribute('aria-label', `Delete ${title.textContent}`);
  deleteButton.addEventListener('click', async () => {
    if (!window.confirm(`Delete "${title.textContent}"?`)) {
      return;
    }

    deleteButton.disabled = true;
    try {
      await requestContent(`${contentEndpoints[type]}/${encodeURIComponent(item.id)}`, {
        method: 'DELETE'
      });
      const form = document.getElementById(contentDefinitions[type].formId);
      if (form.dataset.itemId === String(item.id)) {
        resetContentForm(type);
      }

      window.dispatchEvent(new Event('portfolio:content-changed'));
      const refreshed = await loadContentItems(type);
      const label = type === 'blogposts' ? 'Blogpost' : 'Project';
      setContentStatus(
        type,
        refreshed ? `${label} deleted.` : `${label} deleted. The list could not be refreshed.`,
        !refreshed
      );
    } catch (error) {
      console.error(`Unable to delete ${type}:`, error);
      setContentStatus(type, error.message || `Could not delete ${type}.`, true);
      deleteButton.disabled = false;
    }
  });

  actions.append(editButton, deleteButton);
  listItem.append(actions);
  return listItem;
}

async function loadContentItems(type) {
  const definition = contentDefinitions[type];
  const list = document.getElementById(definition.listId);
  list.replaceChildren();
  setContentStatus(type, 'Loading…');

  try {
    const response = await requestContent(contentEndpoints[type]);
    const items = await response.json();

    if (!Array.isArray(items)) {
      throw new Error(`The ${type} response was not a list.`);
    }

    if (items.length === 0) {
      list.textContent = `No ${type} yet.`;
      setContentStatus(type, '');
      return true;
    }

    list.append(...items.map((item) => createContentListItem(type, item)));
    setContentStatus(type, '');
    return true;
  } catch (error) {
    console.error(`Unable to load ${type}:`, error);
    setContentStatus(type, error.message || `Could not load ${type}.`, true);
    return false;
  }
}

function initializeContentForms() {
  Object.keys(contentDefinitions).forEach((type) => {
    const definition = contentDefinitions[type];
    const form = document.getElementById(definition.formId);
    const cancelButton = form.querySelector(`[data-cancel-edit="${type}"]`);

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const submitButton = form.querySelector('[type="submit"]');
      const itemId = form.dataset.itemId;
      const url = itemId
        ? `${contentEndpoints[type]}/${encodeURIComponent(itemId)}`
        : contentEndpoints[type];

      submitButton.disabled = true;
      setContentStatus(type, itemId ? 'Saving changes…' : 'Creating…');

      try {
        await requestContent(url, {
          method: itemId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(getContentPayload(type, form))
        });

        resetContentForm(type);
        window.dispatchEvent(new Event('portfolio:content-changed'));
        const refreshed = await loadContentItems(type);
        setContentStatus(
          type,
          refreshed ? definition.savedMessage : `${definition.savedMessage} The list could not be refreshed.`,
          !refreshed
        );
      } catch (error) {
        console.error(`Unable to save ${type}:`, error);
        setContentStatus(type, error.message || `Could not save ${type}.`, true);
      } finally {
        submitButton.disabled = false;
      }
    });

    cancelButton.addEventListener('click', () => {
      resetContentForm(type);
      setContentStatus(type, '');
    });
  });

  document.querySelectorAll('[data-content-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const selectedType = tab.dataset.contentTab;
      document.querySelectorAll('[data-content-tab]').forEach((otherTab) => {
        const selected = otherTab === tab;
        otherTab.classList.toggle('is-active', selected);
        otherTab.setAttribute('aria-selected', String(selected));
      });

      Object.keys(contentDefinitions).forEach((type) => {
        document.getElementById(`${type}-panel`).hidden = type !== selectedType;
      });

      void loadContentItems(selectedType);
    });
  });
}

window.addEventListener('portfolio:dialog-loaded', initializeContentForms, { once: true });

window.addEventListener('portfolio:manager-enabled', () => {
  void loadContentItems('blogposts');
});
