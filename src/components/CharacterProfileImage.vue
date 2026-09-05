<script setup>
  const props = defineProps({
    avatarSrc: {
      type: String,
      default: '',
    },
  });
</script>

<template>
  <div class="img-container">
    <img
      v-if="props.avatarSrc"
      :src="props.avatarSrc"
      alt="Character avatar"
      class="avatar-img"
    />
  </div>
</template>

<style scoped lang="scss">
  .img-container {
    background-color: var(--muted);
    border: 2px solid var(--border);
    border-radius: var(--radius);
    width: clamp(5rem, 40%, 12rem);
    aspect-ratio: 1 / 1;
    margin: 1.5rem auto;
    overflow: hidden;
  }

  .avatar-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  @media only screen and (min-width: 600px) {
    .img-container {
      margin: 0;
    }
  }
</style>
