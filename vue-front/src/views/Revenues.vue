<template>
  <v-container fluid class="revenues-view">
    <section class="hero">
      <div>
        <p class="eyebrow">Revenus</p>
        <h1>Analyse financière des interventions</h1>
        <p class="hero-copy">
          Suis tes revenus par période, compare les types d’intervention les plus
          rentables et garde une vue claire sur ton activité.
        </p>
      </div>

      <div class="hero-filter">
        <v-select
          v-model="selectedMonth"
          label="Période"
          :items="monthOptions"
          item-title="label"
          item-value="value"
          variant="outlined"
          density="comfortable"
          prepend-inner-icon="mdi-calendar-month"
          clearable
          hide-details
        />
      </div>
    </section>

    <v-row>
      <v-col cols="12" md="6" xl="3">
        <KpiCard
          title="Revenu total"
          :value="formatCurrency(selectedStats.revenue)"
          :subtitle="selectedMonthLabel || 'Toutes les périodes'"
          icon="mdi-cash-multiple"
        />
      </v-col>

      <v-col cols="12" md="6" xl="3">
        <KpiCard
          title="Interventions"
          :value="selectedStats.count"
          :subtitle="`${globalStats.count} au total`"
          icon="mdi-briefcase-outline"
        />
      </v-col>

      <v-col cols="12" md="6" xl="3">
        <KpiCard
          title="Panier moyen"
          :value="formatCurrency(selectedStats.average)"
          subtitle="Montant moyen par intervention"
          icon="mdi-chart-line-variant"
        />
      </v-col>

      <v-col cols="12" md="6" xl="3">
        <KpiCard
          title="Type le plus rentable"
          :value="bestType.label"
          :subtitle="bestType.revenue ? formatCurrency(bestType.revenue) : 'Aucune donnée'"
          icon="mdi-trophy-outline"
        />
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" lg="8">
        <v-card class="page-card" rounded="xl" elevation="0">
          <div class="section-header">
            <div>
              <p class="eyebrow">Tendance</p>
              <h2>Évolution mensuelle</h2>
            </div>
            <span class="section-chip">6 derniers mois</span>
          </div>
          <EvolutionMensuelle :data="interventions" />
        </v-card>
      </v-col>

      <v-col cols="12" lg="4">
        <v-card class="page-card" rounded="xl" elevation="0">
          <div class="section-header">
            <div>
              <p class="eyebrow">Répartition</p>
              <h2>Poids des types</h2>
            </div>
          </div>
          <DoughnutChart :chartData="chartData" />
        </v-card>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" lg="7">
        <v-card class="page-card" rounded="xl" elevation="0">
          <div class="section-header">
            <div>
              <p class="eyebrow">Classement</p>
              <h2>Types d’intervention les plus rentables</h2>
            </div>
          </div>

          <div v-if="!rankedTypes.length" class="empty-state">
            <v-icon icon="mdi-finance" size="34" />
            <p>Aucune donnée disponible pour cette période.</p>
          </div>

          <div v-else class="rank-list">
            <article v-for="type in rankedTypes" :key="type.label" class="rank-item">
              <div class="rank-item__title">
                <strong>{{ type.label }}</strong>
                <span>{{ type.count }} intervention(s)</span>
              </div>
              <div class="rank-item__values">
                <strong>{{ formatCurrency(type.revenue) }}</strong>
                <small>Moyenne: {{ formatCurrency(type.average) }}</small>
              </div>
            </article>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" lg="5">
        <v-card class="page-card page-card--highlight" rounded="xl" elevation="0">
          <div class="section-header">
            <div>
              <p class="eyebrow">Synthèse</p>
              <h2>Période sélectionnée</h2>
            </div>
          </div>

          <div class="summary-grid">
            <article>
              <span>Période</span>
              <strong>{{ selectedMonthLabel || 'Toutes les périodes' }}</strong>
            </article>
            <article>
              <span>Montant cumulé</span>
              <strong>{{ formatCurrency(selectedStats.revenue) }}</strong>
            </article>
            <article>
              <span>Interventions</span>
              <strong>{{ selectedStats.count }}</strong>
            </article>
            <article>
              <span>Dernière activité</span>
              <strong>{{ latestDate }}</strong>
            </article>
          </div>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import DoughnutChart from '../components/DoughnutChart.vue'
import EvolutionMensuelle from '../components/EvolutionMensuelle.vue'
import KpiCard from '../components/KpiCard.vue'
import { api } from '/api.js'

export default {
  name: 'RevenuesView',
  components: {
    DoughnutChart,
    EvolutionMensuelle,
    KpiCard
  },
  data() {
    return {
      interventions: [],
      selectedMonth: null
    }
  },
  async mounted() {
    await this.fetchInterventions()
  },
  computed: {
    monthOptions() {
      const months = new Map()

      this.interventions.forEach(intervention => {
        const date = new Date(intervention.date)
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`

        if (!months.has(key)) {
          months.set(key, date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }))
        }
      })

      return [
        { label: 'Toutes les périodes', value: null },
        ...Array.from(months.entries())
          .sort((a, b) => b[0].localeCompare(a[0]))
          .map(([value, label]) => ({ value, label }))
      ]
    },

    selectedMonthLabel() {
      return this.monthOptions.find(option => option.value === this.selectedMonth)?.label || ''
    },

    selectedInterventions() {
      if (!this.selectedMonth) {
        return this.interventions
      }

      return this.interventions.filter(intervention => {
        const date = new Date(intervention.date)
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        return key === this.selectedMonth
      })
    },

    globalStats() {
      return this.buildStats(this.interventions)
    },

    selectedStats() {
      return this.buildStats(this.selectedInterventions)
    },

    rankedTypes() {
      return Object.entries(this.selectedStats.types)
        .map(([label, value]) => ({
          label,
          revenue: value.revenue,
          count: value.count,
          average: value.count ? value.revenue / value.count : 0
        }))
        .sort((a, b) => b.revenue - a.revenue)
    },

    bestType() {
      return this.rankedTypes[0] || { label: '-', revenue: 0 }
    },

    chartData() {
      return {
        labels: this.rankedTypes.map(type => type.label),
        datasets: [
          {
            data: this.rankedTypes.map(type => type.revenue),
            backgroundColor: ['#0f766e', '#14b8a6', '#3b82f6', '#f59e0b', '#f97316', '#8b5cf6', '#ef4444'],
            borderWidth: 0
          }
        ]
      }
    },

    latestDate() {
      if (!this.selectedInterventions.length) {
        return 'Aucune'
      }

      const latest = this.selectedInterventions
        .slice()
        .sort((a, b) => new Date(b.date) - new Date(a.date))[0]

      return new Date(latest.date).toLocaleDateString('fr-FR')
    }
  },
  methods: {
    async fetchInterventions() {
      const { data } = await api.get('/intervention')
      this.interventions = data
    },

    buildStats(list) {
      const revenue = list.reduce((sum, intervention) => sum + Number(intervention.prixIntervention || 0), 0)
      const count = list.length
      const types = list.reduce((accumulator, intervention) => {
        const key = intervention.typeIntervention
        if (!accumulator[key]) {
          accumulator[key] = { revenue: 0, count: 0 }
        }

        accumulator[key].revenue += Number(intervention.prixIntervention || 0)
        accumulator[key].count += 1
        return accumulator
      }, {})

      return {
        revenue,
        count,
        average: count ? revenue / count : 0,
        types
      }
    },

    formatCurrency(value) {
      return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR'
      }).format(Number(value || 0))
    }
  }
}
</script>

<style scoped>
.revenues-view {
  padding: 24px;
  min-height: 100vh;
  background: linear-gradient(180deg, #f5f9fc 0%, #eef7f3 100%);
}

.hero {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  padding: 28px;
  margin-bottom: 24px;
  border-radius: 28px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background:
    radial-gradient(circle at top right, rgba(245, 158, 11, 0.15), transparent 28%),
    linear-gradient(135deg, #ffffff 0%, #fffaf1 48%, #f2fbf8 100%);
}

.hero-filter {
  min-width: 280px;
}

.eyebrow {
  margin-bottom: 8px;
  color: #0f766e;
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.hero h1,
.section-header h2 {
  color: #0f172a;
  margin-bottom: 8px;
}

.hero-copy {
  color: #475569;
  max-width: 58ch;
}

.page-card {
  height: 100%;
  padding: 22px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: #ffffff;
}

.page-card--highlight {
  background:
    radial-gradient(circle at top left, rgba(245, 158, 11, 0.14), transparent 30%),
    linear-gradient(180deg, #ffffff 0%, #fffaf4 100%);
}

.section-header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  margin-bottom: 18px;
}

.section-chip {
  padding: 8px 12px;
  border-radius: 999px;
  font-size: 0.9rem;
  color: #9a6700;
  background: rgba(245, 158, 11, 0.12);
}

.rank-list {
  display: grid;
  gap: 14px;
}

.rank-item {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  padding: 16px;
  border-radius: 18px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: #f8fafc;
}

.rank-item__title span,
.rank-item__values small,
.summary-grid span {
  color: #64748b;
}

.rank-item__title strong,
.rank-item__values strong,
.summary-grid strong {
  color: #0f172a;
}

.rank-item__title,
.rank-item__values {
  display: grid;
  gap: 4px;
}

.rank-item__values {
  text-align: right;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.summary-grid article {
  padding: 18px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid rgba(15, 23, 42, 0.06);
}

.summary-grid span {
  display: block;
  margin-bottom: 8px;
}

.empty-state {
  min-height: 220px;
  display: grid;
  place-items: center;
  gap: 12px;
  text-align: center;
  color: #64748b;
}

@media (max-width: 960px) {
  .revenues-view {
    padding: 16px;
  }

  .hero,
  .section-header,
  .rank-item {
    flex-direction: column;
    align-items: stretch;
  }

  .hero-filter {
    min-width: 0;
    width: 100%;
  }

  .page-card {
    padding: 18px;
  }

  .rank-item__values {
    text-align: left;
  }
}

@media (max-width: 600px) {
  .summary-grid {
    grid-template-columns: 1fr;
  }
}
</style>
