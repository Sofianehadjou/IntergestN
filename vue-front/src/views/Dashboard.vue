<template>
    <v-container class="container-home">
        <div class="bienvenue">
            <div>
                <h1>Bienvenue dans votre tableau de bord</h1>
            </div>
            <div class="ml-5">
                <!-- Bouton pour afficher le formulaire -->
                <v-btn 
                    color="red" 
                    @click="toggleForm" 
                    size="large"
                    >Ajouter une inter</v-btn>
            </div>
        </div>
        <!-- Formulaire d'ajout d'intervention -->
        <div v-if="showForm">
          <Forms @submitted="fetchData" />  <!-- On passe la méthode fetchData pour la récupérer -->
        </div>

      <!-- Section Récapitulatif -->
        <v-row>
            <v-col  >
                <v-card class="pa-4" variant="outlined" height="250">
                <v-card-title>📅 Statistiques du Mois</v-card-title>
                <v-card-text>
                    <p><strong>Mois :</strong> {{ nomMoisActuel }}</p>
                    <p>
                    <strong>Nombre d'interventions :</strong> 
                    {{ statsMoisActuel.nombreInterventions }} 
                    <span :class="pourcentageInterventions.includes('-') ? 'red' : 'green'">
                        ({{ pourcentageInterventions }})
                    </span>
                    </p>
                    <p>
                      <strong>Total des revenus :</strong> 
                      <span v-if="showRevenue">{{ statsMoisActuel.prixTotal }} €</span>
                      <span v-else>****</span>

                      <v-btn 
                        icon 
                        variant="text" 
                        @click="showRevenue = !showRevenue"
                        class="ml-2"
                      >
                        <v-icon>{{ showRevenue ? 'mdi-eye-off' : 'mdi-eye' }}</v-icon>
                      </v-btn>

                      <span :class="pourcentageRevenus.includes('-') ? 'red' : 'green'">
                        ({{ pourcentageRevenus }})
                      </span>
                    </p>
                </v-card-text>
                </v-card>
            </v-col>

            <v-col cols="12" md="6">
                <v-card class="pa-4" variant="outlined" height="250">
                <v-card-title>📊 Interventions par Type</v-card-title>
                <v-card-text>
                    <BarChart v-if="chartData.labels.length > 0" :chartData="chartData" />
                </v-card-text>
                </v-card>
            </v-col>
        </v-row>

  
      <!-- Graphique de l'évolution des interventions -->
      <v-row>
        <v-col cols="12">
          <v-card class="pa-4" variant="outlined">
            <v-card-title>📈 Évolution des interventions par mois</v-card-title>
            <v-card-text>
              <LineChart v-if="evolutionData.labels.length > 0" :chartData="evolutionData" />
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
  
    </v-container>
  </template>
  
  <script>
  import axios from 'axios';
  import BarChart from '../components/BarChart.vue';
  import LineChart from '../components/LineChart.vue';
  import Forms from '../components/FormIntervention.vue'; // Composant Formulaire
  import { toRaw } from 'vue';  // Importation de la fonction toRaw
  import LastInterventions from '../components/LastInterventionsCard.vue';

  
  import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
  
  ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);
  
  export default {
    name: 'Dashboard',
    components: {
      LastInterventions,
      BarChart,
      LineChart,
      Forms,  // Ajout du composant Formulaire
    },
    data() {
      return {
        interventions: [],
        showRevenue: false, // Par défaut, le total des revenus est invisible
        interventionsParMois: {
          labels: [],
          datasets: [{
            label: 'Interventions par Mois',
            data: [],
            borderColor: 'blue',
            backgroundColor: 'rgba(0, 0, 255, 0.5)',
            fill: false
          }]
        },
        statsMoisActuel: {
          prixTotal: 0,
          nombreInterventions: 0,
          interventionsParType: {}
        },
        evolutionMois: {},
        interventionsParTypeSelectedMonth: {},
        showForm: false // Variable pour afficher/masquer le formulaire
      };
    },
    async mounted() {
      await this.fetchData(); // Appel pour récupérer et traiter les données au montage
    },
    methods: {
      toggleForm() {
        this.showForm = !this.showForm;  // Toggle pour afficher/masquer le formulaire
      },
  
      async fetchData() {
        try {
          const response = await axios.get('http://localhost:3000/api/intervention');
          const interventions = response.data;
          console.log("Données API :", interventions); // Vérification des données reçues
          this.processStats(interventions); // Traitement des données pour les graphiques
        } catch (error) {
          console.error("Erreur lors de la récupération des données :", error);
        }
      },
  
      processStats(interventions) {
        const statsParMois = {};
        const today = new Date();
        const currentMonthKey = `${today.getMonth() + 1}/${today.getFullYear()}`;
  
        interventions.forEach(intervention => {
          const date = new Date(intervention.date);
          const mois = `${date.getMonth() + 1}/${date.getFullYear()}`;
  
          if (!statsParMois[mois]) {
            statsParMois[mois] = {
              prixTotal: 0,
              nombreInterventions: 0,
              interventionsParType: {}
            };
          }
  
          statsParMois[mois].prixTotal += intervention.prixIntervention;
          statsParMois[mois].nombreInterventions++;
  
          const type = intervention.typeIntervention;
          if (!statsParMois[mois].interventionsParType[type]) {
            statsParMois[mois].interventionsParType[type] = 0;
          }
          statsParMois[mois].interventionsParType[type]++;
        });
  
        // Copie brute des données pour éviter le Proxy
        this.statsMoisActuel = toRaw(statsParMois[currentMonthKey]) || { prixTotal: 0, nombreInterventions: 0, interventionsParType: {} };
        this.evolutionMois = toRaw(statsParMois);
  
        console.log('Données pour les graphiques des interventions par mois :', this.evolutionMois); // Vérification des données traitées
      }
    },
  
    computed: {
      chartData() {
        console.log("Données pour les interventions par type : ", this.statsMoisActuel);
        return {
          labels: Object.keys(this.statsMoisActuel.interventionsParType),
          datasets: [
            {
              label: 'Interventions par Type',
              data: Object.values(this.statsMoisActuel.interventionsParType),
              backgroundColor: ['#ff6384', '#36a2eb', '#ffce56', '#4bc0c0']
            }
          ]
        };
      },
  
      evolutionData() {
        console.log("Données pour l'évolution mensuelle : ", this.evolutionMois);
        return {
          labels: Object.keys(this.evolutionMois), // Mois
          datasets: [
            {
              label: 'Nombre d’interventions',
              data: Object.values(this.evolutionMois).map(stats => stats.nombreInterventions), // Nombre d'interventions par mois
              borderColor: '#36a2eb',
              fill: false
            }
          ]
        };
      },
  
      nomMoisActuel() {
        const mois = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
        const today = new Date();
        return `${mois[today.getMonth()]} ${today.getFullYear()}`;
      },

    nomMoisPrecedent() {
        const mois = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
        const today = new Date();
        const lastMonth = new Date(today.setMonth(today.getMonth() - 1));
        return `${mois[lastMonth.getMonth()]} ${lastMonth.getFullYear()}`;
    },

    statsMoisPrecedent() {
        const today = new Date();
        const lastMonthKey = `${today.getMonth()}/${today.getFullYear()}`;
        return this.evolutionMois[lastMonthKey] || { prixTotal: 0, nombreInterventions: 0 };
    },

    pourcentageInterventions() {
        const prev = this.statsMoisPrecedent.nombreInterventions;
        const curr = this.statsMoisActuel.nombreInterventions;
        if (prev === 0) return 'N/A'; // Évite la division par zéro
        return (((curr - prev) / prev) * 100).toFixed(1) + '%';
    },

    pourcentageRevenus() {
        const prev = this.statsMoisPrecedent.prixTotal;
        const curr = this.statsMoisActuel.prixTotal;
        if (prev === 0) return 'N/A'; // Évite la division par zéro
        return (((curr - prev) / prev) * 100).toFixed(1) + '%';
    }, 

    statsJoursPrecedent() {
        const today = new Date();
        const jourActuel = today.getDate(); // Ex: 15 février → on prend du 1 au 15 janvier

        // Mois précédent
        const lastMonth = new Date(today);
        lastMonth.setMonth(lastMonth.getMonth() - 1);
        const lastMonthKey = `${lastMonth.getMonth() + 1}/${lastMonth.getFullYear()}`;

        if (!this.evolutionMois[lastMonthKey]) {
            return { prixTotal: 0, nombreInterventions: 0 };
        }

        // Filtrer les interventions du mois précédent entre le 1 et jourActuel
        let prixTotal = 0;
        let nombreInterventions = 0;

        this.interventions.forEach(intervention => {
            const date = new Date(intervention.date);
            const mois = `${date.getMonth() + 1}/${date.getFullYear()}`;
            if (mois === lastMonthKey && date.getDate() <= jourActuel) {
                prixTotal += intervention.prixIntervention;
                nombreInterventions++;
            }
        });

        return { prixTotal, nombreInterventions };
    },

    pourcentageInterventionsJours() {
        const prev = this.statsJoursPrecedent.nombreInterventions;
        const curr = this.statsMoisActuel.nombreInterventions;
        if (prev === 0) return 'N/A';
        return (((curr - prev) / prev) * 100).toFixed(1) + '%';
    },

    pourcentageRevenusJours() {
        const prev = this.statsJoursPrecedent.prixTotal;
        const curr = this.statsMoisActuel.prixTotal;
        if (prev === 0) return 'N/A';
        return (((curr - prev) / prev) * 100).toFixed(1) + '%';
    },


    }
  };
  </script>
  
<style scoped>

  .container-home{
    height: 100%;
    margin-top:8%;
  }

  .bienvenue {
      display: flex;
      align-items: center;
      padding-bottom: 40px;
  }

  /* Désactiver le flex sur mobile */
@media (max-width: 768px) {
    .bienvenue {
        display: block;
        text-align: center; /* Optionnel : centre le texte */
    }

    .bienvenue div {
        margin-bottom: 15px; /* Ajoute un espacement entre les éléments */
    }
}
    
    h1 {
      font-size: 2rem;
      margin-bottom: 20px;
      line-height: 1;
    }

    .green {
    color: green;
    font-weight: bold;
  }

  .red {
    color: red;
    font-weight: bold;
  }
</style>
  