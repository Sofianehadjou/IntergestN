<template>
    <div>
      <canvas ref="pieCanvas"></canvas>
    </div>
  </template>
  
  <script>
  import { Chart, registerables } from 'chart.js';
  
  Chart.register(...registerables);
  
  export default {
    props: {
      chartData: Object,
    },
    mounted() {
      this.createChart();
    },
    methods: {
      createChart() {
        new Chart(this.$refs.pieCanvas, {
          type: 'pie',
          data: this.chartData,
        });
      },
    },
  };
  </script>
  