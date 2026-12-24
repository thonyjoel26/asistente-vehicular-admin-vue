<template>
  <div class="mb-4">
    <h2 class="fw-bold">{{ title }}</h2>
    <p class="text-muted">{{ subtitle }}</p>
  </div>
</template>

<script setup>
defineProps({
  title: String,
  subtitle: String
})
</script>