<template>
  <div v-if="toast.show" class="custom-toast" :class="toast.type">
    {{ toast.message }}
  </div>
</template>

<script setup>
import { useToastStore } from '@/stores/toast'
const toast = useToastStore()
</script>

<style scoped>
.custom-toast {
  position: fixed;
  top: 12%;
  left: 50%;
  color: #fff;
  padding: 16px 24px;
  border-radius: 6px;
  box-shadow: 0 4px 8px rgba(0,0,0,0.2);
  z-index: 9999;
  transition: opacity 0.3s ease-in-out;
}

.custom-toast.success {
  background-color: #198754;
}

.custom-toast.error {
  background-color: #dc3545;
}

.custom-toast.info {
  background-color: #0d6efd;
}
</style>
