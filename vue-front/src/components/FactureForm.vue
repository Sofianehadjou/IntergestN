<template>
  <div class="invoice-page">
    <div class="invoice-form">
      <section class="form-section">
        <div class="section-heading">
          <p class="eyebrow">Vendeur</p>
          <h2>Informations entreprise</h2>
        </div>
  
        <div class="readonly-card">
          <strong>{{ localData.company.name }}</strong>
          <p>{{ localData.company.firstName }}</p>
          <p>{{ localData.company.email }}</p>
          <p>{{ localData.company.phone }}</p>
          <p>{{ localData.company.address }}</p>
          <p>SIRET : {{ localData.company.siret }}</p>
        </div>
      </section>
  
      <section class="form-section">
        <div class="section-heading">
          <p class="eyebrow">Client</p>
          <h2>Coordonnées du client</h2>
        </div>
  
        <v-row>
          <v-col cols="12">
            <v-text-field v-model="localData.client.name" label="Nom du client" variant="outlined" density="comfortable" />
          </v-col>
          <v-col cols="12">
            <v-textarea
              v-model="localData.client.address"
              label="Adresse du client"
              variant="outlined"
              rows="3"
              auto-grow
            />
          </v-col>
          <v-col cols="12">
            <v-text-field v-model="localData.client.siret" label="SIRET du client" variant="outlined" density="comfortable" />
          </v-col>
        </v-row>
      </section>
  
      <section class="form-section">
        <div class="section-heading">
          <p class="eyebrow">Facture</p>
          <h2>Informations générales</h2>
        </div>
  
        <v-row>
          <v-col cols="12" md="4">
            <v-text-field v-model="localData.invoiceNumber" label="Numéro de facture" variant="outlined" density="comfortable" />
          </v-col>
          <v-col cols="12" md="4">
            <v-text-field v-model="localData.invoiceDate" label="Date d'émission" type="date" variant="outlined" density="comfortable" />
          </v-col>
          <v-col cols="12" md="4">
            <v-text-field v-model="localData.paymentDueDate" label="Date d'exigibilité" type="date" variant="outlined" density="comfortable" />
          </v-col>
        </v-row>
      </section>
  
      <section class="form-section">
        <div class="section-heading section-heading--with-action">
          <div>
            <p class="eyebrow">Prestations</p>
            <h2>Lignes de facturation</h2>
          </div>
          <v-btn color="primary" variant="tonal" prepend-icon="mdi-plus" @click="addLine">
            Ajouter une ligne
          </v-btn>
        </div>
  
        <div class="lines-list">
          <article v-for="(line, index) in localData.lines" :key="index" class="line-card">
            <div class="line-card__header">
              <strong>Ligne {{ index + 1 }}</strong>
              <v-btn
                icon="mdi-delete-outline"
                size="small"
                variant="text"
                color="error"
                @click="removeLine(index)"
              />
            </div>
  
            <v-row>
              <v-col cols="12">
                <v-textarea
                  v-model="line.designation"
                  label="Désignation et description"
                  variant="outlined"
                  rows="3"
                  auto-grow
                />
              </v-col>
              <v-col cols="12" md="4">
                <v-text-field v-model="line.unit" label="Unité" variant="outlined" density="comfortable" />
              </v-col>
              <v-col cols="12" md="4">
                <v-text-field
                  v-model.number="line.quantity"
                  label="Quantité"
                  type="number"
                  min="0"
                  variant="outlined"
                  density="comfortable"
                />
              </v-col>
              <v-col cols="12" md="4">
                <v-text-field
                  v-model.number="line.price"
                  label="Prix unitaire HT"
                  type="number"
                  min="0"
                  step="0.01"
                  suffix="€"
                  variant="outlined"
                  density="comfortable"
                />
              </v-col>
            </v-row>
  
            <div class="line-card__total">
              Montant HT : <strong>{{ formatCurrency((line.quantity || 0) * (line.price || 0)) }}</strong>
            </div>
          </article>
        </div>
      </section>
  
      <section class="form-section">
        <div class="section-heading">
          <p class="eyebrow">Paiement</p>
          <h2>Conditions</h2>
        </div>
  
        <v-text-field
          v-model="localData.paymentConditions"
          label="Conditions de paiement"
          variant="outlined"
          density="comfortable"
        />
      </section>
    </div>
  </div>
</template>

<script>
export default {
  name: 'FactureForm',
  props: {
    invoiceData: {
      type: Object,
      required: true
    }
  },
  emits: ['update'],
  data() {
    return {
      localData: JSON.parse(JSON.stringify(this.invoiceData))
    }
  },
  watch: {
    localData: {
      handler(newValue) {
        this.$emit('update', JSON.parse(JSON.stringify(newValue)))
      },
      deep: true
    }
  },
  methods: {
    addLine() {
      this.localData.lines.push({
        designation: '',
        unit: 'unité',
        quantity: 1,
        price: 0
      })
    },
    removeLine(index) {
      if (this.localData.lines.length === 1) {
        this.localData.lines.splice(0, 1, {
          designation: '',
          unit: 'unité',
          quantity: 1,
          price: 0
        })
        return
      }

      this.localData.lines.splice(index, 1)
    },
    formatCurrency(value) {
      return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR'
      }).format(Number(value || 0))
    }
  }
}
</script>

<style scoped>
.invoice-page {
  width: 100%;
  max-width: 210mm;
  margin: 0 auto;
  padding: 12mm;
  background: white;
  box-sizing: border-box;
}

.invoice-form {
  display: grid;
  gap: 16px;
  width: 100%;
}

.form-section {
  padding: 16px;
  border-radius: 12px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: #ffffff;
  box-sizing: border-box;
}

.section-heading {
  margin-bottom: 14px;
}

.section-heading--with-action {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
}

.eyebrow {
  margin-bottom: 8px;
  color: #0f766e;
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.section-heading h2 {
  color: #0f172a;
}

.readonly-card {
  padding: 14px;
  border-radius: 12px;
  background: linear-gradient(180deg, #f8fafc 0%, #ffffff 100%);
  border: 1px solid rgba(15, 23, 42, 0.08);
  color: #475569;
}

.readonly-card strong {
  display: block;
  color: #0f172a;
  margin-bottom: 6px;
}

.lines-list {
  display: grid;
  gap: 12px;
}

.line-card {
  padding: 14px;
  border-radius: 12px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: #f8fafc;
}

.line-card__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.line-card__total {
  color: #475569;
  font-weight: 600;
}

.line-card__total strong {
  color: #0f172a;
}

@media (max-width: 768px) {
  .invoice-page {
    padding: 16px;
  }

  .form-section {
    padding: 18px;
    border-radius: 16px;
  }

  .section-heading--with-action {
    flex-direction: column;
    align-items: stretch;
  }
}

/* MODE IMPRESSION / PDF */
@media print {
  .invoice-page {
    max-width: 100%;
    width: 100%;
    margin: 0;
    padding: 0;
  }

  .invoice-form {
    gap: 10px;
  }

  .form-section,
  .line-card,
  .readonly-card {
    border-radius: 0;
    box-shadow: none;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .section-heading--with-action .v-btn,
  .line-card__header .v-btn {
    display: none !important;
  }
}
</style>
