<template>
  <v-container>
    <v-row>
      <v-col 
      cols="12" 
      md="6"   
      >
      <v-card 
      variant="outlined" 
      class="pa-5" 
      height="300"
      >
      <div v-for="(count, type) in interventionsParType" :key="type">
        <p>{{ type }}: {{ count }} interventions</p>
      </div>
    </v-card>
  </v-col>
</v-row>
</v-container>
</template>

<script>
import axios from 'axios';
import { api } from '/api.js'; // Importer l'instance axios

export default {
  data() {
    return {
      interventionsParType: {},
    };
  },
  mounted() {
    this.fetchInterventions();
  },
  methods: {
    fetchInterventions() {
      api.get('/intervention')
      .then(response => {
        const interventions = response.data;
        const interventionsParType = {};
        
        interventions.forEach(intervention => {
          const type = intervention.typeIntervention;
          if (interventionsParType[type]) {
            interventionsParType[type]++;
          } else {
            interventionsParType[type] = 1;
          }
        });
        
        this.interventionsParType = interventionsParType;
      })
      .catch(error => {
        console.error("Erreur :", error.message);
      });
    },
  },
};
</script>
