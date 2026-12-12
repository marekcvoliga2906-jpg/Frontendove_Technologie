<script setup lang="ts">
import { defineProps } from 'vue'

defineProps({
  nights: {type: Number,required: true,},
  pricePerNight: {type: Number,required: true,},
  totalPrice: {type: Number,required: true,},
})
</script>

<template>
  <div v-if="nights > 0" class="price-summary">
    <p class="price-summary__row">
      <span>{{ pricePerNight }} € × {{ nights }} {{ nights === 1 ? 'noc' : nights >= 2 && nights <= 4 ? 'noci' : 'nocí' }}</span>
    </p>
    <p class="price-summary__total">
      Spolu: <strong>{{ totalPrice }} €</strong>
    </p>
  </div>
</template>

<style scoped>
.price-summary {
  padding: 0.75rem;
  border-radius: 8px;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  color: #0f172a;
}

.price-summary__row {
  margin: 0 0 0.25rem;
  font-size: 0.9rem;
  color: #475569;
}

.price-summary__total {
  margin: 0;
  font-size: 1.05rem;
}
</style>