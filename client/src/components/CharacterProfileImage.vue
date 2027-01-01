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

<style scoped>
  .img-container {
    width: clamp(4rem, 10vw, 6rem);
    flex: none;
    aspect-ratio: 1;
    overflow: hidden;
    background: #dfcba2 url('/d20.svg') center / 56% no-repeat;
    border: 3px double var(--gold);
    border-radius: 50%;
  }
  img { width: 100%; height: 100%; object-fit: cover; }
</style>
