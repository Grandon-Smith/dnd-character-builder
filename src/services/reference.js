import { buildApiPath } from './api-base.js';

const API_PATH = buildApiPath('reference');
const PROXY_BOOTSTRAP_PATH = '/api/reference/bootstrap';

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
    const configuredPath = `${API_PATH}/bootstrap`;
    let response = null;

    try {
      response = await fetch(configuredPath, {
        method: 'GET',
      });
    } catch {
      if (configuredPath !== PROXY_BOOTSTRAP_PATH) {
        response = await fetch(PROXY_BOOTSTRAP_PATH, {
          method: 'GET',
        });
      } else {
        throw new Error('Reference request failed');
      }
    }

    if (!response.ok && configuredPath !== PROXY_BOOTSTRAP_PATH) {
      const proxyResponse = await fetch(PROXY_BOOTSTRAP_PATH, {
        method: 'GET',
      });

      return parseResponse(proxyResponse);
    }

    return parseResponse(response);
  },
};
