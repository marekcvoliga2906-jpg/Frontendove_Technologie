<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useBookingStore } from '@/stores/useBookingStore';
import type { Booking, BookingStatus } from '@/types/models';
import EmptyState from '@/components/EmptyState.vue';

type StatusFilter = 'all' | 'confirmed' | 'cancelled';

const router = useRouter();
const bookingStore = useBookingStore();
const cancellingId = ref<number | null>(null);
const actionError = ref<string>('');
const statusFilter = ref<StatusFilter>('all');

const filteredBookings = computed<Booking[]>(() => {
  if (statusFilter.value === 'confirmed') {
    return bookingStore.confirmedBookings;
  }
  if (statusFilter.value === 'cancelled') {
    return bookingStore.cancelledBookings;
  }
  return bookingStore.bookingsList;
});

onMounted((): void => {
  void bookingStore.fetchBookings();
});

function goToApartments(): void {
  void router.push({ name: 'apartments' });
}

async function handleCancel(bookingId: number): Promise<void> {
  actionError.value = '';
  cancellingId.value = bookingId;

  const result = await bookingStore.cancelBooking(bookingId);

  cancellingId.value = null;
  if (!result.ok) {
    actionError.value = result.error ?? 'Nepodarilo sa zrušiť rezerváciu.';
  }
}

function statusLabel(status: BookingStatus): string {
  if (status === 'confirmed') return 'Potvrdená';
  if (status === 'cancelled') return 'Zrušená';
  return status;
}
</script>

<template>
  <section class="reservations-view">
    <header class="reservations-header">
      <div>
        <h1>Moje rezervácie</h1>
        <p class="reservations-subtitle">
          Prehľad rezervácií načítaných z databázy.
        </p>
      </div>
      <p
        v-if="!bookingStore.loading && bookingStore.bookingsList.length > 0"
        class="reservations-count"
      >
        Celkom záznamov: <strong>{{ bookingStore.bookingsList.length }}</strong>
      </p>
    </header>

    <p v-if="bookingStore.loading" class="status-text">
      Načítavam rezervácie...
    </p>

    <EmptyState
      v-else-if="bookingStore.error"
      title="Nepodarilo sa načítať rezervácie"
      :description="bookingStore.error"
      action-label="Skúsiť znova"
      @action="bookingStore.fetchBookings()"
    />

    <EmptyState
      v-else-if="bookingStore.bookingsList.length === 0"
      title="Zatiaľ nie sú žiadne rezervácie"
      description="Vyber si apartmán zo zoznamu a vytvor prvú rezerváciu."
      action-label="Prezrieť apartmány"
      @action="goToApartments"
    />

    <div v-else class="reservations-list">
      <div class="filter-tabs" role="tablist" aria-label="Filter rezervácií">
        <button
          type="button"
          class="filter-tab"
          :class="{ 'filter-tab--active': statusFilter === 'all' }"
          @click="statusFilter = 'all'"
        >
          Všetky ({{ bookingStore.bookingsList.length }})
        </button>
        <button
          type="button"
          class="filter-tab"
          :class="{ 'filter-tab--active': statusFilter === 'confirmed' }"
          @click="statusFilter = 'confirmed'"
        >
          Potvrdené ({{ bookingStore.confirmedBookings.length }})
        </button>
        <button
          type="button"
          class="filter-tab"
          :class="{ 'filter-tab--active': statusFilter === 'cancelled' }"
          @click="statusFilter = 'cancelled'"
        >
          Zrušené ({{ bookingStore.cancelledBookings.length }})
        </button>
      </div>

      <p v-if="actionError" class="action-error">
        {{ actionError }}
      </p>

      <p v-if="filteredBookings.length === 0" class="status-text">
        Pre zvolený filter sa nenašli žiadne rezervácie.
      </p>

      <article
        v-for="booking in filteredBookings"
        :key="booking.id"
        class="booking-card"
        :class="{ 'booking-card--cancelled': booking.status === 'cancelled' }"
      >
        <div class="booking-card__main">
          <div class="booking-card__top">
            <h2>{{ booking.apartmentTitle }}</h2>
            <span
              class="status-badge"
              :class="`status-badge--${booking.status}`"
            >
              {{ statusLabel(booking.status) }}
            </span>
          </div>

          <p class="booking-card__location">{{ booking.apartmentLocation }}</p>

          <div class="booking-card__details">
            <span>
              Termín: <strong>{{ booking.checkIn }}</strong> – <strong>{{ booking.checkOut }}</strong>
            </span>
            <span>Počet nocí: <strong>{{ booking.nights }}</strong></span>
            <span>Hostia: <strong>{{ booking.guests }}</strong></span>
            <span>
              Hosť: <strong>{{ booking.guestName }}</strong> ({{ booking.guestEmail }})
            </span>
          </div>
        </div>

        <div class="booking-card__side">
          <p class="booking-card__price">
            Celkom: <strong>{{ booking.totalPrice }} €</strong>
          </p>

          <button
            v-if="booking.status === 'confirmed'"
            type="button"
            class="cancel-btn"
            :disabled="cancellingId === booking.id"
            @click="handleCancel(booking.id)"
          >
            {{ cancellingId === booking.id ? 'Ruším...' : 'Zrušiť rezerváciu' }}
          </button>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.reservations-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.reservations-subtitle {
  margin: 0.35rem 0 0;
  color: #64748b;
}

.reservations-count {
  margin: 0;
  color: #334155;
}

.status-text {
  color: #64748b;
}

.action-error {
  margin: 0;
  color: #dc2626;
  font-size: 0.92rem;
}

.reservations-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.booking-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1.25rem;
  padding: 1.25rem;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background-color: #ffffff;
}

.booking-card--cancelled {
  background-color: #f8fafc;
  opacity: 0.85;
}

.booking-card__top {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.booking-card__main h2 {
  margin: 0;
  font-size: 1.2rem;
}

.status-badge {
  padding: 0.2rem 0.65rem;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 600;
}

.status-badge--confirmed {
  background-color: #dcfce7;
  color: #166534;
}

.status-badge--cancelled {
  background-color: #fee2e2;
  color: #991b1b;
}

.booking-card__location {
  margin: 0.25rem 0 0.75rem;
  color: #64748b;
}

.booking-card__details {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem 1.25rem;
  font-size: 0.92rem;
  color: #334155;
}

.booking-card__side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.65rem;
  min-width: 170px;
}

.booking-card__price {
  margin: 0;
  font-size: 1.1rem;
}

.cancel-btn {
  padding: 0.5rem 0.85rem;
  border: 1px solid #fca5a5;
  border-radius: 8px;
  background-color: #fef2f2;
  color: #dc2626;
  font-weight: 600;
  cursor: pointer;
}

.cancel-btn:hover {
  background-color: #fee2e2;
}

.cancel-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

@media (max-width: 720px) {
  .booking-card {
    flex-direction: column;
    align-items: flex-start;
  }

  .booking-card__side {
    align-items: flex-start;
  }
}

.filter-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.filter-tab {
  padding: 0.45rem 0.85rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background-color: #ffffff;
  color: #334155;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
}

.filter-tab--active {
  border-color: #0f172a;
  background-color: #0f172a;
  color: #ffffff;
}
</style>