<template>
  <div class="chart-shell">
    <Line v-if="chartData" :data="chartData" :options="chartOptions" />
    <div v-else class="empty-state">
      <v-icon icon="mdi-chart-line-variant" size="34" />
      <p>Pas encore assez de données pour afficher une évolution.</p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler
} from 'chart.js'

ChartJS.register(Title, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Filler)

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false
    },
    title: {
      display: false
    },
    tooltip: {
      callbacks: {
        label: context => `${context.parsed.y} €`
      }
    }
  },
  scales: {
    x: {
      grid: {
        display: false
      }
    },
    y: {
      beginAtZero: true,
      ticks: {
        callback: value => `${value} €`
      }
    }
  }
}

const chartData = computed(() => {
  if (!props.data.length) {
    return null
  }

  const monthlyTotals = props.data.reduce((accumulator, intervention) => {
    const date = new Date(intervention.date)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    const label = date.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })

    if (!accumulator[key]) {
      accumulator[key] = {
        label,
        total: 0
      }
    }

    accumulator[key].total += Number(intervention.prixIntervention || 0)
    return accumulator
  }, {})

  const entries = Object.entries(monthlyTotals)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-6)

  return {
    labels: entries.map(([, value]) => value.label),
    datasets: [
      {
        label: 'Revenus',
        data: entries.map(([, value]) => value.total),
        borderColor: '#0f766e',
        backgroundColor: 'rgba(15, 118, 110, 0.16)',
        fill: true,
        pointBackgroundColor: '#0f766e',
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.35,
        borderWidth: 3
      }
    ]
  }
})
</script>

<style scoped>
.chart-shell {
  height: 320px;
}

.empty-state {
  height: 100%;
  display: grid;
  place-items: center;
  text-align: center;
  color: #64748b;
}
</style>
