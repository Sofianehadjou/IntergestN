<template>
  <v-container>
    <h1>Récapitulatif des Activités</h1>
    <Revenues/>
    <Type/>
  </v-container>
</template>

<script>
import Revenues from '../components/PrixIntervention.vue';
import Type from '../components/TypeIntervention.vue';

export default {
  name: 'Home',
  components: {
    Revenues,
    Type
  }
};
</script>
