<script>
import { Bar } from "vue-chartjs";

export default {
  components: { Bar },
  props: {
    chartData: {
      type: Object,
      required: true,
      default: () => ({
        labels: [],
        datasets: []
      })
    },
    chartOptions: {
      type: Object,
      required: false,
      default: () => ({
        responsive: true,
        maintainAspectRatio: false
      })
    }
  }
};
</script>

<template>
  <div>
    <Bar v-if="chartData.labels.length > 0" :data="chartData" :options="chartOptions" />
    <p v-else>Aucune donnée disponible</p>
  </div>
</template>
