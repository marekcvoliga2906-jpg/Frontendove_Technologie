<script setup>
import { useCounterStore } from '@/stores/counter'

const counter = useCounterStore()
</script>

<template>
  <main>
    <h2>Počet: {{ counter.count }}</h2>
    <p>Párnosť: {{ counter.parnost }}</p>

    <button @click="counter.add()">+</button>
    <button @click="counter.subtract()">-</button>
    <button @click="counter.doubleCount()">*2</button>
    
  </main>
</template>
