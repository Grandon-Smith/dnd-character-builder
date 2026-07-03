const RAW_API_URL = import.meta.env.VITE_API_URL_DEV || 'http://localhost:3000';
const API_PATH = RAW_API_URL.endsWith('/api/reference')
  ? RAW_API_URL
  : `${RAW_API_URL}/api/reference`;

async function parseResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data?.message || 'Reference request failed');
  }

  return data;
}

export const referenceServices = {
  getBootstrap: async () => {
    // GET requests have no body; Content-Type is omitted to avoid unnecessary preflight.
    const response = await fetch(`${API_PATH}/bootstrap`, {
      method: 'GET',
    });

    return parseResponse(response);
  },
};
