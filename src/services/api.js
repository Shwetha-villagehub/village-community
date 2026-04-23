const API_BASE_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api`;

const extractErrorMessage = async (response) => {
  try {
    const error = await response.json();

    if (error?.message) {
      return error.message;
    }

    if (Array.isArray(error?.errors) && error.errors.length > 0) {
      return error.errors[0].msg;
    }
  } catch {
    return null;
  }

  return null;
};

const handleResponse = async (response) => {
  if (!response.ok) {
    const message = await extractErrorMessage(response);
    throw new Error(message || 'API request failed');
  }

  return response.json();
};

export const authAPI = {
  register: async (username, email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password }),
    });
    return handleResponse(response);
  },

  login: async (email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return handleResponse(response);
  },

  getProfile: async (token) => {
    const response = await fetch(`${API_BASE_URL}/users/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return handleResponse(response);
  },
};

export const productsAPI = {
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/products`);
    return handleResponse(response);
  },

  getByCategory: async (category) => {
    const response = await fetch(`${API_BASE_URL}/products?category=${category}`);
    return handleResponse(response);
  },

  create: async (productData, token) => {
    const response = await fetch(`${API_BASE_URL}/products`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: productData,
    });
    return handleResponse(response);
  },
};

export const jobsAPI = {
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/jobs`);
    return handleResponse(response);
  },

  apply: async (jobId, token) => {
    const response = await fetch(`${API_BASE_URL}/jobs/${jobId}/apply`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return handleResponse(response);
  },
};

export default API_BASE_URL;
