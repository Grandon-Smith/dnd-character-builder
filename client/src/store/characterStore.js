import { defineStore } from 'pinia';
import { characterServices } from '../services/characters';

// Character store is the source of truth for list/selection/loading state.
export const useCharacterStore = defineStore('characterStore', {
  state: () => ({
    characters: [],
    selectedCharacter: null,
    fetchingData: false,
    errorMsg: '',
  }),

  getters: {
    isFetching(state) {
      return state.fetchingData;
    },
    selectedCharacterData(state) {
      return state.selectedCharacter;
    },
  },

  actions: {
    // Keeps view-level error messaging consistent across character operations.
    setErrorMsg(message = '') {
      this.errorMsg = message;
    },

    // Creates and locally caches the new character for immediate UI updates.
    async createNewCharacter(options) {
      this.fetchingData = true;
      this.setErrorMsg('');

      try {
        const character = await characterServices.createNewCharacterForUser(options);
        this.saveNewCharacterLocally(character);

        return character;
      } catch (err) {
        this.setErrorMsg(err.message || 'Failed to create character');
        throw err;
      } finally {
        this.fetchingData = false;
      }
    },

    // Fetches authenticated user characters and normalizes response shape.
    async getAllCharacters() {
      this.fetchingData = true;
      this.setErrorMsg('');

      try {
        const options = {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        };

        const result = await characterServices.getAllCharactersForUser(options);
        this.characters = Array.isArray(result) ? result : (result?.data ?? []);
        return this.characters;
      } catch (err) {
        this.characters = [];
        this.setErrorMsg(err.message || 'Failed to fetch characters');
        throw err;
      } finally {
        this.fetchingData = false;
      }
    },

    // Selects from local cache; no API request here.
    setSelectedCharacter(id) {
      if (id && typeof id === 'string') {
        this.selectedCharacter = this.characters.find((c) => c._id === id) || null;
      }
    },

    // Guarantees a selected character by id, loading list first if needed.
    async ensureCharacterById(id) {
      if (!id || typeof id !== 'string') {
        this.selectedCharacter = null;
        return null;
      }

      if (!this.characters.length) {
        await this.getAllCharacters();
      }

      this.setSelectedCharacter(id);
      return this.selectedCharacter;
    },

    // Prevents duplicate inserts when create and list refresh happen close together.
    saveNewCharacterLocally(characterData) {
      if (!characterData?._id) {
        return;
      }

      const exists = this.characters.some((c) => c._id === characterData._id);

      if (!exists) {
        this.characters.unshift(characterData);
      }
    },

    async uploadAvatar(characterId, avatarDataUrl) {
      this.fetchingData = true;
      this.setErrorMsg('');

      try {
        const result = await characterServices.uploadCharacterAvatar(
          characterId,
          avatarDataUrl,
        );
        const updatedCharacter = result.character;

        this.characters = this.characters.map((character) =>
          character._id === updatedCharacter._id ? updatedCharacter : character,
        );

        if (this.selectedCharacter?._id === updatedCharacter._id) {
          this.selectedCharacter = updatedCharacter;
        }

        return updatedCharacter;
      } catch (error) {
        this.setErrorMsg(error.message || 'Failed to upload avatar');
        throw error;
      } finally {
        this.fetchingData = false;
      }
    },

    async updateAbilityScores(characterId, abilityScores) {
      this.fetchingData = true;
      this.setErrorMsg('');

      try {
        const result = await characterServices.updateCharacterAbilityScores(
          characterId,
          abilityScores,
        );
        const updatedCharacter = result.character;

        this.characters = this.characters.map((character) =>
          character._id === updatedCharacter._id ? updatedCharacter : character,
        );

        if (this.selectedCharacter?._id === updatedCharacter._id) {
          this.selectedCharacter = updatedCharacter;
        }

        return updatedCharacter;
      } catch (error) {
        this.setErrorMsg(error.message || 'Failed to update ability scores');
        throw error;
      } finally {
        this.fetchingData = false;
      }
    },

    async updateCharacter(characterId, characterPayload) {
      this.fetchingData = true;
      this.setErrorMsg('');

      try {
        const result = await characterServices.updateCharacter(
          characterId,
          characterPayload,
        );
        const updatedCharacter = result.character;

        this.characters = this.characters.map((character) =>
          character._id === updatedCharacter._id ? updatedCharacter : character,
        );

        if (this.selectedCharacter?._id === updatedCharacter._id) {
          this.selectedCharacter = updatedCharacter;
        }

        return updatedCharacter;
      } catch (error) {
        this.setErrorMsg(error.message || 'Failed to update character');
        throw error;
      } finally {
        this.fetchingData = false;
      }
    },

    async deleteCharacter(characterId) {
      this.fetchingData = true;
      this.setErrorMsg('');

      try {
        await characterServices.deleteCharacter(characterId);
        this.characters = this.characters.filter(
          (character) => character._id !== characterId,
        );

        if (this.selectedCharacter?._id === characterId) {
          this.selectedCharacter = null;
        }
      } catch (error) {
        this.setErrorMsg(error.message || 'Failed to delete character');
        throw error;
      } finally {
        this.fetchingData = false;
      }
    },

    async updateHitPoints(characterId, hitPoints) {
      this.fetchingData = true;
      this.setErrorMsg('');

      try {
        const result = await characterServices.updateCharacterHitPoints(
          characterId,
          hitPoints,
        );
        const updatedCharacter = result.character;

        this.characters = this.characters.map((character) =>
          character._id === updatedCharacter._id ? updatedCharacter : character,
        );

        if (this.selectedCharacter?._id === updatedCharacter._id) {
          this.selectedCharacter = updatedCharacter;
        }

        return updatedCharacter;
      } catch (error) {
        this.setErrorMsg(error.message || 'Failed to update hit points');
        throw error;
      } finally {
        this.fetchingData = false;
      }
    },

    async updateInventory(characterId, inventory) {
      this.fetchingData = true;
      this.setErrorMsg('');

      try {
        const result = await characterServices.updateCharacterInventory(
          characterId,
          inventory,
        );
        const updatedCharacter = result.character;

        this.characters = this.characters.map((character) =>
          character._id === updatedCharacter._id ? updatedCharacter : character,
        );

        if (this.selectedCharacter?._id === updatedCharacter._id) {
          this.selectedCharacter = updatedCharacter;
        }

        return updatedCharacter;
      } catch (error) {
        this.setErrorMsg(error.message || 'Failed to update inventory');
        throw error;
      } finally {
        this.fetchingData = false;
      }
    },

    async updateEquipped(characterId, equipped) {
      this.fetchingData = true;
      this.setErrorMsg('');

      try {
        const result = await characterServices.updateCharacterEquipped(
          characterId,
          equipped,
        );
        const updatedCharacter = result.character;

        this.characters = this.characters.map((character) =>
          character._id === updatedCharacter._id ? updatedCharacter : character,
        );

        if (this.selectedCharacter?._id === updatedCharacter._id) {
          this.selectedCharacter = updatedCharacter;
        }

        return updatedCharacter;
      } catch (error) {
        this.setErrorMsg(error.message || 'Failed to update equipped items');
        throw error;
      } finally {
        this.fetchingData = false;
      }
    },
  },
});
