<template>
  <div class="facturation">
    <h1>Création de Facture</h1>
    <div class="d-flex">
      <!-- Formulaire de saisie -->
      <FactureForm @update="updateInvoice" :invoiceData="invoiceData" />
  
      <!-- Aperçu de la facture (à capturer pour le PDF) -->
      <div id="pdf-content" class="ml-5 ">
        <FacturePreview :invoiceData="invoiceData" />
      </div>

    </div>
    <!-- Bouton pour générer le PDF -->
    <button class="generate-pdf" @click="generatePDF">Générer PDF</button>
  </div>
</template>

<script>
import FactureForm from "@/components/FactureForm.vue";
import FacturePreview from "@/components/FacturePreview.vue";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export default {
  name: "Facturation",
  components: { FactureForm, FacturePreview },
  data() {
    return {
      invoiceData: {
        invoiceNumber: "F-2025-0024",
        company: {
          name: "Sofiane Hadjou EI",
          firstName: "Sofiane Hadjou",
          email: "sofianehadjou1993@gmail.com",
          phone: "+33760694178",
          address: "458 CRS DE LA LIBERATION, 33400 Talence, France",
          siret: "82222468900049"
        },
        client: {
          name: "ECOTEL",
          address: "3 BOULEVARD CARNOT, 61200 Argentan, France",
          siret: "97784933000013"
        },
        invoiceDate: new Date().toISOString().slice(0, 10),
        paymentDueDate: new Date().toISOString().slice(0, 10),
        lines: [
          {
            designation: "Prestations raccordements fibre optique Orange\ndécembre 2024",
            unit: "unité",
            quantity: 1,
            price: 4522.0
          }
        ],
        paymentConditions: "À la réception"
      }
    };
  },
  computed: {
    totalHT() {
      return this.invoiceData.lines.reduce(
        (sum, line) => sum + line.quantity * line.price,
        0
      );
    }
  },
  methods: {
    updateInvoice(updatedData) {
      this.invoiceData = { ...updatedData };
    },
    generatePDF() {
      // L'élément à capturer
      const element = document.getElementById("pdf-content");
      html2canvas(element, { scale: 2 }).then((canvas) => {
        const imgData = canvas.toDataURL("image/png");
        const pdf = new jsPDF("p", "mm", "a4");
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
        pdf.save("facture.pdf");
      });
    }
  }
};
</script>

<style scoped>
.facturation {
  margin: 20px auto;
  padding: 20px;
  font-family: Arial, sans-serif;
}
.generate-pdf {
  margin-top: 20px;
  padding: 10px 20px;
  cursor: pointer;
  color: #ffff;
  background: #4647B8;
  font-weight: 700;
  font-size:20px;
}
#pdf-content{
  border: 1px solid #ccc;

}
</style>
