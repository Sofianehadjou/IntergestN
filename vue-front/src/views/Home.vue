<template>
  <div class="main-content">
    <h1>Ajout d'interventions</h1>
    <Forms/>
    <BarChart v-if="chartData.labels.length > 0" :chartData="chartData" />
  </div>
</template>

<script>
import Forms from '../components/FormIntervention.vue';
import BarChart from '../components/BarChart.vue';

export default {
  name: 'Home',
  components: {
    Forms, // Enregistrez le composant ici
    BarChart
  },
  data() {
  return {
    selectedMonth: '',
    currentMonthStats: {},
    interventions: [],
    totalPrix: 0,
    nombreInterventions: 0,
    statistiquesParMois: {},
    statsMoisActuel: {
      prixTotal: 0,
      nombreInterventions: 0,
      interventionsParType: {}
    },
    interventionsParTypeSelectedMonth: {} // ✅ Assure-toi que cette ligne est bien présente
  };
}, 
  computed: {
  chartData() {
    if (!this.interventionsParTypeSelectedMonth || Object.keys(this.interventionsParTypeSelectedMonth).length === 0) {
      return {
        labels: [],
        datasets: []
      };
    }

    return {
      labels: Object.keys(this.interventionsParTypeSelectedMonth),
      datasets: [
        {
          label: 'Nombre d’interventions',
          data: Object.values(this.interventionsParTypeSelectedMonth),
          backgroundColor: ['#ff6384', '#36a2eb', '#ffce56', '#4bc0c0']
        }
      ]
    };
  }
}
};
</script>