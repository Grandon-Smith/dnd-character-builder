import { defineStore } from 'pinia';
import { authServices } from '../services/auth.js';
import { useCharacterStore } from './characterStore.js';

// Auth store owns session state, auth errors, and async auth lifecycle actions.
export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    authChecked: false,
    fetchingData: false,
    errorMsg: '',
  }),

  getters: {
    isAuthenticated: (state) => !!state.user,
    isFetching: (state) => state.fetchingData,
  },

  actions: {
    // UI-friendly setter to clear/set auth error banners from components/actions.
    setErrorMsg(message = '') {
      this.errorMsg = message;
    },

    // Startup/session refresh check; sets authChecked so guards know state is resolved.
    async checkAuth() {
      this.fetchingData = true;

      try {
        const user = await authServices.currentUser();

        this.user = user;
      } catch {
        this.user = null;
      } finally {
        this.fetchingData = false;
        this.authChecked = true;
      }
    },

    // Login updates the in-memory user profile on successful session creation.
    async login({ email, password }) {
      this.fetchingData = true;
      this.setErrorMsg('');

      try {
        const user = await authServices.login({ email, password });
        this.user = user;
        return user;
      } catch (error) {
        this.user = null;
        this.setErrorMsg(error.message || 'Login failed');
        throw error;
      } finally {
        this.fetchingData = false;
      }
    },

    // Register creates a user record; caller decides whether to auto-login afterward.
    async register({ username, email, password }) {
      this.fetchingData = true;
      this.setErrorMsg('');

      try {
        await authServices.register({ username, email, password });
      } catch (error) {
        this.setErrorMsg(error.message || 'Account creation failed');
        throw error;
      } finally {
        this.fetchingData = false;
      }
    },

    // Logout clears both auth state and character cache to prevent stale private data.
    async logout() {
      this.fetchingData = true;
      this.setErrorMsg('');

      try {
        await authServices.logout();
      } catch (error) {
        this.setErrorMsg(error.message || 'Logout failed');
      } finally {
        const characterStore = useCharacterStore();
        characterStore.characters = [];
        characterStore.selectedCharacter = null;
        characterStore.errorMsg = '';
        this.user = null;
        this.fetchingData = false;
      }
    },

    async verifyForgotPasswordIdentity({ email, username }) {
      this.fetchingData = true;
      this.setErrorMsg('');

      try {
        return await authServices.verifyForgotPasswordIdentity({ email, username });
      } catch (error) {
        this.setErrorMsg(error.message || 'Account verification failed');
        throw error;
      } finally {
        this.fetchingData = false;
      }
    },

    async resetForgotPassword({ email, username, newPassword }) {
      this.fetchingData = true;
      this.setErrorMsg('');

      try {
        return await authServices.resetForgotPassword({
          email,
          username,
          newPassword,
        });
      } catch (error) {
        this.setErrorMsg(error.message || 'Password reset failed');
        throw error;
      } finally {
        this.fetchingData = false;
      }
    },
  },
});
