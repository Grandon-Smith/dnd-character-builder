<script setup>
  defineProps({ title: String });
</script>

<template>
  <main class="auth-layout">
    <section class="auth-layout__panel">
      <div class="auth-layout__crest"><img src="/d20.svg" width="58" height="65" alt="" /></div>
      <p class="auth-layout__brand">D&amp;D Character Builder</p>
      <h1>{{ title }}</h1>
      <slot />
    </section>
  </main>
</template>

<style scoped>
  .auth-layout {
    min-height: 100vh;
    min-height: 100svh;
    padding: 2rem 1rem;
    display: grid;
    place-items: center;
    background: url('../assets/valley.webp') center bottom / 100% 100% no-repeat;
  }
  .auth-layout__panel {
    width: min(100%, 29rem);
    min-width: 0;
    text-align: center;
    padding: 2rem clamp(1.5rem, 5vw, 3.25rem) 2.6rem;
    border: 1px solid #825428;
    outline: 1px solid var(--gold);
    outline-offset: -9px;
    background: linear-gradient(#fff9e99c, #fff8e589), var(--paper);
    box-shadow: 0 12px 38px #41220a40, 0 2px 4px #67370a33;
  }
  .auth-layout__crest { display: flex; align-items: center; gap: 1rem; }
  .auth-layout__crest::before, .auth-layout__crest::after {
    content: '';
    flex: 1;
    height: 7px;
    background: var(--gold);
    clip-path: polygon(0 50%, 93% 38%, 96% 0, 100% 50%, 96% 100%, 93% 62%);
  }
  .auth-layout__crest::after { transform: rotate(180deg); }
  .auth-layout__brand { font: var(--display); font-size: .84rem; letter-spacing: .14em; margin: .85rem 0 .5rem; }
  h1 { font-size: clamp(1.55rem, 6vw, 2.25rem); margin-bottom: 1.6rem; }
  @media (max-aspect-ratio: 1/1) {
    .auth-layout { background-size: auto 100%; }
  }
</style>
