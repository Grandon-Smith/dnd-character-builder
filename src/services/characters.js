const RAW_API_URL = import.meta.env.VITE_API_URL_DEV || 'http://localhost:3000';
// Supports either a base host URL or a pre-scoped /api/character URL.
const API_PATH = RAW_API_URL.endsWith('/api/character')
  ? RAW_API_URL
  : `${RAW_API_URL}/api/character`;
export const ASSET_BASE_URL = RAW_API_URL.replace(/\/api(?:\/(auth|character))?$/, '');

// Character API errors bubble up to Pinia actions for centralized UI handling.
async function parseResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data?.message || 'Character request failed');
  }

  return data;
}

export const characterServices = {
  // Creates one character document for the authenticated user session.
  createNewCharacterForUser: async (options) => {
    const response = await fetch(`${API_PATH}/create`, options);
    return parseResponse(response);
  },

  // Returns either legacy array response or wrapped { data, pagination } shape.
  getAllCharactersForUser: async (options) => {
    const response = await fetch(`${API_PATH}/get-all`, options);
    return parseResponse(response);
  },

  uploadCharacterAvatar: async (characterId, avatarDataUrl) => {
    const response = await fetch(`${API_PATH}/${characterId}/avatar`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ avatarDataUrl }),
    });

    return parseResponse(response);
  },

  updateCharacterAbilityScores: async (characterId, abilityScores) => {
    const response = await fetch(`${API_PATH}/${characterId}/ability-scores`, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ abilityScores }),
    });

    return parseResponse(response);
  },

  updateCharacter: async (characterId, characterPayload) => {
    const response = await fetch(`${API_PATH}/${characterId}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(characterPayload),
    });

    return parseResponse(response);
  },

  deleteCharacter: async (characterId) => {
    const response = await fetch(`${API_PATH}/${characterId}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    return parseResponse(response);
  },

  updateCharacterHitPoints: async (characterId, hitPoints) => {
    const response = await fetch(`${API_PATH}/${characterId}/hit-points`, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ hitPoints }),
    });

    return parseResponse(response);
  },
};
