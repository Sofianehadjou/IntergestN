<template>
  <v-container fluid class="facturation-view">
    <section class="hero">
      <div>
        <p class="eyebrow">Facturation</p>
        <h1>Créer une facture client</h1>
        <p class="hero-copy">
          Prépare la facture, contrôle l’aperçu avant envoi et exporte un PDF
          propre directement depuis l’application.
        </p>
      </div>

      <div class="hero-actions">
        <v-btn color="primary" size="large" prepend-icon="mdi-file-pdf-box" @click="generatePDF">
          Générer le PDF
        </v-btn>
      </div>
    </section>

    <div class="stats-grid">
      <article class="stat-card">
        <span>Numéro</span>
        <strong>{{ invoiceData.invoiceNumber }}</strong>
      </article>
      <article class="stat-card">
        <span>Total HT</span>
        <strong>{{ formatCurrency(totalHT) }}</strong>
      </article>
      <article class="stat-card">
        <span>Lignes</span>
        <strong>{{ invoiceData.lines.length }}</strong>
      </article>
      <article class="stat-card">
        <span>Client</span>
        <strong>{{ invoiceData.client.name || 'À renseigner' }}</strong>
      </article>
    </div>

    <div class="layout-grid">
      <div class="left-panel">
        <FactureForm :invoiceData="invoiceData" @update="updateInvoice" />
      </div>

      <div class="right-panel">
        <div class="preview-shell">
          <div class="preview-shell__header">
            <div>
              <p class="eyebrow">Aperçu</p>
              <h2>Document prêt à exporter</h2>
            </div>
            <v-chip variant="flat" class="preview-chip">Format A4</v-chip>
          </div>

          <div id="pdf-content" class="pdf-content">
            <FacturePreview :invoiceData="invoiceData" />
          </div>
        </div>
      </div>
    </div>

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3200">
      {{ snackbar.text }}
    </v-snackbar>
  </v-container>
</template>

<script>
import FactureForm from '@/components/FactureForm.vue'
import FacturePreview from '@/components/FacturePreview.vue'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

const today = new Date()
const currentYear = today.getFullYear()

export default {
  name: 'FacturationView',
  components: {
    FactureForm,
    FacturePreview
  },
  data() {
    return {
      invoiceData: {
        invoiceNumber: `F-${currentYear}-${String(today.getMonth() + 1).padStart(2, '0')}01`,
        company: {
          name: 'Sofiane Hadjou EI',
          firstName: 'Sofiane Hadjou',
          email: 'sofianehadjou1993@gmail.com',
          phone: '+33760694178',
          address: '458 CRS DE LA LIBERATION, 33400 Talence, France',
          siret: '82222468900049'
        },
        client: {
          name: '',
          address: '',
          siret: ''
        },
        invoiceDate: today.toISOString().slice(0, 10),
        paymentDueDate: today.toISOString().slice(0, 10),
        lines: [
          {
            designation: 'Prestations raccordements fibre optique',
            unit: 'unité',
            quantity: 1,
            price: 0
          }
        ],
        paymentConditions: 'À la réception'
      },
      snackbar: {
        show: false,
        text: '',
        color: 'success'
      }
    }
  },
  computed: {
    totalHT() {
      return this.invoiceData.lines.reduce((sum, line) => sum + Number(line.quantity || 0) * Number(line.price || 0), 0)
    }
  },
  methods: {
    updateInvoice(updatedData) {
      this.invoiceData = { ...updatedData }
    },
    formatCurrency(value) {
      return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR'
      }).format(Number(value || 0))
    },
    async generatePDF() {
      const element = document.getElementById('pdf-content')
      if (!element) {
        this.showMessage("Impossible de trouver l'aperçu de la facture.", 'error')
        return
      }

      try {
        const canvas = await html2canvas(element, {
          scale: 2,
          backgroundColor: '#ffffff',
          useCORS: true
        })

        const imgData = canvas.toDataURL('image/png')
        const pdf = new jsPDF('p', 'mm', 'a4')
        const pageWidth = pdf.internal.pageSize.getWidth()
        const pageHeight = pdf.internal.pageSize.getHeight()
        const margin = 8
        const maxWidth = pageWidth - margin * 2
        const maxHeight = pageHeight - margin * 2
        const contentRatio = canvas.width / canvas.height
        let renderWidth = maxWidth
        let renderHeight = renderWidth / contentRatio

        if (renderHeight > maxHeight) {
          renderHeight = maxHeight
          renderWidth = renderHeight * contentRatio
        }

        const offsetX = (pageWidth - renderWidth) / 2
        const offsetY = (pageHeight - renderHeight) / 2

        pdf.addImage(imgData, 'PNG', offsetX, offsetY, renderWidth, renderHeight)
        pdf.save(`${this.invoiceData.invoiceNumber || 'facture'}.pdf`)
        this.showMessage('PDF généré avec succès')
      } catch (error) {
        console.error(error)
        this.showMessage('Erreur lors de la génération du PDF', 'error')
      }
    },
    showMessage(text, color = 'success') {
      this.snackbar = {
        show: true,
        text,
        color
      }
    }
  }
}
</script>

<style scoped>
.facturation-view {
  padding: 24px;
  min-height: 100vh;
  background: linear-gradient(180deg, #f5f9fc 0%, #eef7f3 100%);
}

.hero {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  padding: 28px;
  margin-bottom: 24px;
  border-radius: 28px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background:
    radial-gradient(circle at top right, rgba(20, 184, 166, 0.14), transparent 28%),
    linear-gradient(135deg, #ffffff 0%, #f8fcff 50%, #eefaf6 100%);
}

.eyebrow {
  margin-bottom: 8px;
  color: #0f766e;
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.hero h1,
.preview-shell__header h2 {
  color: #0f172a;
  margin-bottom: 8px;
}

.hero-copy {
  color: #475569;
  max-width: 58ch;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  padding: 20px;
  border-radius: 20px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
}

.stat-card span {
  display: block;
  color: #64748b;
  margin-bottom: 10px;
}

.stat-card strong {
  color: #0f172a;
  font-size: 1.25rem;
}

.layout-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(420px, 0.92fr);
  gap: 22px;
  align-items: start;
}

.left-panel,
.preview-shell {
  border-radius: 26px;
}

.preview-shell {
  position: sticky;
  top: 88px;
  padding: 22px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(10px);
}

.preview-shell__header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  margin-bottom: 18px;
}

.preview-chip {
  background: rgba(15, 118, 110, 0.1);
  color: #0f766e;
}

.pdf-content {
  overflow: auto;
  padding: 8px;
  border-radius: 22px;
  background: linear-gradient(180deg, #edf4f8 0%, #f7fbfd 100%);
}

@media (max-width: 1200px) {
  .layout-grid {
    grid-template-columns: 1fr;
  }

  .preview-shell {
    position: static;
  }
}

@media (max-width: 960px) {
  .facturation-view {
    padding: 16px;
  }

  .hero,
  .preview-shell__header {
    flex-direction: column;
    align-items: stretch;
  }

  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .preview-shell {
    padding: 18px;
  }
}

@media (max-width: 600px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
