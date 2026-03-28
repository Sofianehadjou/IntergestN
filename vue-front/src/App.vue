<template>
  <v-app class="app-shell">
    <v-navigation-drawer
      v-model="drawer"
      :permanent="!isMobile"
      :temporary="isMobile"
      class="app-shell__drawer"
      width="292"
    >
      <div class="brand-block">
        <div class="brand-mark">GI</div>
        <div>
          <p class="brand-eyebrow">Gestion Intervention</p>
          <h2>Suivi pro</h2>
          <p class="brand-copy">Pilotage, revenus et facturation dans une interface unique.</p>
        </div>
      </div>

      <div class="nav-section">
        <p class="nav-section__title">Navigation</p>
        <router-link
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="nav-link"
          @click="handleNavigation"
        >
          <div class="nav-link__inner" :class="{ 'is-active': route.path === item.to }">
            <div class="nav-link__icon">
              <v-icon size="20">{{ item.icon }}</v-icon>
            </div>
            <div class="nav-link__content">
              <strong>{{ item.label }}</strong>
              <span>{{ item.description }}</span>
            </div>
          </div>
        </router-link>
      </div>

      <div class="drawer-footer">
        <div class="drawer-footer__card">
          <span>Vue active</span>
          <strong>{{ currentPage.title }}</strong>
          <small>{{ currentPage.subtitle }}</small>
        </div>
      </div>
    </v-navigation-drawer>

    <v-app-bar flat class="app-shell__bar">
      <v-app-bar-nav-icon v-if="isMobile" @click="drawer = !drawer" />

      <div class="topbar-copy">
        <p class="topbar-copy__eyebrow">{{ currentDateLabel }}</p>
        <h1>{{ currentPage.title }}</h1>
      </div>

      <v-spacer />

      <div class="topbar-actions">
        <v-chip class="topbar-chip" variant="flat">
          {{ currentPage.subtitle }}
        </v-chip>
      </div>
    </v-app-bar>

    <v-main class="app-shell__main">
      <div class="app-shell__background"></div>
      <router-view />
    </v-main>
  </v-app>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const navItems = [
  {
    to: '/',
    label: 'Tableau de bord',
    description: 'Vue d’ensemble de l’activité',
    icon: 'mdi-view-dashboard-outline',
    subtitle: 'KPIs, activité récente et tendances'
  },
  {
    to: '/interventions',
    label: 'Interventions',
    description: 'Historique, filtres et exports',
    icon: 'mdi-clipboard-text-outline',
    subtitle: 'Liste détaillée et suivi opérationnel'
  },
  {
    to: '/revenues',
    label: 'Revenus',
    description: 'Analyse des montants et rentabilité',
    icon: 'mdi-cash-refund',
    subtitle: 'Lecture financière par période'
  },
  {
    to: '/facturation',
    label: 'Facturation',
    description: 'Préparation et aperçu des factures',
    icon: 'mdi-file-document-edit-outline',
    subtitle: 'Création et export des documents'
  }
]

const drawer = ref(true)
const isMobile = ref(window.innerWidth < 960)

const checkScreenSize = () => {
  isMobile.value = window.innerWidth < 960
  drawer.value = !isMobile.value
}

const handleNavigation = () => {
  if (isMobile.value) {
    drawer.value = false
  }
}

const currentPage = computed(() => {
  const page = navItems.find(item => item.to === route.path)
  if (page) {
    return {
      title: page.label,
      subtitle: page.subtitle
    }
  }

  return {
    title: 'Gestion Intervention',
    subtitle: 'Pilotage de l’activité'
  }
})

const currentDateLabel = computed(() =>
  new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  })
)

onMounted(() => {
  checkScreenSize()
  window.addEventListener('resize', checkScreenSize)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkScreenSize)
})
</script>

<style scoped>
.app-shell {
  color: #0f172a;
}

.app-shell__drawer {
  border-right: 1px solid rgba(15, 23, 42, 0.08);
  background:
    radial-gradient(circle at top left, rgba(14, 165, 233, 0.12), transparent 24%),
    linear-gradient(180deg, #ffffff 0%, #f7fbff 100%);
}

.brand-block {
  display: grid;
  grid-template-columns: 56px 1fr;
  gap: 16px;
  align-items: start;
  padding: 26px 22px 18px;
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 18px;
  background: linear-gradient(135deg, #0f766e 0%, #14b8a6 100%);
  color: #ffffff;
  font-weight: 800;
  letter-spacing: 0.06em;
}

.brand-eyebrow,
.nav-section__title,
.topbar-copy__eyebrow {
  color: #0f766e;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.78rem;
  font-weight: 700;
}

.brand-block h2 {
  color: #0f172a;
  margin: 4px 0;
}

.brand-copy {
  color: #64748b;
  line-height: 1.5;
}

.nav-section {
  padding: 10px 16px 0;
}

.nav-section__title {
  margin: 0 10px 12px;
}

.nav-link {
  display: block;
  margin-bottom: 10px;
  text-decoration: none;
  color: inherit;
}

.nav-link__inner {
  display: grid;
  grid-template-columns: 42px 1fr;
  gap: 14px;
  align-items: center;
  padding: 14px;
  border-radius: 18px;
  border: 1px solid transparent;
  transition: transform 0.18s ease, background-color 0.18s ease, border-color 0.18s ease;
}

.nav-link__inner:hover {
  transform: translateX(2px);
  background: rgba(255, 255, 255, 0.78);
  border-color: rgba(15, 23, 42, 0.06);
}

.nav-link__inner.is-active {
  background: linear-gradient(135deg, rgba(15, 118, 110, 0.12) 0%, rgba(20, 184, 166, 0.08) 100%);
  border-color: rgba(15, 118, 110, 0.18);
}

.nav-link__icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 14px;
  background: rgba(15, 118, 110, 0.1);
  color: #0f766e;
}

.nav-link__content {
  min-width: 0;
}

.nav-link__content strong {
  display: block;
  color: #0f172a;
  margin-bottom: 2px;
}

.nav-link__content span {
  color: #64748b;
  font-size: 0.92rem;
}

.drawer-footer {
  margin-top: auto;
  padding: 16px;
}

.drawer-footer__card {
  display: grid;
  gap: 4px;
  padding: 18px;
  border-radius: 20px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: linear-gradient(180deg, #ffffff 0%, #f5fbf8 100%);
}

.drawer-footer__card span,
.drawer-footer__card small {
  color: #64748b;
}

.drawer-footer__card strong {
  color: #0f172a;
}

.app-shell__bar {
  backdrop-filter: blur(12px);
  background: rgba(248, 252, 255, 0.86);
  border-bottom: 1px solid rgba(15, 23, 42, 0.08);
  padding: 0 18px;
}

.topbar-copy h1 {
  font-size: 1.2rem;
  color: #0f172a;
}

.topbar-chip {
  background: rgba(15, 118, 110, 0.1);
  color: #0f766e;
  font-weight: 600;
}

.app-shell__main {
  position: relative;
  min-height: 100vh;
}

.app-shell__background {
  position: fixed;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(circle at top right, rgba(59, 130, 246, 0.08), transparent 22%),
    radial-gradient(circle at bottom left, rgba(20, 184, 166, 0.09), transparent 20%);
}

@media (max-width: 959px) {
  .app-shell__bar {
    padding: 0 10px;
  }

  .topbar-actions {
    display: none;
  }
}
</style>
