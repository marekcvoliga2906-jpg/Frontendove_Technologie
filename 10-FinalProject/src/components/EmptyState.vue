<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    actionLabel?: string;
  }>(),
  {
    title: 'Žiadne položky na zobrazenie',
    description: '',
    actionLabel: '',
  },
);

const emit = defineEmits<{
  action: [];
}>();
</script>

<template>
  <div class="empty-state">
    <h3>{{ title }}</h3>
    <p v-if="description">{{ description }}</p>
    <button
      v-if="actionLabel"
      type="button"
      class="empty-state__btn"
      @click="emit('action')"
    >
      {{ actionLabel }}
    </button>
  </div>
</template>

<style scoped>
.empty-state {
  padding: 2rem;
  text-align: center;
  border: 1px dashed #cbd5e1;
  border-radius: 12px;
}

.empty-state p {
  margin: 0.5rem 0 1rem;
  color: #64748b;
}

.empty-state__btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}
</style>