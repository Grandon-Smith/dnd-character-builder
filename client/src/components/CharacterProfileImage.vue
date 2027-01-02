<script setup>
  const props = defineProps({
    avatarSrc: {
      type: String,
      default: '',
    },
  });
</script>

<template>
  <div class="character-portrait">
    <img
      v-if="props.avatarSrc"
      :src="props.avatarSrc"
      alt="Character avatar"
      class="character-portrait__image"
    />
  </div>
</template>

<style scoped>
  .character-portrait {
    width: clamp(4rem, 10vw, 6rem);
    flex: none;
    aspect-ratio: 1;
    overflow: hidden;
    background: #dfcba2 url('/adventurer.svg') center / cover no-repeat;
    border: 3px double var(--gold);
    border-radius: .5rem;
  }
  .character-portrait__image { width: 100%; height: 100%; object-fit: cover; }
</style>
