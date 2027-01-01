<script setup>
  import { useRouter } from 'vue-router';
  import { useAuthStore } from '../store/authStore.js';
  import { useCharacterStore } from '../store/characterStore.js';

  defineProps({ headerText: String });
  const router = useRouter();
  const auth = useAuthStore();
  const characters = useCharacterStore();

  async function logout() {
    await auth.logout();
    await router.push('/login');
  }
</script>

<template>
  <header>
    <nav>
      <router-link class="brand" to="/">
        <img src="/d20.svg" alt="" width="36" height="40" /> D&amp;D Character Builder
      </router-link>
      <router-link to="/choose-character">Characters</router-link>
      <router-link to="/create-character">New Character</router-link>
      <router-link v-if="$route.name === 'Edit Character'" :to="`/character-sheet/${$route.params.id}`">View Sheet</router-link>
      <router-link v-else-if="characters.selectedCharacterData?._id" :to="`/edit-character/${characters.selectedCharacterData._id}`">Edit Character</router-link>
      <button @click="logout">Log Out</button>
    </nav>
    <h1>{{ headerText }}</h1>
  </header>
</template>

<style scoped>
  nav, .brand { display: flex; align-items: center; justify-content: center; gap: .65rem; }
  nav {
    flex-wrap: wrap;
    gap: .25rem 1.5rem;
    padding: .8rem 4%;
    background: #271e1a;
    border-bottom: 4px solid var(--red);
    box-shadow: 0 2px var(--gold);
  }
  .brand { font: var(--display); margin-right: auto; }
  a, button { color: #fff3d6; text-decoration: none; padding-block: .35rem; }
  a:hover, button:hover, .router-link-active { color: #f0bf71; text-decoration: underline; }
  h1 { text-align: center; margin: 2rem auto 0; width: 94%; }
  h1::after { content: ''; display: block; margin: .6rem auto; width: min(24rem, 85%); height: 2px; background: linear-gradient(90deg, transparent, var(--gold), transparent); }
  @media (max-width: 58rem) {
    .brand { width: 100%; }
    nav { column-gap: 1rem; font-size: .93rem; }
  }
</style>
