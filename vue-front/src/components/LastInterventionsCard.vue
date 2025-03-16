<template>
  <v-card outlined class="pa-5">
    <v-card-title class="headline">Les 10 dernières interventions</v-card-title>
    <v-card-text>
      <v-list dense>
        <v-list-item v-for="(intervention, index) in latestInterventions" :key="intervention._id || index">
          <v-list-item-content>
            <v-list-item-title>
              {{ formatDate(intervention.date) }} - {{ intervention.typeIntervention }}
            </v-list-item-title>
            <v-list-item-subtitle>
              Jeton : {{ intervention.jeton }} • Prix : {{ intervention.prixIntervention }} € • Note : {{ intervention.note }}
            </v-list-item-subtitle>
          </v-list-item-content>
        </v-list-item>
      </v-list>
    </v-card-text>
  </v-card>
</template>

<script>
export default {
  name: "LastInterventionsCard",
  props: {
    interventions: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    latestInterventions() {
      const sorted = this.interventions
        .slice()
        .sort((a, b) => new Date(b.date) - new Date(a.date));
      console.log("Nombre d'interventions triées :", sorted.length);
      return sorted.slice(0, 10);
    },
  },
  methods: {
    formatDate(date) {
      return new Date(date).toLocaleDateString("fr-FR");
    },
  },
};
</script>

<style scoped>
/* Styles personnalisés si besoin */
</style>
