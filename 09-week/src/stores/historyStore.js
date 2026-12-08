import { ref } from 'vue'
import { defineStore } from 'pinia'
import { useCounterStore } from './counter'

export const useHistoryStore = defineStore('history', () => {
  const history = ref([])
  const counter = useCounterStore()

  function addRecord(type) {
    let text = ''

    switch (type) {
      case 'ADD':
        text = 'Zvýšenie'
        break
      case 'SUBTRACT':
        text = 'Zníženie'
        break
      case 'DOUBLE':
        text = 'Zdvojnásobenie'
        break
      default:
        text = 'Neznáma operácia'
    }

    history.value.unshift(`${text} — nová hodnota: ${counter.count}`)
  }

  return { history, addRecord }
})
