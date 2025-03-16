import { createRouter, createWebHistory } from 'vue-router';
import Home from '../views/Home.vue';
import Interventions from '../views/Interventions.vue';
import Revenues from '../views/Revenues.vue';
import Login from '../components/auth/Login.vue';
import Register from '../components/auth/Register.vue';
import Logout from '../components/auth/Logout.vue';


const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: { requiresAuth: true } // Cette route nécessite une authentification
  },
  {
    path: '/interventions',
    name: 'Interventions',
    component: () => import('../views/Interventions.vue')
    meta: { requiresAuth: true } // Cette route nécessite une authentification
  },
  {
    path: '/revenues',
    name: 'Revenues',
    component: () => import('../views/Revenues.vue')
    meta: { requiresAuth: true } // Cette route nécessite une authentification
  },
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/register',
    name: 'Register',
    component: Register
  },
  {
    path: '/logout',
    name: 'Logout',
    component: Logout,
    meta: { requiresAuth: true } // Cette route nécessite une authentification
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});


// Middleware pour protéger les routes nécessitant une authentification
router.beforeEach((to, from, next) => {
  // Vérifier si la route nécessite une authentification
  if (to.matched.some(record => record.meta.requiresAuth)) {
    // Vérifier si l'utilisateur est authentifié
    const isAuthenticated = /* vérifiez si l'utilisateur est authentifié */;
    if (!isAuthenticated) {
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


export default router;
