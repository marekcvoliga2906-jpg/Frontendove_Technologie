import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useBookingStore = defineStore('bookings', () => {
  const bookingsList = ref([])
  const loading = ref(false)
  const submitting = ref(false)
  const error = ref(null)

  async function fetchBookings() {
    loading.value = true
    error.value = null

    try {
      const response = await fetch('/api/bookings.php')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Nepodarilo sa načítať rezervácie.')
      }

      bookingsList.value = Array.isArray(data) ? data : []
    } catch (err) {
      error.value = err.message || 'Chyba pri načítaní rezervácií.'
    } finally {
      loading.value = false
    }
  }

  async function addBooking(payload) {
    submitting.value = true
    error.value = null

    try {
      const response = await fetch('/api/bookings.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Nepodarilo sa vytvoriť rezerváciu.')
      }

      bookingsList.value.unshift(data)
      return { ok: true, booking: data }
    } catch (err) {
      const message = err.message || 'Chyba pri vytváraní rezervácie.'
      error.value = message
      return { ok: false, error: message }
    } finally {
      submitting.value = false
    }
  }

  async function cancelBooking(bookingId) {
    error.value = null

    try {
      const response = await fetch('/api/cancel_bookings.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: Number(bookingId) }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Nepodarilo sa zrušiť rezerváciu.')
      }

      const index = bookingsList.value.findIndex((b) => Number(b.id) === Number(bookingId))
      if (index !== -1) {
        bookingsList.value[index] = data
      }

      return { ok: true, booking: data }
    } catch (err) {
      const message = err.message || 'Chyba pri rušení rezervácie.'
      error.value = message
      return { ok: false, error: message }
    }
  }

  const confirmedBookings = computed(() => {
    return bookingsList.value.filter((b) => b.status === 'confirmed')
  })

  const cancelledBookings = computed(() => {
    return bookingsList.value.filter((b) => b.status === 'cancelled')
  })

  function getBookingsByApartmentId(apartmentId) {
    return bookingsList.value.filter(
      (b) => Number(b.apartmentId) === Number(apartmentId) && b.status === 'confirmed',
    )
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
    getBookingsByApartmentId,
  }
})