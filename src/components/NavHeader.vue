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
  <nav class="flex bg-[#ffffff54] items-center p-2 relative">
    <div class="float-nav-container relative">
      <button aria-label="navigation menu" class="nav-btn" @click="toggleFloatingNav">
        <div class="nav-btn-line"></div>
        <div class="nav-btn-line"></div>
        <div class="nav-btn-line"></div>
      </button>

      <ul
        class="floating-nav absolute top-full left-0 z-10 bg-[#e7e7e7] border border-[var(--clr-grey-1)]"
        v-if="showFloatNav"
      >
        <li v-for="link in floatingNavOptions" :key="link.path">
          <router-link
            :to="link.path"
            class="block whitespace-nowrap border-b border-[var(--clr-grey-1)] p-1 px-4 hover:bg-[#fce4f1]"
            @click.prevent="handleNavClick(link)"
            >{{ link.text }}</router-link
          >
        </li>
      </ul>
    </div>
    <h1 class="text-2xl font-black uppercase w-full text-center">
      {{ headerText }}
    </h1>
  </nav>
</template>

<style scoped>
  nav h1::before {
    background-color: var(--clr-red-1);
    border-radius: 100% 100% 100% 100%;
    content: '';
    width: 90%;
    height: 0.35rem;
    position: absolute;
    bottom: -0.25rem;
    right: 5%;
    display: block;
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
    background-color: var(--clr-black-1);
  }

  .floating-nav li a:hover,
  .floating-nav li a:focus {
    background-color: #fce4f1;
  }
</style>
