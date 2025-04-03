<template>
  <v-app id="inspire">
    <!-- Navigation Drawer : Visible en permanence sur PC, rétractable sur mobile -->
    <v-navigation-drawer 
      v-model="drawer"
      app
      :permanent="!isMobile" 
      :temporary="isMobile"
    >
      <v-list>
        <router-link to="/" class="nav-link">
          <v-list-item title="Tableau de bord" prepend-icon="mdi-home"></v-list-item>
        </router-link>
      </v-list>

      <v-divider></v-divider>

      <v-list>
        <router-link to="/interventions" class="nav-link">
          <v-list-item title="Mes interventions" prepend-icon="mdi-format-list-checkbox"></v-list-item>
        </router-link>
      </v-list>

      <v-divider></v-divider>

      <v-list>
        <router-link to="/revenues" class="nav-link">
          <v-list-item title="Revenus" prepend-icon="mdi-wallet"></v-list-item>
        </router-link>
      </v-list>

      <v-divider></v-divider>

      <v-list>
        <router-link to="/facturation" class="nav-link">
          <v-list-item title="Facturation" prepend-icon="mdi-wallet"></v-list-item>
        </router-link>
      </v-list>
    </v-navigation-drawer>

    <!-- App Bar avec bouton menu uniquement sur mobile -->
    <v-app-bar scroll-behavior="elevate inverted" scroll-threshold="10">
      <v-app-bar-nav-icon v-if="isMobile" @click="drawer = !drawer"></v-app-bar-nav-icon>
      <v-app-bar-title>Bonjour Sofiane 👋</v-app-bar-title>
    </v-app-bar>

    <!-- Contenu principal -->
    <v-container fluid class="fill-height main-content">
      <router-view />
    </v-container>
  </v-app>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const drawer = ref(true) // Drawer ouvert par défaut sur PC
const isMobile = ref(window.innerWidth < 768)

const checkScreenSize = () => {
  isMobile.value = window.innerWidth < 768
  drawer.value = !isMobile.value // Fermé sur mobile, ouvert sur PC
}

onMounted(() => {
  checkScreenSize()
  window.addEventListener('resize', checkScreenSize)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkScreenSize)
})
</script>

<style scoped>
/* Styles pour les liens de navigation */
.nav-link {
  text-decoration: none;
  color: inherit;
}

/* Ajustement du contenu principal */
.main-content {
  width: 100%;
  max-width: none;
  padding-left: 260px; /* Drawer Desktop */
}

/* Mobile: Retirer l'espace du drawer */
@media (max-width: 768px) {
  .main-content {
    padding-left: 0;
  }
}
</style>
