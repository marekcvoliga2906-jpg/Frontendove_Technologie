<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import { useApartmentStore } from '@/stores/useApartmentStore';
import type { Apartment } from '@/types/models';

const props = defineProps<{
  apartment: Apartment;
}>();

const apartmentStore = useApartmentStore();

const coverImage = computed<string | null>(() => {
  return Array.isArray(props.apartment.images) &&
    props.apartment.images.length > 0
    ? (props.apartment.images[0] ?? null)
    : null;
});

const favorite = computed<boolean>(() => {
  return apartmentStore.isFavorite(props.apartment.id);
});

function onToggleFavorite(): void {
  apartmentStore.toggleFavorite(props.apartment.id);
}
</script>

<template>
  <article class="apt-card">
    <div class="apt-card__media">
      <img
        v-if="coverImage"
        :src="coverImage"
        :alt="apartment.title"
        class="apt-card__img"
      />
      <div v-else class="apt-card__placeholder">
        {{ apartment.location }}
      </div>

      <button
        type="button"
        class="apt-card__fav-btn"
        :class="{ 'apt-card__fav-btn--active': favorite }"
        :aria-label="favorite ? 'Odobrať z obľúbených' : 'Pridať do obľúbených'"
        @click="onToggleFavorite"
      >
        {{ favorite ? '♥' : '♡' }}
      </button>
    </div>

    <div class="apt-card__body">
      <div class="apt-card__top">
        <h3 class="apt-card__title">{{ apartment.title }}</h3>
        <p class="apt-card__location">{{ apartment.location }}</p>
      </div>

      <p class="apt-card__meta">
        Hostia: {{ apartment.minGuests }}–{{ apartment.maxGuests }}
      </p>

      <div class="apt-card__footer">
        <p class="apt-card__price">
          <strong>{{ apartment.pricePerNight }} €</strong> / noc
        </p>

        <RouterLink
          :to="{ name: 'apartment-detail', params: { slug: apartment.slug } }"
          class="apt-card__link"
        >
          Detail
        </RouterLink>
      </div>
    </div>
  </article>
</template>

<style scoped>
.apt-card {
  display: flex;
  flex-direction: column;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
  background-color: #ffffff;
}

.apt-card__media {
  position: relative;
  height: 190px;
  background-color: #f1f5f9;
}

.apt-card__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.apt-card__placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  font-weight: 500;
}

.apt-card__fav-btn {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 999px;
  background-color: rgba(255, 255, 255, 0.92);
  color: #0f172a;
  font-size: 1.15rem;
  cursor: pointer;
}

.apt-card__fav-btn--active {
  color: #dc2626;
}

.apt-card__body {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  flex: 1;
}

.apt-card__title {
  margin: 0;
  font-size: 1.1rem;
}

.apt-card__location,
.apt-card__meta {
  margin: 0;
  color: #64748b;
  font-size: 0.92rem;
}

.apt-card__footer {
  margin-top: auto;
  padding-top: 0.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.apt-card__price {
  margin: 0;
}

.apt-card__link {
  text-decoration: none;
  font-weight: 600;
  color: #0f172a;
}
</style>