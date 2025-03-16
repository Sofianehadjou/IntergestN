<template>
    <div>
      <h2>Logout</h2>
      <button @click="logout">Logout</button>
    </div>
  </template>
  
  <script>
  export default {
    methods: {
      logout() {
        // Déconnexion de l'utilisateur et suppression du token JWT
        // Vous pouvez supprimer le token JWT du store Vuex ou du localStorage
        console.log('Logout');
      }
    }
  };
  </script>
  