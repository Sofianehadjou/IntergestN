<!-- src/components/DoughnutChart.vue -->
<template>
  <div class="chart-container">
    <Doughnut :data="chartData" :options="chartOptions" />
  </div>
</template>

<script setup>
import { Doughnut } from 'vue-chartjs'
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js'
import ChartDataLabels from 'chartjs-plugin-datalabels'

ChartJS.register(ArcElement, Tooltip, Legend, ChartDataLabels)

defineProps({
  chartData: Object
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom'
    },
    datalabels: {
      color: '#fff',
      formatter: (value, context) => {
        const label = context.chart.data.labels[context.dataIndex]
        return `${value}`
      },
      font: {
        weight: 'bold',
        size: 18
      }
    }
  }
}
</script>

<style scoped>
div {
  height: 250px;
}

.chart-container {
  position: relative;
  height: 300px; /* 🔥 TRÈS IMPORTANT */
}
</style>
