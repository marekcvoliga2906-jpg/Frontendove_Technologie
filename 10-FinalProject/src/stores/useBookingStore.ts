import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type {
  Booking,
  NewBookingPayload,
  BookingMutationResult,
} from '@/types/models';

function getErrorMessage(data: unknown, fallback: string): string {
  if (
    typeof data === 'object' &&
    data !== null &&
    'error' in data &&
    typeof (data as { error?: unknown }).error === 'string'
  ) {
    return (data as { error: string }).error;
  }
  return fallback;
}

export const useBookingStore = defineStore('bookings', () => {
  const bookingsList = ref<Booking[]>([]);
  const loading = ref(false);
  const submitting = ref(false);
  const error = ref<string | null>(null);

  async function fetchBookings(): Promise<void> {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch('/api/bookings.php');
      const data: unknown = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, 'Nepodarilo sa načítať rezervácie.'),
        );
      }

      bookingsList.value = Array.isArray(data) ? (data as Booking[]) : [];
    } catch (err: unknown) {
      error.value =
        err instanceof Error ? err.message : 'Chyba pri načítaní rezervácií.';
    } finally {
      loading.value = false;
    }
  }

  async function addBooking(
    payload: NewBookingPayload,
  ): Promise<BookingMutationResult> {
    submitting.value = true;
    error.value = null;

    try {
      const response = await fetch('/api/bookings.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data: unknown = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, 'Nepodarilo sa vytvoriť rezerváciu.'),
        );
      }

      const created = data as Booking;
      bookingsList.value.unshift(created);
      return { ok: true, booking: created };
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Chyba pri vytváraní rezervácie.';
      error.value = message;
      return { ok: false, error: message };
    } finally {
      submitting.value = false;
    }
  }

  async function cancelBooking(
    bookingId: number,
  ): Promise<BookingMutationResult> {
    error.value = null;
    const targetId = Number(bookingId);

    try {
      const response = await fetch('/api/cancel_bookings.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: targetId }),
      });
      const data: unknown = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, 'Nepodarilo sa zrušiť rezerváciu.'),
        );
      }

      const updated = data as Booking;
      const index = bookingsList.value.findIndex(
        (b) => Number(b.id) === targetId,
      );
      if (index !== -1) {
        bookingsList.value[index] = updated;
      }

      return { ok: true, booking: updated };
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Chyba pri rušení rezervácie.';
      error.value = message;
      return { ok: false, error: message };
    }
  }

  const confirmedBookings = computed<Booking[]>(() => {
    return bookingsList.value.filter((b) => b.status === 'confirmed');
  });

  const cancelledBookings = computed<Booking[]>(() => {
    return bookingsList.value.filter((b) => b.status === 'cancelled');
  });

  const totalBookings = computed<number>(() => bookingsList.value.length);

  function getBookingsByApartmentId(apartmentId: number): Booking[] {
    const targetAptId = Number(apartmentId);
    return bookingsList.value.filter(
      (b) =>
        Number(b.apartmentId) === targetAptId && b.status === 'confirmed',
    );
  }

  return {
    bookingsList,
    loading,
    submitting,
    error,
    fetchBookings,
    addBooking,
    cancelBooking,
    confirmedBookings,
    cancelledBookings,
    totalBookings,
    getBookingsByApartmentId,
  };
});