import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useApartmentStore = defineStore('apartments', () => {
  const apartments = ref([])
  const loading = ref(false)
  const error = ref(null)
  const favorites = ref(JSON.parse(localStorage.getItem('favoriteApartments') || '[]'))

  const filters = ref({
    query: '',
    guests: null,
    maxPrice: null,
    amenity: '',
  })

  async function fetchApartments(force = false) {
    if (apartments.value.length > 0 && !force) {
      return
    }

    loading.value = true
    error.value = null

    try {
      const response = await fetch('/api/apartments.php')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Nepodarilo sa načítať apartmány.')
      }

      apartments.value = Array.isArray(data) ? data : []
    } catch (err) {
      error.value = err.message || 'Chyba pri komunikácii so serverom.'
    } finally {
      loading.value = false
    }
  }

  function getApartmentBySlug(slug) {
    return apartments.value.find((apt) => apt.slug === slug) || null
  }

  function getApartmentById(id) {
    return apartments.value.find((apt) => Number(apt.id) === Number(id)) || null
  }

  function toggleFavorite(apartmentId) {
    const id = Number(apartmentId)
    const index = favorites.value.indexOf(id)

    if (index === -1) {
      favorites.value.push(id)
    } else {
      favorites.value.splice(index, 1)
    }

    localStorage.setItem('favoriteApartments', JSON.stringify(favorites.value))
  }

  function isFavorite(apartmentId) {
    return favorites.value.includes(Number(apartmentId))
  }

  function resetFilters() {
    filters.value = {
      query: '',
      guests: null,
      maxPrice: null,
      amenity: '',
    }
  }

  const filteredApartments = computed(() => {
    return apartments.value.filter((apt) => {
      const q = filters.value.query.trim().toLowerCase()
      const matchesQuery =
        !q ||
        apt.title.toLowerCase().includes(q) ||
        apt.location.toLowerCase().includes(q)

      const guestCount = filters.value.guests ? Number(filters.value.guests) : null
      const matchesGuests =
        !guestCount ||
        (guestCount >= Number(apt.minGuests || 1) &&
          guestCount <= Number(apt.maxGuests || 99))

      const matchesPrice =
        !filters.value.maxPrice ||
        Number(apt.pricePerNight) <= Number(filters.value.maxPrice)

      const matchesAmenity =
        !filters.value.amenity ||
        (Array.isArray(apt.amenities) && apt.amenities.includes(filters.value.amenity))

      return matchesQuery && matchesGuests && matchesPrice && matchesAmenity
    })
  })

  const availableAmenities = computed(() => {
    const set = new Set()
    for (const apt of apartments.value) {
      if (Array.isArray(apt.amenities)) {
        for (const item of apt.amenities) {
          set.add(item)
        }
      }
    }
    return Array.from(set)
  })

  const favoriteApartments = computed(() => {
    return apartments.value.filter((apt) => favorites.value.includes(Number(apt.id)))
  })

  return {
    apartments,
    loading,
    error,
    favorites,
    filters,
    fetchApartments,
    getApartmentBySlug,
    getApartmentById,
    toggleFavorite,
    isFavorite,
    resetFilters,
    filteredApartments,
    availableAmenities,
    favoriteApartments,
  }
})