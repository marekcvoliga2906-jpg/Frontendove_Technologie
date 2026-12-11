<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter, RouterLink } from 'vue-router';
import { useApartmentStore } from '@/stores/useApartmentStore';
import { useBookingStore } from '@/stores/useBookingStore';
import type { Apartment, Booking, NewBookingPayload } from '@/types/models';
import EmptyState from '@/components/EmptyState.vue';
import BookingForm from '@/components/BookingForm.vue';

interface BookingFormExpose {
  clearDates: () => void;
}

const route = useRoute();
const router = useRouter();
const apartmentStore = useApartmentStore();
const bookingStore = useBookingStore();

const bookingFormRef = ref<BookingFormExpose | null>(null);
const formError = ref<string>('');
const bookingCreated = ref<boolean>(false);

onMounted(() => {
  if (apartmentStore.apartments.length === 0) {
    apartmentStore.fetchApartments();
  }
  if (bookingStore.bookingsList.length === 0) {
    bookingStore.fetchBookings();
  }
});

const apartment = computed<Apartment | null>(() => {
  const slugParam = route.params.slug;
  if (typeof slugParam !== 'string' || !slugParam) return null;
  return apartmentStore.getApartmentBySlug(slugParam);
});

const coverImage = computed<string | null>(() => {
  return Array.isArray(apartment.value?.images) &&
    apartment.value.images.length > 0
    ? (apartment.value.images[0] ?? null)
    : null;
});

const isFav = computed<boolean>(() => {
  return apartment.value ? apartmentStore.isFavorite(apartment.value.id) : false;
});

const apartmentBookings = computed<Booking[]>(() => {
  if (!apartment.value) return [];
  return bookingStore.getBookingsByApartmentId(apartment.value.id);
});

function goToApartments(): void {
  router.push({ name: 'apartments' });
}

function onToggleFavorite(): void {
  if (apartment.value) {
    apartmentStore.toggleFavorite(apartment.value.id);
  }
}

function resetBookingFeedback(): void {
  formError.value = '';
  bookingCreated.value = false;
}

async function handleBookingSubmit(payload: NewBookingPayload): Promise<void> {
  resetBookingFeedback();

  const result = await bookingStore.addBooking(payload);

  if (!result.ok) {
    formError.value = result.error ?? 'Nepodarilo sa vytvoriť rezerváciu.';
    return;
  }

  bookingCreated.value = true;
  bookingFormRef.value?.clearDates();
}
</script>

<template>
  <section class="detail-view">
    <div class="detail-view__back">
      <RouterLink :to="{ name: 'apartments' }" class="back-link">
        ← Späť na apartmány
      </RouterLink>
    </div>

    <p v-if="apartmentStore.loading" class="status-text">
      Načítavam detail apartmánu...
    </p>

    <EmptyState
      v-else-if="!apartment"
      title="Apartmán sa nenašiel"
      description="Tento apartmán neexistuje alebo bol odstránený."
      action-label="Prejsť na zoznam apartmánov"
      @action="goToApartments"
    />

    <div v-else class="detail-grid">
      <div class="detail-main">
        <div class="detail-media">
          <img
            v-if="coverImage"
            :src="coverImage"
            :alt="apartment.title"
            class="detail-img"
          />
          <div v-else class="detail-placeholder">
            {{ apartment.location }}
          </div>
        </div>

        <div class="detail-header">
          <div>
            <h1 class="detail-title">{{ apartment.title }}</h1>
            <p class="detail-location">{{ apartment.location }}</p>
          </div>

          <button
            type="button"
            class="fav-btn"
            :class="{ 'fav-btn--active': isFav }"
            @click="onToggleFavorite"
          >
            {{ isFav ? '♥ V obľúbených' : '♡ Pridať do obľúbených' }}
          </button>
        </div>

        <p class="detail-meta">
          Počet hostí:
          <strong>{{ apartment.minGuests }}–{{ apartment.maxGuests }}</strong> ·
          Cena: <strong>{{ apartment.pricePerNight }} €</strong> / noc
        </p>

        <p v-if="apartment.description" class="detail-description">
          {{ apartment.description }}
        </p>

        <div
          v-if="Array.isArray(apartment.amenities) && apartment.amenities.length > 0"
          class="detail-amenities"
        >
          <h2>Vybavenie</h2>
          <ul class="amenities-list">
            <li
              v-for="amenity in apartment.amenities"
              :key="amenity"
              class="amenity-badge"
            >
              {{ amenity }}
            </li>
          </ul>
        </div>
      </div>

      <aside class="detail-booking-box">
        <h2>Rezervácia</h2>
        <p class="booking-price">
          <strong>{{ apartment.pricePerNight }} €</strong> / noc
        </p>

        <BookingForm
          ref="bookingFormRef"
          :apartment="apartment"
          :booked-dates="apartmentBookings"
          :submitting="bookingStore.submitting"
          :external-error="formError"
          :booking-success="bookingCreated"
          @submit-booking="handleBookingSubmit"
          @reset-feedback="resetBookingFeedback"
        >
          <template #after-success>
            <RouterLink :to="{ name: 'reservations' }" class="success-link">
              Prejsť na moje rezervácie →
            </RouterLink>
          </template>
        </BookingForm>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.detail-view__back {
  margin-bottom: 1rem;
}

.back-link {
  text-decoration: none;
  font-weight: 600;
  color: #334155;
}

.detail-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1.5rem;
  align-items: start;
}

.detail-media {
  height: 320px;
  border-radius: 12px;
  overflow: hidden;
  background-color: #f1f5f9;
  margin-bottom: 1.25rem;
}

.detail-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.detail-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.detail-title {
  margin: 0;
  font-size: 1.75rem;
}

.detail-location {
  margin: 0.25rem 0 0;
  color: #64748b;
}

.fav-btn {
  padding: 0.55rem 0.9rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background-color: #ffffff;
  cursor: pointer;
  font-weight: 600;
}

.fav-btn--active {
  border-color: #fca5a5;
  color: #dc2626;
  background-color: #fef2f2;
}

.detail-meta {
  color: #334155;
  margin: 1rem 0;
}

.detail-description {
  line-height: 1.6;
  color: #1e293b;
}

.detail-amenities {
  margin-top: 1.5rem;
}

.amenities-list {
  list-style: none;
  padding: 0;
  margin: 0.5rem 0 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.amenity-badge {
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  background-color: #f1f5f9;
  color: #0f172a;
  font-size: 0.9rem;
}

.detail-booking-box {
  padding: 1.25rem;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background-color: #ffffff;
}

.booking-price {
  font-size: 1.15rem;
  margin: 0.5rem 0;
}

.success-link {
  color: #15803d;
  font-weight: 600;
  text-decoration: underline;
}

.status-text {
  color: #64748b;
}

@media (max-width: 820px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }
}
</style>