<template>
  <v-container fluid class="logout-page">
    <v-card class="logout-card" rounded="xl" elevation="0">
      <p class="eyebrow">Deconnexion</p>
      <h1>Session fermee</h1>
      <p>Tu as ete deconnecte avec succes.</p>
      <v-btn color="primary" class="mt-4" @click="$router.push('/login')">
        Retour a la connexion
      </v-btn>
    </v-card>
  </v-container>
</template>

<script>
export default {
  name: 'LogoutView',
  mounted() {
    this.$store.dispatch('logoutUser')
  }
}
</script>

<style scoped>
.logout-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
}

.logout-card {
  width: min(100%, 480px);
  padding: 30px;
  text-align: center;
  border: 1px solid rgba(15, 23, 42, 0.08);
}

.eyebrow {
  margin-bottom: 8px;
  color: #0f766e;
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
</style>
