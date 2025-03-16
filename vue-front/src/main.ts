import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import { createRouter, createWebHistory } from 'vue-router'
import Home from './views/Home.vue' 
import Interventions from './views/Interventions.vue' 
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
  lang: {
    locales: { fr },
    current: 'fr',
  },
})

// Assurez-vous que cette section est unique et bien configurée
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Home, meta: { requiresAuth: false } },
    { path: '/interventions', component: Interventions, meta: { requiresAuth: false }},
    { path: '/revenues', component: Revenues, meta: { requiresAuth: false } },
    { path: '/dashboard', component:  Dashboard, meta: { requiresAuth: false } },
    { path: '/login', component: Login },
    { path: '/register', component: Register },
    { path: '/logout', component: Logout },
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
