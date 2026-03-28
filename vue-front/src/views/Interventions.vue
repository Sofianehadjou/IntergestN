<template>
  <v-container fluid class="interventions-view">
    <div class="page-header">
      <div>
        <p class="eyebrow">Mes interventions</p>
        <h1>Ton récap opérationnel</h1>
        <p>
          Retrouve ici le détail de tes interventions, les montants cumulés et les
          exports pour ton suivi administratif.
        </p>
      </div>
    </div>

    <InterventionsList />
  </v-container>
</template>

<script>
import InterventionsList from '../components/ListInterventions.vue'

export default {
  name: 'InterventionsView',
  components: {
    InterventionsList
  }
}
</script>

<style scoped>
.interventions-view {
  padding: 24px;
  background: linear-gradient(180deg, #f5f9fc 0%, #eef7f3 100%);
  min-height: 100vh;
}

.page-header {
  margin-bottom: 24px;
}

.eyebrow {
  margin-bottom: 8px;
  color: #0f766e;
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.page-header h1 {
  color: #0f172a;
  margin-bottom: 8px;
}

.page-header p {
  color: #475569;
  max-width: 62ch;
}

@media (max-width: 768px) {
  .interventions-view {
    padding: 16px;
  }
}
</style>
