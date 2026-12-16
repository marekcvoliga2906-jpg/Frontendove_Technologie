<script setup lang="ts">
import { onMounted } from 'vue';
import { useApartmentStore } from '@/stores/useApartmentStore';
import SearchFilterBar from '@/components/SearchFilterBar.vue';
import ApartmentCard from '@/components/ApartmentCard.vue';
import EmptyState from '@/components/EmptyState.vue';

const apartmentStore = useApartmentStore();

onMounted((): void => {
  void apartmentStore.fetchApartments();
});
</script>

<template>
  <section class="apartments-view">
    <header class="apartments-view__header">
      <div>
        <h1>Apartmány</h1>
        <p class="apartments-view__subtitle">
          Vyfiltruj si apartmán podľa lokality, počtu hostí, ceny alebo vybavenia.
        </p>
      </div>
      <p v-if="!apartmentStore.loading" class="apartments-view__count">
        Nájdené: <strong>{{ apartmentStore.filteredApartments.length }}</strong>
      </p>
    </header>

    <SearchFilterBar />

    <p v-if="apartmentStore.loading" class="status-text">
      Načítavam apartmány...
    </p>

    <EmptyState
      v-else-if="apartmentStore.error && apartmentStore.apartments.length === 0"
      title="Nepodarilo sa načítať apartmány"
      :description="apartmentStore.error"
      action-label="Skúsiť znova"
      @action="apartmentStore.fetchApartments(true)"
    />

    <EmptyState
      v-else-if="apartmentStore.filteredApartments.length === 0"
      title="Žiadne apartmány nezodpovedajú filtru"
      description="Skús zmeniť kritériá vyhľadávania alebo vymazať filtre."
      action-label="Vymazať filtre"
      @action="apartmentStore.resetFilters()"
    />

    <div v-else class="apartments-grid">
      <ApartmentCard
        v-for="apt in apartmentStore.filteredApartments"
        :key="apt.id"
        :apartment="apt"
      />
    </div>
  </section>
</template>

<style scoped>
.apartments-view__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.apartments-view__subtitle {
  margin: 0.35rem 0 0;
  color: #64748b;
}

.apartments-view__count {
  margin: 0;
  color: #334155;
}

.apartments-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
  gap: 1.25rem;
}

.status-text {
  color: #64748b;
}
</style>