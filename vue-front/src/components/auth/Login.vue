<template>
  <div>
    <h2>Connexion</h2>
    <form @submit.prevent="login">
      <div>
        <label for="email">Email:</label>
        <input type="email" id="email" v-model="email" required>
      </div>
      <div>
        <label for="password">Mot de passe:</label>
        <input type="password" id="password" v-model="password" required>
      </div>
      <button type="submit">Se connecter</button>
      <p v-if="error" class="error">{{ error }}</p>
    </form>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  data() {
    return {
      email: '',
      password: '',
      error: ''
    };
  },
  methods: {

    async login() {
      try {
        const response = await axios.post('http://localhost:3000/api/login', {
          email: this.email,
          password: this.password
        });

    
        const token = response.data.token;
        localStorage.setItem('token', token);

        // Vérifiez si l'utilisateur était déjà sur la page de connexion
        console.log(token)
        if (this.$route.path === '/login') {
          // Rediriger vers la page souhaitée après la connexion réussie
          this.$router.push('/');
        } else {
          // Laisser l'utilisateur sur la page actuelle après la connexion réussie
          // ou rediriger vers une page par défaut si nécessaire
          // Par exemple, rediriger vers '/dashboard'
          this.$router.push('/dashboard');
        }
      } catch (error) {
        if (error.response.status === 401) {
          this.error = 'Email ou mot de passe invalide';
        } else {
          this.error = 'Une erreur s\'est produite lors de la connexion';
        }
        console.error('Error logging in:', error);
      }
    } 
  }
  
};
</script>

<style>
.error {
  color: red;
}
</style>
