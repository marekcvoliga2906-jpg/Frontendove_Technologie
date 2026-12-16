<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { useApartmentStore } from '@/stores/useApartmentStore';
import type { Apartment } from '@/types/models';
import EmptyState from '@/components/EmptyState.vue';

const apartmentStore = useApartmentStore();

onMounted((): void => {
  void apartmentStore.fetchApartments();
});

const featuredApartments = computed<Apartment[]>(() => {
  return apartmentStore.apartments.slice(0, 3);
});

function getFirstImage(apt: Apartment | null | undefined): string | null {
  return Array.isArray(apt?.images) && apt.images.length > 0
    ? (apt.images[0] ?? null)
    : null;
}
</script>

<template>
  <section class="home-view">
    <div class="hero">
      <h1>Nájdi si ideálny apartmán na svoj pobyt</h1>
      <p>
        Prezri si overené apartmány, vyber si termín a zarezervuj si pobyt rýchlo a prehľadne.
      </p>
      <RouterLink :to="{ name: 'apartments' }" class="hero__cta">
        Zobraziť všetky apartmány
      </RouterLink>
    </div>

    <div class="featured">
      <div class="featured__header">
        <h2>Odporúčané apartmány</h2>
        <RouterLink :to="{ name: 'apartments' }">Všetky apartmány</RouterLink>
      </div>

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
        v-else-if="featuredApartments.length === 0"
        title="Zatiaľ tu nie sú žiadne apartmány"
        description="Skontroluj pripojenie k databáze alebo pridaj apartmán."
      />

      <div v-else class="featured-grid">
        <article
          v-for="apt in featuredApartments"
          :key="apt.id"
          class="featured-card"
        >
          <img
            v-if="getFirstImage(apt)"
            :src="getFirstImage(apt) ?? undefined"
            :alt="apt.title"
            class="featured-card__img"
          />
          <div class="featured-card__body">
            <h3>{{ apt.title }}</h3>
            <p class="featured-card__location">{{ apt.location }}</p>
            <p class="featured-card__price">
              <strong>{{ apt.pricePerNight }} €</strong> / noc
            </p>
            <RouterLink
              :to="{ name: 'apartment-detail', params: { slug: apt.slug } }"
              class="featured-card__link"
            >
              Detail apartmánu
            </RouterLink>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  padding: 2.5rem;
  border-radius: 16px;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  margin-bottom: 2.5rem;
}

.hero p {
  margin: 0.75rem 0 1.5rem;
  color: #475569;
  max-width: 600px;
}

.hero__cta {
  display: inline-block;
  padding: 0.7rem 1.25rem;
  border-radius: 10px;
  background-color: #0f172a;
  color: #ffffff;
  text-decoration: none;
  font-weight: 600;
}

.featured__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.25rem;
}

.featured-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.25rem;
}

.featured-card {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
  background-color: #ffffff;
}

.featured-card__img {
  width: 100%;
  height: 180px;
  object-fit: cover;
  display: block;
}

.featured-card__body {
  padding: 1rem;
}

.featured-card__location {
  color: #64748b;
  margin: 0.25rem 0 0.75rem;
}

.featured-card__price {
  margin-bottom: 1rem;
}

.featured-card__link {
  text-decoration: none;
  font-weight: 600;
  color: #0f172a;
}

.status-text {
  color: #64748b;
}
</style>