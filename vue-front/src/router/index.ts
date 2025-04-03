import { createRouter, createWebHashHistory } from 'vue-router'; // Vérifie bien cette ligne
import Home from '../views/Home.vue';
import Login from '../components/auth/Login.vue';
import Register from '../components/auth/Register.vue';
import Logout from '../components/auth/Logout.vue';


const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home,
  },
  {
    path: '/interventions',
    name: 'Interventions',
    component: () => import('../views/Interventions.vue')
  },
  {
    path: '/revenues',
    name: 'Revenues',
    component: () => import('../views/Revenues.vue')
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
  },
  {
    path: '/facturation',
    name: 'Facturation',
    component: () => import('@/views/Facturation.vue'),
  }
];

const router = createRouter({
  history: createWebHashHistory(), 
  routes: [
    { path: '/', component: () => import('@/views/Home.vue') },
    { path: '/interventions', component: () => import('@/views/Interventions.vue') },
    { path: '/revenues', component: () => import('@/views/Revenues.vue') },
    { path: '/facturation', component: () => import('@/views/Facturation.vue') }
  ],
});


export default router;
