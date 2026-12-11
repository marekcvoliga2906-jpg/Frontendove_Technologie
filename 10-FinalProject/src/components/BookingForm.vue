<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import PriceSummaryBox from '@/components/PriceSummaryBox.vue'
import type { Booking } from '@/types/models';

const props = defineProps({
  apartment: {
    type: Object,
    required: true,
  },
  bookedDates: {
    type: Array,
    default: () => [],
  },
  submitting: {
    type: Boolean,
    default: false,
  },
  externalError: {
    type: String,
    default: '',
  },
  bookingSuccess: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['submit-booking', 'reset-feedback'])

const checkIn = ref('')
const checkOut = ref('')
const guests = ref(1)
const guestName = ref('')
const guestEmail = ref('')
const localError = ref('')

const today = new Date().toISOString().split('T')[0] ?? '';

const upcomingBookedDates = computed<Booking[]>(() => {
  return (props.bookedDates as Booking[]).filter((b) => b.checkOut > today);
});

const minGuests = computed(() => Number(props.apartment?.minGuests || 1))
const maxGuests = computed(() => Number(props.apartment?.maxGuests || 99))
const pricePerNight = computed(() => Number(props.apartment?.pricePerNight || 0))

watch(
  () => props.apartment,
  (apt) => {
    if (!apt) return
    const minG = Number(apt.minGuests || 1)
    const maxG = Number(apt.maxGuests || 99)
    if (guests.value < minG) {
      guests.value = minG
    } else if (guests.value > maxG) {
      guests.value = maxG
    }
  },
  { immediate: true }
)

const nights = computed(() => {
  if (!checkIn.value || !checkOut.value) return 0
  const start = new Date(checkIn.value)
  const end = new Date(checkOut.value)
  const diffDays = Math.round(
  (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24),
);
  return diffDays > 0 ? diffDays : 0
})

const totalPrice = computed(() => {
  if (nights.value <= 0) return 0
  return Math.round(nights.value * pricePerNight.value * 100) / 100
})

const hasDateConflict = computed<boolean>(() => {
  if (!checkIn.value || !checkOut.value || nights.value <= 0) return false;
  return upcomingBookedDates.value.some(
    (b) => checkIn.value < b.checkOut && checkOut.value > b.checkIn,
  );
});

const displayedError = computed(() => localError.value || props.externalError || '')

function onFormSubmit() {
  localError.value = ''
  emit('reset-feedback')

  if (!checkIn.value || !checkOut.value || nights.value <= 0) {
    localError.value = 'Vyber platný dátum príchodu a odchodu (aspoň 1 noc).'
    return
  }

  if (hasDateConflict.value) {
    localError.value = 'Zvolený termín koliduje s existujúcou potvrdenou rezerváciou.'
    return
  }

  if (guests.value < minGuests.value || guests.value > maxGuests.value) {
    localError.value = `Počet hostí musí byť medzi ${minGuests.value} a ${maxGuests.value}.`
    return
  }

  if (!guestName.value.trim() || !guestEmail.value.trim()) {
    localError.value = 'Vyplň svoje meno a e-mail.'
    return
  }

  emit('submit-booking', {
    apartmentId: props.apartment.id,
    guestName: guestName.value.trim(),
    guestEmail: guestEmail.value.trim(),
    checkIn: checkIn.value,
    checkOut: checkOut.value,
    guests: Number(guests.value),
  })
}

function clearDates() {
  checkIn.value = ''
  checkOut.value = ''
}

defineExpose({ clearDates })
</script>

<template>
  <form class="booking-form" @submit.prevent="onFormSubmit">
    <div class="form-group">
      <label for="check-in">Príchod</label>
      <input
        id="check-in"
        v-model="checkIn"
        type="date"
        :min="today"
        required
      />
    </div>

    <div class="form-group">
      <label for="check-out">Odchod</label>
      <input
        id="check-out"
        v-model="checkOut"
        type="date"
        :min="checkIn || today"
        required
      />
    </div>

    <div class="form-group">
      <label for="booking-guests">Počet hostí</label>
      <input
        id="booking-guests"
        v-model.number="guests"
        type="number"
        :min="minGuests"
        :max="maxGuests"
        required
      />
    </div>

    <div class="form-group">
      <label for="guest-name">Meno a priezvisko</label>
      <input
        id="guest-name"
        v-model="guestName"
        type="text"
        placeholder="Ján Novák"
        required
      />
    </div>

    <div class="form-group">
      <label for="guest-email">E-mail</label>
      <input
        id="guest-email"
        v-model="guestEmail"
        type="email"
        placeholder="jan@example.com"
        required
      />
    </div>

    <div v-if="upcomingBookedDates.length > 0" class="booked-dates-box">
  <p class="booked-dates-title">Obsadené termíny:</p>
  <ul class="booked-dates-list">
    <li v-for="b in upcomingBookedDates" :key="b.id">
      {{ b.checkIn }} – {{ b.checkOut }}
    </li>
  </ul>
</div>

    <PriceSummaryBox
      :nights="nights"
      :price-per-night="pricePerNight"
      :total-price="totalPrice"
    />

    <p v-if="hasDateConflict" class="booking-error">
      Tento termín sa prekrýva s potvrdenou rezerváciou.
    </p>

    <p v-if="displayedError" class="booking-error">
      {{ displayedError }}
    </p>

    <div v-if="bookingSuccess" class="booking-success">
      <p>Rezervácia bola úspešne vytvorená!</p>
      <slot name="after-success" />
    </div>

    <button
      type="submit"
      class="submit-btn"
      :disabled="submitting"
    >
      {{ submitting ? 'Ukladám...' : 'Rezervovať apartmán' }}
    </button>
  </form>
</template>

<style scoped>
.booking-form {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  margin-top: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.form-group label {
  font-size: 0.88rem;
  font-weight: 600;
  color: #334155;
}

.form-group input {
  padding: 0.55rem 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 0.95rem;
}

.booked-dates-box {
  padding: 0.65rem 0.75rem;
  border-radius: 8px;
  background-color: #fffbeb;
  border: 1px solid #fde68a;
  font-size: 0.88rem;
}

.booked-dates-title {
  margin: 0 0 0.3rem;
  font-weight: 600;
  color: #92400e;
}

.booked-dates-list {
  margin: 0;
  padding-left: 1.1rem;
  color: #78350f;
}

.booking-error {
  margin: 0;
  color: #dc2626;
  font-size: 0.9rem;
}

.booking-success {
  padding: 0.75rem;
  border-radius: 8px;
  background-color: #f0fdf4;
  border: 1px solid #bbf7d0;
  color: #166534;
  font-size: 0.9rem;
}

.booking-success p {
  margin: 0 0 0.35rem;
  font-weight: 600;
}

.submit-btn {
  padding: 0.7rem 1rem;
  border: none;
  border-radius: 8px;
  background-color: #0f172a;
  color: #ffffff;
  font-weight: 600;
  cursor: pointer;
}

.submit-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}
</style>