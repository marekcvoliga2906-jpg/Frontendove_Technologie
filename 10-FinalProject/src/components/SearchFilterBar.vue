<script setup lang="ts">
import { useApartmentStore } from '@/stores/useApartmentStore';

const apartmentStore = useApartmentStore();
</script>

<template>
  <section class="filter-bar">
    <div class="filter-bar__grid">
      <div class="filter-field">
        <label for="search-query">Vyhľadávanie</label>
        <input
          id="search-query"
          v-model="apartmentStore.filters.query"
          type="text"
          placeholder="Názov alebo lokalita..."
        />
      </div>

      <div class="filter-field">
        <label for="filter-guests">Počet hostí</label>
        <input
          id="filter-guests"
          v-model.number="apartmentStore.filters.guests"
          type="number"
          min="1"
          placeholder="Napr. 2"
        />
      </div>

      <div class="filter-field">
        <label for="filter-price">Max. cena / noc (€)</label>
        <input
          id="filter-price"
          v-model.number="apartmentStore.filters.maxPrice"
          type="number"
          min="1"
          placeholder="Napr. 100"
        />
      </div>

      <div
        v-if="apartmentStore.availableAmenities.length > 0"
        class="amenities-filter"
      >
        <span class="amenities-filter__label">Vybavenie:</span>
        <div class="amenities-filter__list">
          <label
            v-for="amenity in apartmentStore.availableAmenities"
            :key="amenity"
            class="amenity-chip"
          >
            <input
              v-model="apartmentStore.filters.amenities"
              type="checkbox"
              :value="amenity"
            />
            <span>{{ amenity }}</span>
          </label>
        </div>
      </div>
    </div>

    <div class="filter-bar__actions">
      <button
        type="button"
        class="reset-btn"
        @click="apartmentStore.resetFilters()"
      >
        Vymazať filtre
      </button>
    </div>
  </section>
</template>

<style scoped>
.filter-bar {
  padding: 1.25rem;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background-color: #ffffff;
  margin-bottom: 1.5rem;
}

.filter-bar__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 1rem;
}

.filter-field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.filter-field label {
  font-size: 0.9rem;
  font-weight: 600;
  color: #334155;
}

.filter-field input {
  padding: 0.55rem 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 0.95rem;
}

.amenities-filter {
  margin-top: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.amenities-filter__label {
  font-size: 0.9rem;
  font-weight: 600;
  color: #334155;
}

.amenities-filter__list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.amenity-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.35rem 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 999px;
  background-color: #f8fafc;
  font-size: 0.88rem;
  cursor: pointer;
}

.filter-bar__actions {
  margin-top: 1rem;
  display: flex;
  justify-content: flex-end;
}

.reset-btn {
  padding: 0.5rem 1rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background-color: #f8fafc;
  color: #0f172a;
  font-weight: 500;
  cursor: pointer;
}

.reset-btn:hover {
  background-color: #e2e8f0;
}
</style>