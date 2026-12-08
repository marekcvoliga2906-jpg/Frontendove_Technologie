import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useCounterStore = defineStore('counter', () => {
  const count = ref(0)
  
  function add() {
  count.value++
  }

   function subtract() {
    if (count.value > 0) {
      count.value--
    }
  }

  function doubleCount() {
    count.value = count.value * 2
  }
  
  const parnost = computed(() => count.value % 2 === 1 ? 'neparne' : 'parne')


  return { count,add,subtract,doubleCount,parnost}
})
