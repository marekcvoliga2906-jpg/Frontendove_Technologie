<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import { useBookingStore } from '@/stores/useBookingStore'
import { useApartmentStore } from '@/stores/useApartmentStore'

const bookingStore = useBookingStore()
const apartmentStore = useApartmentStore()

onMounted((): void => {
  void bookingStore.fetchBookings()
})
</script>

<template>
  <div class="app-layout">
    <header class="navbar">
      <RouterLink :to="{ name: 'home' }" class="brand">StayEase</RouterLink>

      <nav class="nav-links">
        <RouterLink :to="{ name: 'home' }">Domov</RouterLink>
        <RouterLink :to="{ name: 'apartments' }">Apartmány</RouterLink>
        <RouterLink :to="{ name: 'reservations' }">
          Moje rezervácie
          <span v-if="bookingStore.confirmedBookings.length > 0" class="badge">
            {{ bookingStore.confirmedBookings.length }}
          </span>
        </RouterLink>
      </nav>
    </header>

    <p v-if="apartmentStore.isUsingDemoData" class="backend-notice" role="status">
      Backend nie je dostupný — zobrazuje sa ukážkový katalóg. Rezervácie vyžadujú backend.
      <button type="button" @click="apartmentStore.fetchApartments(true)">
        Skúsiť znova
      </button>
    </p>

    <main class="main-content">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  border-bottom: 1px solid #e2e8f0;
  background-color: #ffffff;
}

.brand {
  font-weight: 700;
  font-size: 1.2rem;
  text-decoration: none;
  color: inherit;
}

.nav-links {
  display: flex;
  gap: 1.25rem;
  align-items: center;
}

.nav-links a {
  text-decoration: none;
  color: #475569;
  font-weight: 500;
}

.nav-links a.router-link-active {
  color: #0f172a;
  font-weight: 700;
}

.badge {
  margin-left: 0.35rem;
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  font-size: 0.8rem;
  background-color: #e2e8f0;
}

.main-content {
  flex: 1;
  padding: 2rem;
}

.backend-notice {
  margin: 0;
  padding: 0.75rem 2rem;
  background-color: #fff7ed;
  color: #9a3412;
  text-align: center;
}

.backend-notice button {
  margin-left: 0.5rem;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-weight: 700;
  text-decoration: underline;
  cursor: pointer;
}
</style>
