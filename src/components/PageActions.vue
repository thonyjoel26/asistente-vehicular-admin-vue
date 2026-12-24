<template>
  <div class="d-flex justify-content-between align-items-center text-white px-3 py-3 rounded-top" style="background-color: #212631;">
    <h6 class="mb-0">{{ titleText }}</h6>
    
    <button v-if="showButton" class="btn btn-primary" @click="onClick">
      {{ buttonText }}
    </button>
  </div>
</template>

<script setup>
defineProps({
  titleText: {
    type: String,
    default: " "
  },
  showButton: {
    type: Boolean,
    default: true
  },
  buttonText: {
    type: String,
    default: 'Agregar'
  },
  onClick: {
    type: Function,
    default: null
  }
})
</script>