<template>
  <v-container fluid class="d-flex justify-center align-center">
    <v-card 
      class="pa-5 elevation-3" 
      width="450" 
      height="500" 
      variant="outlined"
    >
      <v-card-title class="text-center text-h5 font-weight-bold">
        Ajouter une Intervention
      </v-card-title>

      <v-form 
        class="form" 
        @submit.prevent="submitIntervention"
        
      >
          <v-text-field 
            v-model="jeton" 
            label="Jeton"
            required
            variant="outlined"
            density="compact">
          </v-text-field>
                  
          <v-text-field
            v-model="date"
            label="Date"
            readonly
            required
            variant="outlined"
            density="compact"
            @click="showDatePicker = true"
          >
          </v-text-field>

          <v-dialog v-model="showDatePicker" :return-value.sync="date" class="dialog">
            <v-date-picker
              v-model="date"
              @update:modelValue="onDateSelected"
              show-current="true"
              landscape="true"
              color="primary"
            />
          </v-dialog>
                          
          <v-text-field 
            v-model="prixIntervention" 
            label="Prix de l'intervention"
            required
            density="compact"
            variant="outlined">
          </v-text-field>
                
          <v-select
            v-model="typeIntervention" 
            label="Type d'intervention"
            :items="['Aérien', 'Façade', 'Chambre', 'Immeuble', 'PLP', 'SAV', 'PSER']"
            density="compact"
            variant="outlined">
          </v-select>

          <v-text-field 
            v-model="note" 
            label="Note"
            variant="outlined">
          </v-text-field>

          <v-btn type="submit" color="primary">Envoyer</v-btn>
        </v-form>
    </v-card>
    
    

    <v-card 
      v-if="derniereIntervention"
      class="ma-4 pa-3 elevation-2" 
      width="450" 
      variant="outlined" 
      height="500"
    >

      <v-card-title class="text-h6 font-weight-bold">Dernière Intervention</v-card-title>
      <v-card-text>
        <p><strong>Jeton :</strong> {{ derniereIntervention.jeton }}</p>
        <p><strong>Date :</strong> {{ derniereIntervention.date }}</p>
        <p><strong>Prix :</strong> {{ derniereIntervention.prixIntervention }} €</p>
        <p><strong>Type :</strong> {{ derniereIntervention.typeIntervention }}</p>
        <p><strong>Note :</strong> {{ derniereIntervention.note }}</p>
      </v-card-text>
    </v-card>
  </v-container>
</template>
 
<script>
import axios from 'axios';
import { ref } from 'vue';
import { VDatePicker } from 'vuetify/labs/VDatePicker'; // Importez le composant ici
import { format } from 'date-fns';


export default {

  components: {
    VDatePicker,
  },

  data() {
    return {
      jeton: '',
      date: '',
      prixIntervention: '',
      typeIntervention: '',
      note: '',
      showDatePicker: false,
      derniereIntervention: null, // Ajout de la variable pour stocker la dernière intervention
    };
  },

  computed: {

    formattedDate() {
      if (this.date) {
        return this.$vuetify.date.formatDate(this.date, 'dd/MM/yyyy');
      }
      return '';
    },

    isLoggedIn() {
      return this.$store.getters.isAuthenticated;
    }

  },

  methods: {
    async submitIntervention() {
      try {
        const response = await axios.post('http://localhost:3000/api/intervention', {
          jeton: this.jeton,
          date: this.date,
          prixIntervention: this.prixIntervention,
          typeIntervention: this.typeIntervention,
          note: this.note
        });

        if (response.status === 201) {
          alert('Données envoyées avec succès !');
          this.derniereIntervention = {  // Créer un objet avec les détails de la dernière intervention
            jeton: this.jeton,
            date: this.date,
            prixIntervention: this.prixIntervention,
            typeIntervention: this.typeIntervention,
            note: this.note
          };
          this.resetForm(); // Réinitialiser le formulaire
        } else {
          alert('Erreur lors de l\'envoi des données.');
        }
      } catch (error) {
        alert('Erreur lors de la requête POST: ' + error);
      }
    },

    onDateChange() {
      this.date = value // Met à jour la valeur de l'input avec la date sélectionnée
      this.showDatePicker = false // Ferme automatiquement le v-date-picker
      
      if (this.date) {
        this.date = format(this.date, 'dd/MM/yyyy');
      } else {
        this.formattedDate = '';
      }
    },
    

    resetForm() {
      // Réinitialiser les valeurs du formulaire
      this.jeton = '';
      this.date = '';
      this.prixIntervention = '';
      this.typeIntervention = '';
      this.note = '';
    },

    logout() {
      this.$store.dispatch('logoutUser');
      // Rediriger vers la page d'accueil ou une autre page après la déconnexion
    }
  
  }
};
</script>

<style>

.dialog{
  max-height: calc(100% - 48px);
  width: 0; 
  max-width: calc(100% - 48px); 
  margin: 24px;

  
}
</style>