<script setup>
import { useCounterStore } from '@/stores/counter'
import { useHistoryStore } from '@/stores/historyStore'

const counter = useCounterStore()
const historyStore = useHistoryStore()
</script>

<template>
  <main>
    <h2>Počítadlo: {{ counter.count }}</h2>
    <p>Párnosť: {{ counter.parnost }}</p>

    <button @click="counter.add(); historyStore.addRecord('ADD')">
      Zvýšiť
    </button>

    <button 
      @click="counter.subtract(); historyStore.addRecord('SUBTRACT')" 
    >
      Znížiť
    </button>

    <button @click="counter.doubleCount(); historyStore.addRecord('DOUBLE')">
      *2
    </button>

    <h3>História zmien</h3>
    <ul>
      <li v-for="(item, index) in historyStore.history" :key="index">
        {{ item }}
      </li>
    </ul>
  </main>
</template>
