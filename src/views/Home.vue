<script setup>
  import { Button } from '@/components/ui/button';
  import { PhDoorOpen, PhHouseLine } from '@phosphor-icons/vue';
</script>

<template>
  <div
    class="login-screen-container flex flex-col items-center justify-center min-h-screen p-4"
  >
    <div
      class="parchment-card w-full max-w-sm p-8 flex flex-col items-center gap-6 text-center"
    >
      <div>
        <h1 class="text-3xl sm:text-4xl font-black uppercase text-primary">
          Dungeons &amp; Dragons
        </h1>
        <p class="mt-1 text-muted-foreground">Character Builder</p>
        <div class="torn-divider" aria-hidden="true"></div>
      </div>
      <Button as-child size="lg" class="w-full text-lg">
        <RouterLink to="/login">
          <PhDoorOpen />
          Login
        </RouterLink>
      </Button>
      <Button as-child size="lg" variant="outline" class="w-full text-lg">
        <RouterLink to="/">
          <PhHouseLine />
          Home
        </RouterLink>
      </Button>
    </div>
  </div>
</template>
