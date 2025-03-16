<template>
  <div class="main-content">
    <h1>Toutes les interventions</h1>
    <Interventions/>
  </div>
</template>

<script>
import Interventions from '../components/ListInterventions.vue';

export default {
  name: 'Home',
  components: {
    Interventions // Enregistrez le composant ici
  }
};
</script>

<style>
.v-container.fill-height {
    align-items: center;
    display: flex
;
    flex-wrap: wrap;
}
</style>