import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { apartments } from '../data/apartments.js'

export const useApartmentStore = defineStore('apartments', () => {
  // 1. Reaktívny stav (state)
  const apartmentsList = ref(apartments)

  const filters = ref({
    search: '',
    maxPrice: null,
    guests: null,
    minGuests: null,
    maxGuests: null,
    amenity: ''
  })

  const favoriteIds = ref([])

  // 2. Odvodené dáta (computed / getters)
  const filteredApartments = computed(() => {
    return apartmentsList.value.filter((apt) => {
      const searchText = filters.value.search.trim().toLowerCase()
      const matchesSearch =
        !searchText ||
        apt.title.toLowerCase().includes(searchText) ||
        apt.location.toLowerCase().includes(searchText)

      const matchesPrice =
        !filters.value.maxPrice ||
        Number(apt.pricePerNight) <= Number(filters.value.maxPrice)

      const matchesGuests =
        !filters.value.guests ||
        (Number(filters.value.guests) >= Number(apt.minGuests) &&
          Number(filters.value.guests) <= Number(apt.maxGuests))

      const matchesAmenity =
        !filters.value.amenity ||
        apt.amenities.includes(filters.value.amenity)

      return matchesSearch && matchesPrice && matchesGuests && matchesAmenity
    })
  })

  const favoriteApartments = computed(() => {
    return apartmentsList.value.filter((apt) => favoriteIds.value.includes(apt.id))
  })

  // 3. Akcie (functions)
  function resetFilters() {
    filters.value = {
      search: '',
      maxPrice: null,
      guests: null,
      amenity: ''
    }
  }

  function toggleFavorite(apartmentId) {
    const index = favoriteIds.value.indexOf(apartmentId)
    if (index === -1) {
      favoriteIds.value.push(apartmentId)
    } else {
      favoriteIds.value.splice(index, 1)
    }
  }

  function getApartmentBySlug(slug) {
    return apartmentsList.value.find((apt) => String(apt.slug) === String(slug))
  }

  // 4. Sprístupnenie von
  return {
    apartmentsList,
    filters,
    favoriteIds,
    filteredApartments,
    favoriteApartments,
    resetFilters,
    toggleFavorite,
    getApartmentBySlug
  }
})