<template>
  <v-container>
    <v-row>
      <v-col 
      cols="12" 
      md="6" 
      >
      <!-- Card pour le total des revenus du mois actuel et le nombre d'interventions -->
      <v-card 
      variant="outlined" 
      class="pa-5" 
      height="300"
      >
      <v-card-title>Statistiques pour {{ nomMoisActuel }}</v-card-title>
      <p><strong>Total des revenus :</strong> {{ statsMoisActuel.prixTotal }} €</p>
      <p><strong>Nombre d'interventions :</strong> {{ statsMoisActuel.nombreInterventions }}</p>
      
      <!-- Affichage des interventions par type pour le mois actuel -->
      <div v-for="(count, type) in statsMoisActuel.interventionsParType" :key="type">
        <p><strong>{{ type }} :</strong> {{ count }} interventions</p>
      </div>
    </v-card>
  </v-col>
  
  <v-col 
  cols="12" 
  md="6" 
  >
  <!-- Card pour sélectionner le mois et afficher les statistiques -->
  <v-card 
  variant="outlined" 
  class="pa-5" 
  height="300"
  >
  <v-card-title>
    <label for="monthSelector"><v-icon>mdi-calendar-month</v-icon></label>
    <select v-model="selectedMonth" @change="filterInterventionsByMonth">
      <option value="">Tous les mois</option>
      <option v-for="(value, key) in statistiquesParMois" :key="key" :value="key">
        {{ key }}
      </option>
    </select>
  </v-card-title>
  
  <!-- Statistiques du mois choisi -->
  <div v-if="selectedMonth">
    
    <div>
      <p><strong>Total des interventions :</strong> {{ currentMonthStats.nombreInterventions }}</p>
      <p>Total des prix : {{ currentMonthStats.prixTotal }} €</p>
      
      <!-- Affichage des interventions par type pour le mois sélectionné -->
      <div v-for="(count, type) in interventionsParTypeSelectedMonth" :key="type">
        <p>{{ type }} : {{ count }} interventions</p>
      </div>
    </div>
  </div>
  
  <!-- Affichage des statistiques globales si aucun mois n'est sélectionné -->
  <div class="summary" v-if="!selectedMonth">
    <p><strong>Nombre d'Interventions :</strong> <span>{{ nombreInterventions }}</span></p>
    <p><strong>Total Prix :</strong> <span>{{ totalPrix }} €</span></p>
    <!-- Affichage des interventions par type pour le mois sélectionné -->
    <div v-for="(count, type) in interventionsParTypeSelectedMonth" :key="type">
      <p><strong>{{ type }} :</strong> {{ count }} interventions</p>
    </div>
  </div>
</v-card>
</v-col>
</v-row>
</v-container>
</template>

<script>
import axios from 'axios';
import VueApexCharts from "vue3-apexcharts";
import { api } from '/api.js'; 
	
	export default {
		
		components: {
			apexchart: VueApexCharts,
		},

  data() {
			return {
				selectedMonth: '', // Mois sélectionné par l'utilisateur
				currentMonthStats: {},
				interventions: [],
				totalPrix: 0,
				nombreInterventions: 0,
				statistiquesParMois: {},
				statsMoisActuel: {
					prixTotal: 0,
					nombreInterventions: 0,
					interventionsParType: {},
				},
				interventionsParTypeSelectedMonth: {}, // Pour stocker les interventions par type pour le mois sélectionné
			};
		},
  
  async mounted() {
    try {

      const API_BASE_URL = import.meta.env.LOCAL_API_BASE_URL;

      const response = await api.get('/intervention');
      this.interventions = response.data;
      this.processInterventions();
      this.calculateCurrentMonthStats();
    } catch (error) {
      console.error('Erreur lors de la récupération des interventions:', error);
    }
  },
  
  methods: {
    processInterventions() {
      const statistiquesParMois = {};
      this.interventions.forEach(intervention => {
        const date = new Date(intervention.date);
        const mois = `${date.getMonth() + 1}/${date.getFullYear()}`;
        
        if (!statistiquesParMois[mois]) {
          statistiquesParMois[mois] = {
            interventions: [],
            prixTotal: 0,
            nombreInterventions: 0,
          };
        }
        
        statistiquesParMois[mois].interventions.push(intervention);
        statistiquesParMois[mois].prixTotal += intervention.prixIntervention;
        statistiquesParMois[mois].nombreInterventions++;
      });
      
      this.statistiquesParMois = statistiquesParMois;
      this.calculateStats();
    },
    
    calculateStats() {
      this.totalPrix = this.interventions.reduce((total, intervention) => total + intervention.prixIntervention, 0);
      this.nombreInterventions = this.interventions.length;
    },
    
    filterInterventionsByMonth() {
      if (this.selectedMonth && this.statistiquesParMois[this.selectedMonth]) {
        this.currentMonthStats = this.statistiquesParMois[this.selectedMonth];
        this.calculateInterventionsParTypeForSelectedMonth();
      } else {
        this.currentMonthStats = {};
        this.interventionsParTypeSelectedMonth = {};
      }
    },
    
    calculateCurrentMonthStats() {
      const today = new Date();
      const currentMonthKey = `${today.getMonth() + 1}/${today.getFullYear()}`;
      
      if (this.statistiquesParMois[currentMonthKey]) {
        const stats = this.statistiquesParMois[currentMonthKey];
        this.statsMoisActuel.prixTotal = stats.prixTotal;
        this.statsMoisActuel.nombreInterventions = stats.nombreInterventions;
        
        const interventionsParType = {};
        stats.interventions.forEach(intervention => {
          const { typeIntervention } = intervention;
          if (!interventionsParType[typeIntervention]) {
            interventionsParType[typeIntervention] = 0;
          }
          interventionsParType[typeIntervention]++;
        });
        
        this.statsMoisActuel.interventionsParType = interventionsParType;
      } else {
        this.statsMoisActuel = { prixTotal: 0, nombreInterventions: 0, interventionsParType: {} };
      }
    },
    
    calculateInterventionsParTypeForSelectedMonth() {
      if (this.selectedMonth && this.statistiquesParMois[this.selectedMonth]) {
        const stats = this.statistiquesParMois[this.selectedMonth];
        const interventionsParType = {};
        
        stats.interventions.forEach(intervention => {
          const { typeIntervention } = intervention;
          if (!interventionsParType[typeIntervention]) {
            interventionsParType[typeIntervention] = 0;
          }
          interventionsParType[typeIntervention]++;
        });
        
        this.interventionsParTypeSelectedMonth = interventionsParType;
      } else {
        this.interventionsParTypeSelectedMonth = {};
      }
    },
  },
  
  computed: {
    nomMoisActuel() {
      const mois = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
      const aujourdhui = new Date();
      return `${mois[aujourdhui.getMonth()]} ${aujourdhui.getFullYear()}`;
    },
  },
};
</script>

<style>
.card {
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 20px;
  margin: 20px 0;
}

.card > h3{
  text-decoration: underline  #7328ff;
}

</style>
