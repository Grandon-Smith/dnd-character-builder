const RAW_API_URL = import.meta.env.VITE_API_URL_DEV || 'http://localhost:3000';
// Supports either a base host URL or a pre-scoped /api/auth URL.
const API_URL = RAW_API_URL.endsWith('/api/auth')
  ? RAW_API_URL
  : `${RAW_API_URL}/api/auth`;

// Converts HTTP failures into thrown errors so stores can handle one error path.
async function parseResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = data?.message || 'Request failed';
    throw new Error(message);
  }

  return data;
}

export const authServices = {
  // Session login: successful response includes the sanitized user object.
  login: async ({ email, password }) => {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    });

    const data = await parseResponse(response);
    return data.user;
  },

  // Registration creates the account; login is handled separately by authStore.
  register: async ({ username, email, password }) => {
    const response = await fetch(`${API_URL}/new-user`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({ username, email, password }),
    });

    const data = await parseResponse(response);
    return data.data;
  },

  // Current user is intentionally tolerant: null means unauthenticated/offline.
  currentUser: async () => {
    try {
      const response = await fetch(`${API_URL}/current-user`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) {
        return null;
      }

      const data = await response.json();

      console.log('checking auth', data);
      if (!data.authenticated) {
        return null;
      }

      return data.user;
    } catch {
      return null;
    }
  },

  // Logout depends on session cookie, so credentials must always be included.
  logout: async () => {
    const response = await fetch(`${API_URL}/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Logout request failed');
    }
  },

  verifyForgotPasswordIdentity: async ({ email, username }) => {
    const response = await fetch(`${API_URL}/forgot-password/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({ email, username }),
    });

    const data = await parseResponse(response);
    return data.user;
  },

  resetForgotPassword: async ({ email, username, newPassword }) => {
    const response = await fetch(`${API_URL}/forgot-password/reset`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({ email, username, newPassword }),
    });

    return parseResponse(response);
  },
};
