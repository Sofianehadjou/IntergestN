<template>
  <div class="latest-card">
    <div class="latest-card__header">
      <div>
        <p class="eyebrow">Activité récente</p>
        <h3>Les 6 dernières interventions</h3>
      </div>
    </div>

    <div v-if="!latestInterventions.length" class="empty-state">
      <v-icon icon="mdi-timer-sand-empty" size="34" />
      <p>Aucune intervention récente à afficher.</p>
    </div>

    <div v-else class="latest-list">
      <article
        v-for="(intervention, index) in latestInterventions"
        :key="intervention._id || index"
        class="latest-item"
      >
        <div class="latest-item__date">
          <strong>{{ formatDay(intervention.date) }}</strong>
          <span>{{ formatMonth(intervention.date) }}</span>
        </div>

        <div class="latest-item__content">
          <div class="latest-item__top">
            <strong>{{ intervention.typeIntervention }}</strong>
            <span>{{ formatCurrency(intervention.prixIntervention) }}</span>
          </div>
          <p>Jeton #{{ intervention.jeton }}</p>
          <small>{{ intervention.note || 'Aucune note' }}</small>
        </div>
      </article>
    </div>
  </div>
</template>

<script>
export default {
  name: 'LastInterventionsCard',
  props: {
    data: {
      type: Array,
      default: () => []
    }
  },
  computed: {
    latestInterventions() {
      return this.data
        .slice()
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 6)
    }
  },
  methods: {
    formatDay(date) {
      return new Date(date).toLocaleDateString('fr-FR', { day: '2-digit' })
    },
    formatMonth(date) {
      return new Date(date).toLocaleDateString('fr-FR', { month: 'short' })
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
.latest-card {
  height: 100%;
}

.latest-card__header {
  margin-bottom: 18px;
}

.eyebrow {
  margin-bottom: 8px;
  color: #0f766e;
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.latest-card__header h3 {
  color: #0f172a;
}

.latest-list {
  display: grid;
  gap: 14px;
}

.latest-item {
  display: grid;
  grid-template-columns: 76px 1fr;
  gap: 14px;
  padding: 14px;
  border-radius: 18px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: #f8fafc;
}

.latest-item__date {
  display: grid;
  place-items: center;
  align-content: center;
  padding: 10px;
  border-radius: 16px;
  background: #ffffff;
  color: #0f172a;
}

.latest-item__date strong {
  font-size: 1.2rem;
  line-height: 1;
}

.latest-item__date span {
  color: #64748b;
  text-transform: capitalize;
}

.latest-item__content {
  min-width: 0;
}

.latest-item__top {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  color: #0f172a;
  margin-bottom: 6px;
}

.latest-item__content p {
  color: #475569;
  margin-bottom: 4px;
}

.latest-item__content small {
  color: #64748b;
}

.empty-state {
  min-height: 180px;
  display: grid;
  place-items: center;
  text-align: center;
  color: #64748b;
}

@media (max-width: 600px) {
  .latest-item {
    grid-template-columns: 1fr;
  }

  .latest-item__top {
    flex-direction: column;
    gap: 4px;
  }
}
</style>
