<script setup>
import { computed } from 'vue'

defineOptions({ name: 'B' })

const props = defineProps({
  value: {
    type: String,
    required: true,
  },
})

const digitCount = computed(() => props.value.replace(/\D/g, '').length)
</script>

<template>
  <p>Komponent B: Číslic: {{ digitCount }}</p>
</template>
