import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import { createRouter, createWebHistory } from 'vue-router'
import Home from './views/Home.vue' 
import Interventions from './views/Interventions.vue' 
import Facturation from './views/Facturation.vue' 
import Revenues from './views/Revenues.vue' 
import Login from './components/auth/Login.vue';
import Register from './components/auth/Register.vue';
import Logout from './components/auth/Logout.vue';
import fr from 'date-fns/locale/fr'; // Importez le format de date français

import store from './store';



// Vuetify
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

// Assurez-vous que cette section est unique et bien configurée
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Dashboard, meta: { requiresAuth: false } },
    { path: '/interventions', component: Interventions, meta: { requiresAuth: false }},
    { path: '/revenues', component: Revenues, meta: { requiresAuth: false } },
    { path: '/facturation', component:  Facturation, meta: { requiresAuth: false } },
    { path: '/login', component: Login, meta: { requiresAuth: false } },
    { path: '/register', component: Register, meta: { requiresAuth: false } },
    { path: '/logout', component: Logout, meta: { requiresAuth: false } },
    { path: '/logout', component: Logout, meta: { requiresAuth: false } },

    // Ajoutez d'autres routes ici au besoin
  ],
})

router.beforeEach((to, from, next) => {
  // Vérifier si la route nécessite une authentification
  if (to.matched.some(record => record.meta.requiresAuth)) {
    // Vérifier si l'utilisateur est authentifié en utilisant le store Vuex
    const isAuthenticated = store.getters.isAuthenticated;
    // Vérifier si l'utilisateur est déjà sur la page de connexion
    const isLoginPage = to.path === '/login';
    if (!isAuthenticated && !isLoginPage) {
      // Rediriger vers la page de connexion si l'utilisateur n'est pas authentifié
      next('/login');
    } else {
      // Continuer vers la route protégée si l'utilisateur est authentifié
      next();
    }
  } else {
    // Si la route ne nécessite pas d'authentification, continuer normalement
    next();
  }
});





const app = createApp(App)

app.use(router)
app.use(vuetify)
app.use(store)

app.mount('#app')
