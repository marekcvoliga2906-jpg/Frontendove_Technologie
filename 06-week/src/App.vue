<script setup>
import { ref, watch } from 'vue'
import AComponent from './components/A.vue'

const value = ref(0)
const previousValue = ref(0)
const changeMessage = ref('')
const changeCount = ref(0)
const recentValues = ref([])

watch(value, (newValue) => {
  if (newValue === '') return

  const numericValue = Number(newValue)
  const boundedValue = Math.min(100, Math.max(0, numericValue))

  if (boundedValue !== numericValue) value.value = boundedValue
  if (boundedValue === previousValue.value) return

  changeMessage.value = `Hodnota sa zmenila z ${previousValue.value} na ${boundedValue}.`
  changeCount.value += 1
  recentValues.value = [...recentValues.value, boundedValue].slice(-5)
  previousValue.value = boundedValue
})
</script>

<template>
  <input v-model.number="value" type="number" min="0" max="100">
  <AComponent :value="value" />
  <p v-if="changeMessage">{{ changeMessage }}</p>
  <p>Počet zmien: {{ changeCount }}</p>
  <p>Posledných 5 hodnôt: {{ recentValues.join(', ') }}</p>
</template>
