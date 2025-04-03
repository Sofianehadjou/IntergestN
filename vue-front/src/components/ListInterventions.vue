<template>
  <div class="container">
    <!-- Sélecteur de Mois -->
    <div class="month-selector">
      <label for="monthSelector">Sélectionnez un mois :</label>
      <select v-model="selectedMonth" @change="filterInterventions" id="monthSelector">
        <option value="">Tous les mois</option>
        <option v-for="(stats, key) in statistiquesParMois" :key="key" :value="key">
          {{ formatMonthKey(key) }}
        </option>
      </select>
    </div>

    <!-- Boutons de téléchargement -->
    <div class="button-container">
      <button @click="downloadCSV" class="download-btn">Télécharger CSV</button>
      <button @click="downloadPDF" class="download-btn pdf">Télécharger PDF</button>
    </div>

    <!-- Tableau des Interventions -->
    <table class="styled-table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Jeton</th>
          <th>Type d'Intervention</th>
          <th>Prix d'Intervention (€)</th>
          <th>Note</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="intervention in sortedInterventions" :key="intervention._id">
          <td>{{ formatDate(intervention.date) }}</td>
          <td>{{ intervention.jeton }}</td>
          <td>{{ intervention.typeIntervention }}</td>
          <td>{{ intervention.prixIntervention }}</td>
          <td>{{ intervention.note }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script>
import axios from 'axios';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export default {
  data() {
    return {
      interventions: [],
      filteredInterventions: [],
      selectedMonth: null,
      statistiquesParMois: {},
    };
  },
  async mounted() {
    try {
      const response = await axios.get('http://localhost:3000/api/intervention');
      this.interventions = response.data;
      this.calculateStats();
      this.filterInterventions();
    } catch (error) {
      console.error('Erreur lors de la récupération des interventions:', error);
    }
  },
  computed: {
    sortedInterventions() {
      return this.filteredInterventions.sort((a, b) => new Date(b.date) - new Date(a.date));
    }
  },
  methods: {
    calculateStats() {
      this.interventions.forEach(intervention => {
        const date = new Date(intervention.date);
        const monthKey = `${date.getMonth() + 1}/${date.getFullYear()}`;
        if (!this.statistiquesParMois[monthKey]) {
          this.statistiquesParMois[monthKey] = { interventions: [], prixTotal: 0, nombreInterventions: 0 };
        }
        this.statistiquesParMois[monthKey].interventions.push(intervention);
        this.statistiquesParMois[monthKey].prixTotal += intervention.prixIntervention;
        this.statistiquesParMois[monthKey].nombreInterventions++;
      });
    },
    filterInterventions() {
      if (this.selectedMonth) {
        this.filteredInterventions = this.statistiquesParMois[this.selectedMonth]?.interventions || [];
      } else {
        this.filteredInterventions = this.interventions;
      }
    },
    formatMonthKey(key) {
      const [month, year] = key.split('/');
      const date = new Date(year, month - 1);
      return date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    },
    formatDate(date) {
      return new Date(date).toLocaleDateString('fr-FR');
    },
    downloadCSV() {
      let csvContent = "Date,Jeton,Type d'Intervention,Prix d'Intervention (€),Note\n";
      
      this.sortedInterventions.forEach(intervention => {
        const row = [
          this.formatDate(intervention.date),
          intervention.jeton,
          intervention.typeIntervention,
          intervention.prixIntervention,
          intervention.note
        ].join(',');
        csvContent += row + "\n";
      });

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.setAttribute('download', 'interventions.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    downloadPDF() {
      const doc = new jsPDF();

      // Définir le titre du document
      doc.setFontSize(18);
      let title = 'Liste des Interventions';
      let fileName = 'interventions';

      if (this.selectedMonth) {
        const formattedMonth = this.formatMonthKey(this.selectedMonth);
        title += ` - ${formattedMonth}`;
        fileName += `_${formattedMonth.replace(/\s/g, '_')}`;
      }

      doc.text(title, 14, 20);

      // Préparer les données du tableau
      const headers = [['Date', 'Jeton', 'Type d\'Intervention', 'Prix (€)', 'Note']];
      const rows = this.sortedInterventions.map(intervention => [
        this.formatDate(intervention.date),
        intervention.jeton,
        intervention.typeIntervention,
        intervention.prixIntervention,
        intervention.note
      ]);

      // Calcul des totaux
      const totalInterventions = this.sortedInterventions.length;
      const totalPrix = this.sortedInterventions.reduce((sum, i) => sum + i.prixIntervention, 0).toFixed(2);

      // Ajouter le tableau au PDF
      doc.autoTable({
        startY: 30,
        head: headers,
        body: rows,
        theme: 'grid',
        styles: { fontSize: 10 },
        headStyles: { fillColor: [0, 152, 121] } // Couleur verte pour les en-têtes
      });

      // Position de la ligne des totaux
      let finalY = doc.autoTable.previous.finalY + 10;

      // Afficher le total des interventions et le total des prix
      doc.setFontSize(12);
      doc.text(`Nombre total d'interventions : ${totalInterventions}`, 14, finalY);
      doc.text(`Somme totale : ${totalPrix} €`, 14, finalY + 10);

      // Télécharger le fichier PDF avec le bon nom
      doc.save(`${fileName}.pdf`);
    }

  },
};
</script>

<style scoped>
.container {
  width: 90%;
  max-width: 1200px;
  margin: 20px auto;
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

/* ✅ Sélecteur de mois */
.month-selector {
  margin-bottom: 20px;
  text-align: center;
}

.month-selector select {
  padding: 10px;
  font-size: 16px;
  border-radius: 5px;
  border: 1px solid #ccc;
  width: 100%;
  max-width: 300px;
}

/* ✅ Boutons en colonne sur mobile */
.button-container {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.download-btn {
  padding: 10px 15px;
  font-size: 16px;
  background-color: #009879;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  flex: 1;
  text-align: center;
}

.download-btn.pdf {
  background-color: #d9534f;
}

.download-btn:hover {
  opacity: 0.8;
}

/* ✅ Tableaux responsive : Ajout du scroll sur mobile */
.styled-table-container {
  overflow-x: auto;
}

.styled-table {
  width: 100%;
  border-collapse: collapse;
  margin: 25px 0;
  font-size: 18px;
  text-align: left;
  min-width: 600px;
}

.styled-table thead tr {
  background-color: #009879;
  color: #ffffff;
  text-align: left;
  font-weight: bold;
}

.styled-table th, .styled-table td {
  padding: 12px 15px;
}

.styled-table tbody tr {
  border-bottom: 1px solid #dddddd;
}

.styled-table tbody tr:nth-of-type(even) {
  background-color: #f3f3f3;
}

.styled-table tbody tr:last-of-type {
  border-bottom: 2px solid #009879;
}

.styled-table tbody tr:hover {
  background-color: #f1f1f1;
}

/* ✅ Adaptation mobile */
@media (max-width: 768px) {
  .container {
    width: 95%;
    padding: 15px;
  }

  .button-container {
    flex-direction: column;
  }

  .download-btn {
    width: 100%;
  }

  .styled-table {
    font-size: 14px;
  }
}

</style>
