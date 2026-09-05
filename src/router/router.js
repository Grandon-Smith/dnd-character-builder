import { createWebHistory, createRouter } from 'vue-router';
import { useAuthStore } from '../store/authStore.js';
import Login from '../views/Login.vue';
import CreateAccount from '../views/CreateAccount.vue';
import ForgotPassword from '../views/ForgotPassword.vue';
import ChooseCharacter from '../views/ChooseCharacter.vue';
import CreateCharacter from '../views/CreateCharacter.vue';
import EditCharacter from '../views/EditCharacter.vue';
import CharacterSheet from '../views/CharacterSheet.vue';
import Home from '../views/Home.vue';

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: {
      requiresAuth: false,
    },
  },
  {
    path: '/create-account',
    name: 'Create Account',
    component: CreateAccount,
    meta: {
      requiresAuth: false,
    },
  },
  {
    path: '/forgot-password',
    name: 'Forgot Password',
    component: ForgotPassword,
    meta: {
      requiresAuth: false,
    },
  },
  {
    path: '/create-character',
    name: 'Create Character',
    component: CreateCharacter,
    meta: {
      requiresAuth: true,
    },
  },
  {
    path: '/character-sheet/:id',
    name: 'Character Sheet',
    component: CharacterSheet,
    meta: {
      requiresAuth: true,
    },
  },
  {
    path: '/edit-character/:id',
    name: 'Edit Character',
    component: EditCharacter,
    meta: {
      requiresAuth: true,
    },
  },
  {
    path: '/choose-character',
    name: 'Choose Character',
    component: ChooseCharacter,
    meta: {
      requiresAuth: true,
    },
  },
  {
    path: '/test',
    name: 'Test',
    component: () => import('../views/Test.vue'),
  },
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: {
      requiresAuth: false,
    },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// global route auth guard
router.beforeEach(async (to) => {
  const authStore = useAuthStore();

  // Resolve session status once so route decisions are based on known auth state.
  if (!authStore.authChecked) {
    await authStore.checkAuth();
  }

  // Redirect unauthenticated users away from protected routes.
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return '/login';
  }
});

export default router;
// get the store setup for vue and add a mock user. build app around that data.
