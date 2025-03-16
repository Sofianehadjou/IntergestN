<template>
  <v-app id="inspire">


    <v-navigation-drawer 
      v-model="drawer" 
      expand-on-hover
      permanent  
    >
      <v-list>
        <a v-if="showAccueilButton" href="/dashboard">
          <v-list-item title="Tableau de bord" prepend-icon="mdi-home"></v-list-item>
        </a>
      </v-list>

      <v-list>
        <a href="/interventions">
          <v-list-item title="Mes interventions" prepend-icon="mdi-format-list-checkbox"></v-list-item>
        </a>
      </v-list>

      <v-divider></v-divider>

      <v-list>
        <a href="/revenues">
          <v-list-item @click="goToRevenues" title="Revenus" prepend-icon="mdi-wallet"></v-list-item>
        </a>
      </v-list>
    </v-navigation-drawer>

    <v-app-bar 
      scroll-behavior="elevate inverted" 
      scroll-threshold="10"
    >
      <template >
        <v-app-bar-nav-icon></v-app-bar-nav-icon>
      </template>

      <v-app-bar-title>Bonjour Sofiane 👋</v-app-bar-title>
    </v-app-bar>


    <v-container fluid class="fill-height full-width main-content">
      <router-view />
    </v-container>
  </v-app>
</template>

<script setup>
  import { ref } from 'vue'



  const drawer = ref(null)
</script>

<script>
  export default {
    data: () => ({ drawer: null }),

    methods: {
      goToInterventions() {
        this.$router.push({ name: 'interventions' });
      },
      goToRevenues() {
        this.$router.push({ name: 'revenues' });
      }
    },
    computed: {
    // Cette propriété calculée détermine si le bouton Accueil doit être affiché
    showAccueilButton() {
      return this.$route.path === '/interventions' || this.$route.path === '/revenues';
    },
  },
    
  }
</script>

<style scoped>
@media (min-width: 1024px) {
    #app {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 0;
    }
}

.main-content {
    width: 100%;
    max-width: none;
    padding-left: 260px; /* Ajuste en fonction de la largeur de ton drawer */
}

.full-width {
  width: 100% !important;
  max-width: none !important;
}

</style>