import { defineStore } from 'pinia';

// App store holds generic UI-level state not tied to authenticated entities.
export const useStore = defineStore('appStore', {
  state: () => ({
    appKey: 0,
  }),

  actions: {
    incrementAppKey() {
      ++this.appKey;
    },
  },
});
