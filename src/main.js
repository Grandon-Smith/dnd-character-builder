import { createApp } from "vue";
import { createPinia } from "pinia";
import "./style.css";
import router from "./router/router.js";
import App from "./App.vue";
import { useAuthStore } from "./store/authStore.js";
import { useReferenceStore } from "./store/referenceStore.js";

const APP_NAME = import.meta.env.VITE_APP_NAME || "DnD Character Builder";

async function initialize() {
  document.title = APP_NAME;
  const app = createApp(App);
  const pinia = createPinia();

  app.use(pinia);

  const authStore = useAuthStore();
  const referenceStore = useReferenceStore();
  try {
    await referenceStore.loadReferenceData();
  } catch (error) {
    console.warn("Failed to preload reference data", error);
  }
  await authStore.checkAuth();

  app.use(router);
  app.mount("#app");
}

initialize();

