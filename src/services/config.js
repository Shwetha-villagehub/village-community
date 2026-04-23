const trimTrailingSlash = (value = '') => value.replace(/\/+$/, '');

const configuredApiUrl = trimTrailingSlash(import.meta.env.VITE_API_URL || '');
const browserOrigin =
  typeof window !== 'undefined' ? trimTrailingSlash(window.location.origin) : '';

export const API_URL = configuredApiUrl || browserOrigin;
export const API_BASE_URL = `${API_URL}/api`;
