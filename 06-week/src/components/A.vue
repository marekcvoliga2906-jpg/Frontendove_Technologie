<script setup>
import { computed } from 'vue'
import BComponent from './B.vue'

defineOptions({ name: 'A' })

const props = defineProps({
  value: {
    type: [Number, String],
    required: true,
  },
})

const stringValue = computed(() => String(props.value))
</script>

<template>
  <p>Komponent A: {{ value }}</p>
  <BComponent :value="stringValue" />
</template>
