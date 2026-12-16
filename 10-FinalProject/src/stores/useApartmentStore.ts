import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { Apartment, ApartmentFilters } from '@/types/models';
import { demoApartments } from '@/data/demoApartments';

const FAVORITES_KEY = 'favoriteApartments';

function loadFavorites(): number[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => Number(item))
      .filter((id) => Number.isInteger(id) && id > 0);
  } catch {
    return [];
  }
}

export const useApartmentStore = defineStore('apartments', () => {
  const apartments = ref<Apartment[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const isUsingDemoData = ref(false);
  const favorites = ref<number[]>(loadFavorites());

  const filters = ref<ApartmentFilters>({
    query: '',
    guests: null,
    maxPrice: null,
    amenities: [],
  });

  function extractErrorMessage(
  data: unknown,
  fallback = 'Nepodarilo sa načítať apartmány.'
): string {
  if (typeof data !== 'object' || data === null) {
    return fallback;
  }

  if (!('error' in data)) {
    return fallback;
  }

  const errorValue = (data as { error?: unknown }).error;

  if (typeof errorValue !== 'string') {
    return fallback;
  }

  return errorValue;
}

  async function fetchApartments(force = false): Promise<void> {
    if (apartments.value.length > 0 && !force) {
      return;
    }

    loading.value = true;
    error.value = null;

    try {
      const response = await fetch('/api/apartments.php');
      const data: unknown = await response.json();

      if (!response.ok) {
        throw new Error(extractErrorMessage(data));
      }

      apartments.value = Array.isArray(data) ? (data as Apartment[]) : [];
      isUsingDemoData.value = false;
    } catch (err: unknown) {
      error.value =
        err instanceof Error
          ? err.message
          : 'Chyba pri komunikácii so serverom.';
      apartments.value = demoApartments;
      isUsingDemoData.value = true;
    } finally {
      loading.value = false;
    }
  }


  function getApartmentBySlug(slug: string): Apartment | null {
    return apartments.value.find((apt) => apt.slug === slug) ?? null;
  }

  function getApartmentById(id: number): Apartment | null {
    const numericId = Number(id);
    return (
      apartments.value.find((apt) => Number(apt.id) === numericId) ?? null
    );
  }

  function toggleFavorite(apartmentId: number): void {
    const id = Number(apartmentId);
    const index = favorites.value.indexOf(id);

    if (index === -1) {
      favorites.value.push(id);
    } else {
      favorites.value = favorites.value.filter((favId) => favId !== id);
    }

    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites.value));
    } catch {
      console.warn('Nepodarilo sa uložiť obľúbené položky do localStorage.')
    }
  }

  function isFavorite(apartmentId: number): boolean {
    return favorites.value.includes(Number(apartmentId));
  }

  function resetFilters(): void {
    filters.value = {
      query: '',
      guests: null,
      maxPrice: null,
      amenities: [],
    };
  }

  const filteredApartments = computed<Apartment[]>(() => {
    const q = filters.value.query.trim().toLowerCase();
    const guestCount = filters.value.guests
      ? Number(filters.value.guests)
      : null;
    const maxPrice = filters.value.maxPrice
      ? Number(filters.value.maxPrice)
      : null;
    const selectedAmenities = filters.value.amenities;

    const filtered = apartments.value.filter((apt) => {
      const matchesQuery =
        !q ||
        apt.title.toLowerCase().includes(q) ||
        apt.location.toLowerCase().includes(q);

      const matchesGuests =
        !guestCount ||
        (guestCount >= Number(apt.minGuests || 1) &&
          guestCount <= Number(apt.maxGuests || 99));

      const matchesPrice =
        !maxPrice || Number(apt.pricePerNight) <= maxPrice;

      const matchesAmenities =
        selectedAmenities.length === 0 ||
        (Array.isArray(apt.amenities) &&
          selectedAmenities.every((item) => apt.amenities.includes(item)));

      return matchesQuery && matchesGuests && matchesPrice && matchesAmenities;
    });

    return [...filtered].sort((a, b) => {
      const aId = Number(a.id);
      const bId = Number(b.id);
      const aFav = favorites.value.includes(aId);
      const bFav = favorites.value.includes(bId);

      if (aFav && !bFav) return -1;
      if (!aFav && bFav) return 1;

      if (aFav && bFav) {
        return favorites.value.indexOf(aId) - favorites.value.indexOf(bId);
      }
      return 0;
    });
  });

  const availableAmenities = computed<string[]>(() => {
    const set = new Set<string>();
    for (const apt of apartments.value) {
      if (Array.isArray(apt.amenities)) {
        for (const item of apt.amenities) {
          set.add(item);
        }
      }
    }
    return Array.from(set);
  });

  const favoriteApartments = computed<Apartment[]>(() => {
    return apartments.value.filter((apt) =>
      favorites.value.includes(Number(apt.id)),
    );
  });

  return {
    apartments,
    loading,
    error,
    isUsingDemoData,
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
  };
});