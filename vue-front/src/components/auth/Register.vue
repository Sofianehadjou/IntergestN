<template>
  <div>
    <h2>Inscription</h2>
    <form @submit.prevent="register">
      <div>
        <label for="email">Email:</label>
        <input type="email" v-model="email" id="email" required>
      </div>
      <div>
        <label for="password">Mot de passe:</label>
        <input type="password" v-model="password" id="password" required>
      </div>
      <button type="submit">S'inscrire</button>
    </form>
    <div v-if="error" class="error">{{ error }}</div>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  data() {
    return {
      email: '',
      password: '',
      error: null
    };
  },
  methods: {
    async register() {
      try {
        // Effectuer une requête HTTP POST vers l'endpoint /api/signup avec les données d'inscription
        const response = await axios.post('http://localhost:3000/api/signup', {
          email: this.email,
          password: this.password
        });
        // Si l'inscription réussit, afficher un message de succès ou rediriger l'utilisateur vers une autre page
        console.log(response.data.message);
        // Redirection vers une autre page après l'inscription réussie
        this.$router.push('/login');
      } catch (error) {
        // En cas d'erreur lors de l'inscription, afficher le message d'erreur retourné par le serveur
        this.error = error.response.data.error;
        console.error('Error registering user:', error);
      }
    }
  }
};
</script>

<style scoped>
/* Styles CSS spécifiques à ce composant */
</style>
