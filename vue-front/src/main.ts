import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import Interventions from './views/Interventions.vue'
import Facturation from './views/Facturation.vue'
import Revenues from './views/Revenues.vue'
import Profile from './views/Profile.vue'
import Login from './components/auth/Login.vue'
import Register from './components/auth/Register.vue'
import Logout from './components/auth/Logout.vue'
import store from './store'

import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import Dashboard from './views/Dashboard.vue'

const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'interventionsTheme',
    themes: {
      interventionsTheme: {
        dark: false,
        colors: {
          primary: '#0f766e',
          secondary: '#0f172a',
          accent: '#f59e0b',
          background: '#f4f9fc',
          surface: '#ffffff',
          info: '#0284c7',
          success: '#15803d',
          warning: '#b45309',
          error: '#b91c1c'
        }
      }
    }
  }
})

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: Dashboard, meta: { requiresAuth: true } },
    { path: '/interventions', component: Interventions, meta: { requiresAuth: true } },
    { path: '/revenues', component: Revenues, meta: { requiresAuth: true } },
    { path: '/facturation', component: Facturation, meta: { requiresAuth: true } },
    { path: '/profile', component: Profile, meta: { requiresAuth: true } },
    { path: '/login', component: Login, meta: { guestOnly: true } },
    { path: '/register', component: Register, meta: { guestOnly: true } },
    { path: '/logout', component: Logout, meta: { requiresAuth: true } }
  ]
})

store.dispatch('initializeAuth')

router.beforeEach((to, from, next) => {
  const isAuthenticated = store.getters.isAuthenticated

  if (to.matched.some(record => record.meta.requiresAuth) && !isAuthenticated) {
    next('/login')
    return
  }

  if (to.matched.some(record => record.meta.guestOnly) && isAuthenticated) {
    next('/')
    return
  }

  next()
})

const app = createApp(App)

app.use(router)
app.use(vuetify)
app.use(store)

app.mount('#app')
