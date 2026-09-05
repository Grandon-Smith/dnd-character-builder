<script setup>
  import { computed, ref } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { useAuthStore } from '../store/authStore.js';
  import { useCharacterStore } from '../store/characterStore.js';

  const props = defineProps({
    headerText: String,
  });
  const router = useRouter();
  const route = useRoute();
  const authStore = useAuthStore();
  const characterStore = useCharacterStore();

  const floatingNavOptions = computed(() => {
    const selectedId = route.params.id || characterStore.selectedCharacterData?._id || '';

    const options = [
      {
        text: 'Choose Character',
        path: '/choose-character',
      },
      {
        text: 'Add Character',
        path: '/create-character',
      },
    ];

    if (selectedId) {
      options.push({
        text: 'Edit Current Character',
        path: `/edit-character/${selectedId}`,
      });
    }

    options.push({
      text: 'Log Out',
      path: '/',
    });

    return options;
  });

  const showFloatNav = ref(false);

  function toggleFloatingNav() {
    showFloatNav.value = !showFloatNav.value;
  }

  // Handles both standard navigation and logout side effects in one place.
  async function handleNavClick(link) {
    if (link.text === 'Log Out') {
      await authStore.logout();
      await router.push('/login');
      showFloatNav.value = false;
      return;
    }

    await router.push(link.path);
    showFloatNav.value = false;
  }
</script>

<template>
  <nav
    class="flex items-center p-2 relative sticky top-0 z-20 text-primary-foreground shadow-md nav-leather"
  >
    <div class="float-nav-container relative">
      <button
        aria-label="navigation menu"
        class="nav-btn text-primary-foreground"
        @click="toggleFloatingNav"
      >
        <div class="nav-btn-line"></div>
        <div class="nav-btn-line"></div>
        <div class="nav-btn-line"></div>
      </button>

      <ul
        class="floating-nav absolute top-full left-0 z-10 bg-popover text-popover-foreground border border-border rounded-md shadow-md overflow-hidden"
        v-if="showFloatNav"
      >
        <li v-for="link in floatingNavOptions" :key="link.path">
          <router-link
            :to="link.path"
            class="block whitespace-nowrap border-b border-border p-2 px-4 hover:bg-accent hover:text-accent-foreground"
            @click.prevent="handleNavClick(link)"
            >{{ link.text }}</router-link
          >
        </li>
      </ul>
    </div>
    <h1 class="nav-title text-xl sm:text-2xl font-black uppercase w-full text-center">
      {{ headerText }}
    </h1>
  </nav>
</template>

<style scoped>
  .nav-leather {
    background: linear-gradient(180deg, #8a2424, #6b1818);
    border-bottom: 2px solid var(--ring);
  }

  .nav-title::after {
    background-color: var(--ring);
    content: '';
    display: block;
    width: 40%;
    height: 2px;
    margin: 0.2rem auto 0;
  }

  .nav-btn {
    aspect-ratio: 1/1;
    background: transparent;
    display: flex;
    align-items: center;
    flex-direction: column;
    justify-content: space-between;
    padding: 0.5rem 0.25rem;
    height: 2rem;
  }

  .nav-btn-line {
    height: 2px;
    width: 100%;
    background-color: currentColor;
  }
</style>
