const authApiUrl = `${window.portfolioConfig.apiBaseUrl}/Auth`;
const accountButton = document.getElementById('account-button');
const dialogHost = document.getElementById('account-dialog-host');
const accountLoadFeedback = document.getElementById('account-load-feedback');

async function getCurrentAccount() {
  const response = await fetch(`${authApiUrl}/me`, {
    credentials: 'include'
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Could not check the current account (${response.status}).`);
  }

  return response.json();
}

async function getResponseMessage(response) {
  try {
    const problem = await response.json();
    return problem.title || problem.detail || `Request failed (${response.status}).`;
  } catch {
    return `Request failed (${response.status}).`;
  }
}

function initializeAccountDialog() {
  const accountDialog = document.getElementById('account-dialog');
  const accountCloseButton = document.getElementById('account-close-button');
  const loginView = document.getElementById('account-login-view');
  const loginForm = document.getElementById('account-login-form');
  const loginFeedback = document.getElementById('account-login-feedback');
  const loginSubmitButton = document.getElementById('account-login-submit');
  const workspaceView = document.getElementById('account-workspace-view');
  const workspaceTitle = document.getElementById('account-workspace-title');
  const workspaceMessage = document.getElementById('account-workspace-message');
  const contentAdmin = document.getElementById('content-admin');
  const logoutButton = document.getElementById('account-logout-button');

  function showLogin(message = '', isError = false) {
    loginView.hidden = false;
    workspaceView.hidden = true;
    loginFeedback.textContent = message;
    loginFeedback.classList.toggle('is-error', isError);
  }

  function showWorkspace(account) {
    const roles = Array.isArray(account.roles) ? account.roles : [];
    const canManageContent = roles.includes('Admin') || roles.includes('Editor');

    loginView.hidden = true;
    workspaceView.hidden = false;
    contentAdmin.hidden = !canManageContent;
    workspaceTitle.textContent = canManageContent ? 'Content manager' : 'Account';
    workspaceMessage.textContent = canManageContent
      ? `Signed in as ${account.email}.`
      : 'This account does not have content access.';

    if (canManageContent) {
      window.dispatchEvent(new Event('portfolio:manager-enabled'));
    }
  }

  async function refreshAccountView() {
    showLogin('Checking sign-in…');

    try {
      const account = await getCurrentAccount();
      if (account) {
        showWorkspace(account);
      } else {
        showLogin();
      }
    } catch (error) {
      console.error('Unable to check the portfolio account:', error);
      showLogin('Could not connect to the portfolio API. Make sure the backend is running.', true);
    }
  }

  accountButton.addEventListener('click', async () => {
    accountDialog.showModal();
    accountButton.setAttribute('aria-expanded', 'true');
    await refreshAccountView();
  });

  accountCloseButton.addEventListener('click', () => {
    accountDialog.close();
  });

  accountDialog.addEventListener('close', () => {
    accountButton.setAttribute('aria-expanded', 'false');
  });

  accountDialog.addEventListener('click', (event) => {
    if (event.target === accountDialog) {
      accountDialog.close();
    }
  });

  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    loginSubmitButton.disabled = true;
    showLogin('Signing in…');

    const formData = new FormData(loginForm);
    const credentials = {
      email: formData.get('email'),
      password: formData.get('password')
    };

    try {
      const response = await fetch(`${authApiUrl}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(credentials)
      });

      if (!response.ok) {
        showLogin(await getResponseMessage(response), true);
        return;
      }

      const account = await getCurrentAccount();
      if (!account) {
        throw new Error('Login succeeded, but the account session could not be loaded.');
      }

      showWorkspace(account);
    } catch (error) {
      console.error('Portfolio login failed:', error);
      showLogin(error.message || 'Could not connect to the portfolio API.', true);
    } finally {
      loginSubmitButton.disabled = false;
    }
  });

  logoutButton.addEventListener('click', async () => {
    logoutButton.disabled = true;

    try {
      const response = await fetch(`${authApiUrl}/logout`, {
        method: 'POST',
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error(await getResponseMessage(response));
      }

      loginForm.reset();
      showLogin('You are now logged out.');
    } catch (error) {
      console.error('Portfolio logout failed:', error);
      workspaceMessage.textContent = error.message || 'Could not log out.';
    } finally {
      logoutButton.disabled = false;
    }
  });
}

async function loadAccountDialog() {
  try {
    const response = await fetch('html/account-dialog.html');
    if (!response.ok) {
      throw new Error(`Could not load the account dialog (${response.status}).`);
    }

    dialogHost.innerHTML = await response.text();
    initializeAccountDialog();
    window.dispatchEvent(new Event('portfolio:dialog-loaded'));
    accountButton.disabled = false;
  } catch (error) {
    console.error('Unable to load the account dialog:', error);
    accountLoadFeedback.textContent = 'The account window could not be loaded.';
    accountLoadFeedback.classList.add('is-error');
  }
}

loadAccountDialog();
