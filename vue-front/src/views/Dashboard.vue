<template>
  <v-container fluid class="dashboard">
    <section class="hero">
      <div>
        <p class="eyebrow">Tableau de bord</p>
        <h1>Bonjour {{ displayName }}, voici ton activité</h1>
        <p class="hero-copy">
          Un point rapide sur le mois en cours, les revenus récents et les
          dernières interventions enregistrées.
        </p>
      </div>

      <div class="hero-actions">
        <v-btn color="primary" size="large" prepend-icon="mdi-plus" @click="toggleForm">
          Nouvelle intervention
        </v-btn>
      </div>
    </section>

    <v-dialog v-model="showForm" max-width="1180">
      <v-card class="dialog-card" rounded="xl" elevation="0">
        <div class="dialog-card__header">
          <div>
            <p class="eyebrow">Ajout rapide</p>
            <h2>Nouvelle intervention</h2>
          </div>
          <v-btn icon="mdi-close" variant="text" @click="showForm = false" />
        </div>

        <Forms @submitted="handleSubmitted" />
      </v-card>
    </v-dialog>

    <v-row class="mt-1">
      <v-col cols="12" md="6" xl="3">
        <KpiCard
          title="Interventions du mois"
          :value="stats.nombre"
          :subtitle="`${totalInterventions} au total`"
          :evolution="variations.nombre"
          icon="mdi-briefcase-outline"
        />
      </v-col>

      <v-col cols="12" md="6" xl="3">
        <KpiCard
          title="Revenus du mois"
          :value="formatCurrency(stats.revenus)"
          :subtitle="`Objectif perso: ${formatCurrency(stats.revenusCible)}`"
          :evolution="variations.revenus"
          icon="mdi-cash-multiple"
        />
      </v-col>

      <v-col cols="12" md="6" xl="3">
        <KpiCard
          title="Panier moyen"
          :value="formatCurrency(moyenne)"
          subtitle="Calculé sur le mois en cours"
          icon="mdi-chart-line-variant"
        />
      </v-col>

      <v-col cols="12" md="6" xl="3">
        <KpiCard
          title="Type dominant"
          :value="typeDominant"
          :subtitle="typeDominantCount ? `${typeDominantCount} intervention(s)` : 'Aucune donnée ce mois-ci'"
          icon="mdi-star-four-points-outline"
        />
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" lg="8">
        <v-card class="dashboard-card" rounded="xl" elevation="0">
          <div class="section-header">
            <div>
              <p class="eyebrow">Tendance</p>
              <h2>Évolution des revenus</h2>
            </div>
            <span class="section-chip">6 derniers mois</span>
          </div>
          <EvolutionMensuelle :data="interventions" />
        </v-card>
      </v-col>

      <v-col cols="12" lg="4">
        <v-card class="dashboard-card" rounded="xl" elevation="0">
          <div class="section-header">
            <div>
              <p class="eyebrow">Répartition</p>
              <h2>Types du mois</h2>
            </div>
          </div>
          <DoughnutChart :chartData="chartData" />
        </v-card>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" lg="7">
        <v-card class="dashboard-card" rounded="xl" elevation="0">
          <LastInterventions :data="interventions" />
        </v-card>
      </v-col>

      <v-col cols="12" lg="5">
        <v-card class="dashboard-card dashboard-card--highlight" rounded="xl" elevation="0">
          <div class="section-header">
            <div>
              <p class="eyebrow">Vue rapide</p>
              <h2>Bilan du mois</h2>
            </div>
          </div>

          <div class="highlight-grid">
            <article>
              <span>Montant cumulé</span>
              <strong>{{ formatCurrency(stats.revenus) }}</strong>
            </article>
            <article>
              <span>Interventions facturées</span>
              <strong>{{ stats.nombre }}</strong>
            </article>
            <article>
              <span>Meilleur type</span>
              <strong>{{ typeDominant }}</strong>
            </article>
            <article>
              <span>Dernière activité</span>
              <strong>{{ latestInterventionDate }}</strong>
            </article>
          </div>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import Forms from '../components/FormIntervention.vue'
import DoughnutChart from '../components/DoughnutChart.vue'
import EvolutionMensuelle from '../components/EvolutionMensuelle.vue'
import LastInterventions from '../components/LastInterventionsCard.vue'
import KpiCard from '../components/KpiCard.vue'
import { api } from '/api.js'

export default {
  name: 'DashboardView',
  components: {
    Forms,
    DoughnutChart,
    EvolutionMensuelle,
    LastInterventions,
    KpiCard
  },

  data() {
    return {
      interventions: [],
      stats: {
        nombre: 0,
        revenus: 0,
        revenusCible: 2500,
        types: {}
      },
      previousMonthStats: {
        nombre: 0,
        revenus: 0
      },
      showForm: false
    }
  },

  async mounted() {
    await this.fetchData()
  },

  computed: {
    totalInterventions() {
      return this.interventions.length
    },

    moyenne() {
      return this.stats.nombre ? this.stats.revenus / this.stats.nombre : 0
    },

    typeDominantEntry() {
      return Object.entries(this.stats.types)
        .sort((a, b) => b[1] - a[1])[0] || ['-', 0]
    },

    typeDominant() {
      return this.typeDominantEntry[0]
    },

    typeDominantCount() {
      return this.typeDominantEntry[1]
    },

    chartData() {
      return {
        labels: Object.keys(this.stats.types),
        datasets: [
          {
            data: Object.values(this.stats.types),
            backgroundColor: ['#0f766e', '#14b8a6', '#f59e0b', '#3b82f6', '#f97316', '#8b5cf6', '#ef4444'],
            borderWidth: 0
          }
        ]
      }
    },

    variations() {
      return {
        nombre: this.formatVariation(this.stats.nombre, this.previousMonthStats.nombre, 'vs mois dernier'),
        revenus: this.formatVariation(this.stats.revenus, this.previousMonthStats.revenus, 'vs mois dernier')
      }
    },

    latestInterventionDate() {
      if (!this.interventions.length) {
        return 'Aucune'
      }

      const latest = this.interventions
        .slice()
        .sort((a, b) => new Date(b.date) - new Date(a.date))[0]

      return new Date(latest.date).toLocaleDateString('fr-FR')
    },

    displayName() {
      const user = this.$store.getters.user

      if (user?.pseudo) {
        return user.pseudo
      }

      if (user?.email) {
        return user.email.split('@')[0]
      }

      return 'Utilisateur'
    }
  },

  methods: {
    toggleForm() {
      this.showForm = !this.showForm
    },

    async handleSubmitted() {
      this.showForm = false
      await this.fetchData()
    },

    async fetchData() {
      const { data } = await api.get('/intervention')
      this.interventions = data
      this.computeStats()
    },

    computeStats() {
      const today = new Date()
      const currentMonth = today.getMonth()
      const currentYear = today.getFullYear()
      const previousMonthDate = new Date(currentYear, currentMonth - 1, 1)
      const previousMonth = previousMonthDate.getMonth()
      const previousMonthYear = previousMonthDate.getFullYear()

      const current = {
        revenus: 0,
        nombre: 0,
        types: {}
      }

      const previous = {
        revenus: 0,
        nombre: 0
      }

      this.interventions.forEach(intervention => {
        const date = new Date(intervention.date)
        const amount = Number(intervention.prixIntervention || 0)

        if (date.getMonth() === currentMonth && date.getFullYear() === currentYear) {
          current.revenus += amount
          current.nombre += 1
          current.types[intervention.typeIntervention] = (current.types[intervention.typeIntervention] || 0) + 1
        }

        if (date.getMonth() === previousMonth && date.getFullYear() === previousMonthYear) {
          previous.revenus += amount
          previous.nombre += 1
        }
      })

      this.stats = {
        ...current,
        revenusCible: 2500
      }
      this.previousMonthStats = previous
    },

    formatCurrency(value) {
      return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR'
      }).format(Number(value || 0))
    },

    formatVariation(currentValue, previousValue, suffix) {
      if (!currentValue && !previousValue) {
        return `0% ${suffix}`
      }

      if (!previousValue) {
        return `+100% ${suffix}`
      }

      const variation = ((currentValue - previousValue) / previousValue) * 100
      const prefix = variation > 0 ? '+' : ''
      return `${prefix}${variation.toFixed(0)}% ${suffix}`
    }
  }
}
</script>

<style scoped>
.dashboard {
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
    radial-gradient(circle at top right, rgba(59, 130, 246, 0.14), transparent 28%),
    linear-gradient(135deg, #ffffff 0%, #f6fbff 56%, #effaf7 100%);
}

.hero-actions {
  display: flex;
  align-items: flex-start;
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

.dashboard-card {
  height: 100%;
  padding: 22px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: #ffffff;
}

.dialog-card {
  padding: 18px;
  background: linear-gradient(180deg, #f8fcff 0%, #ffffff 100%);
}

.dialog-card__header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  margin-bottom: 10px;
}

.dashboard-card--highlight {
  background:
    radial-gradient(circle at top left, rgba(20, 184, 166, 0.16), transparent 30%),
    linear-gradient(180deg, #ffffff 0%, #f3fbf8 100%);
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
  color: #0f766e;
  background: rgba(15, 118, 110, 0.1);
}

.highlight-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.highlight-grid article {
  padding: 18px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.75);
  border: 1px solid rgba(15, 23, 42, 0.06);
}

.highlight-grid span {
  display: block;
  color: #64748b;
  margin-bottom: 8px;
}

.highlight-grid strong {
  color: #0f172a;
  font-size: 1.1rem;
}

@media (max-width: 960px) {
  .dashboard {
    padding: 16px;
  }

  .hero,
  .section-header {
    flex-direction: column;
    align-items: stretch;
  }

  .dashboard-card {
    padding: 18px;
  }
}

@media (max-width: 600px) {
  .highlight-grid {
    grid-template-columns: 1fr;
  }
}
</style>
