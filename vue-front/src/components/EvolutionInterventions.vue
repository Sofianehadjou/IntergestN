<template>
  <div>
    <h2 class="text-xl font-bold mb-4">Répartition des interventions sur les 6 derniers mois</h2>
    <Bar v-if="chartData" :data="chartData" :options="chartOptions" />
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import axios from 'axios'
import { Bar } from 'vue-chartjs'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
} from 'chart.js'

import ChartDataLabels from 'chartjs-plugin-datalabels'


ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale, ChartDataLabels)

const chartData = ref(null)

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false
    },
    title: {
      display: true,
      text: 'Interventions sur les 6 derniers mois'
    },
    datalabels: {
      color: '#fff',
      formatter: (value, context) => {
        const label = context.chart.data.labels[context.dataIndex]
        return `${value}`
      },
      font: {
        weight: 'bold',
        size: 12
      }
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: {
        precision: 0
      }
    }
  }
}

const moisFr = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
]

onMounted(async () => {
  try {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
    const response = await axios.get(`${API_BASE_URL}/intervention`)
    const interventions = response.data

    const statsParMois = {}

    interventions.forEach(inter => {
      const date = new Date(inter.date)
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`

      if (!statsParMois[key]) {
        statsParMois[key] = 0
      }

      statsParMois[key] += 1
    })

    // Trie les mois, puis ne garde que les 6 derniers
    const moisTries = Object.keys(statsParMois).sort().slice(-6)

    const labels = moisTries.map(key => {
      const [annee, mois] = key.split('-')
      return `${moisFr[parseInt(mois) - 1]} ${annee}`
    })

    const data = moisTries.map(key => statsParMois[key])

    chartData.value = {
      labels,
      datasets: [
        {
          label: 'Nombre d\'interventions',
          data,
          backgroundColor: ['#7451EB', '#FF5733', '#3697FF', '#F2D533', '#FF90A1',
              '#93F9FF', ]
        }
      ]
    }

  } catch (error) {
    console.error('Erreur lors de la récupération des données :', error)
  }
})
</script>

<style scoped>
div {
  height: 400px;
}
</style>
