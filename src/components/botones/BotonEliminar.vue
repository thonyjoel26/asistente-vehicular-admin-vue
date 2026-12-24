<template>
  <button
    class="btn btn-danger d-flex align-items-center gap-2"
    type="button"
    @click="$emit('click')"
    :disabled="disabled"
  >
    <!-- Spinner cuando disabled=true -->
    <span
      v-if="disabled"
      class="spinner-border spinner-border-sm"
      role="status"
      aria-hidden="true"
    ></span>

    {{ texto }}
  </button>
</template>

<script setup>
defineProps({
  texto: {
    type: String,
    default: 'Eliminar'
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

defineEmits(['click'])
</script>