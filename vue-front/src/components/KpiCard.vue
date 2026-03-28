<template>
  <v-card class="kpi-card" rounded="xl" elevation="0">
    <div class="kpi-card__top">
      <div class="kpi-card__icon">
        <v-icon size="20">{{ icon }}</v-icon>
      </div>
      <div>
        <p class="kpi-card__label">{{ title }}</p>
        <h3 class="kpi-card__value">{{ value }}</h3>
      </div>
    </div>

    <p v-if="subtitle" class="kpi-card__subtitle">{{ subtitle }}</p>

    <div v-if="evolution" class="kpi-card__evolution" :class="evolutionClass">
      <v-icon size="16">{{ evolutionIcon }}</v-icon>
      <span>{{ evolution }}</span>
    </div>
  </v-card>
</template>

<script>
export default {
  name: 'KpiCard',
  props: {
    title: {
      type: String,
      required: true
    },
    value: {
      type: [String, Number],
      required: true
    },
    icon: {
      type: String,
      default: 'mdi-chart-box-outline'
    },
    evolution: {
      type: String,
      default: ''
    },
    subtitle: {
      type: String,
      default: ''
    }
  },
  computed: {
    isNegative() {
      return this.evolution.includes('-')
    },
    evolutionClass() {
      return this.isNegative ? 'is-negative' : 'is-positive'
    },
    evolutionIcon() {
      return this.isNegative ? 'mdi-trending-down' : 'mdi-trending-up'
    }
  }
}
</script>

<style scoped>
.kpi-card {
  height: 100%;
  padding: 20px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
}

.kpi-card__top {
  display: flex;
  align-items: center;
  gap: 14px;
}

.kpi-card__icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 14px;
  color: #0f766e;
  background: rgba(15, 118, 110, 0.12);
}

.kpi-card__label {
  color: #64748b;
  margin-bottom: 4px;
}

.kpi-card__value {
  color: #0f172a;
  font-size: 1.55rem;
  line-height: 1.2;
}

.kpi-card__subtitle {
  margin-top: 14px;
  color: #475569;
}

.kpi-card__evolution {
  margin-top: 14px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: 999px;
  font-weight: 600;
  font-size: 0.9rem;
}

.is-positive {
  color: #15803d;
  background: rgba(34, 197, 94, 0.12);
}

.is-negative {
  color: #b91c1c;
  background: rgba(239, 68, 68, 0.12);
}
</style>
