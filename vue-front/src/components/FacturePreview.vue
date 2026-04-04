<template>
  <div class="invoice-preview">
    <div class="invoice-preview__top">
      <div>
        <p class="invoice-preview__eyebrow">Document commercial</p>
        <h1>Facture</h1>
        <p class="invoice-preview__number">N° {{ invoiceData.invoiceNumber }}</p>
      </div>
      <div class="invoice-preview__status">
        <span>Émise le</span>
        <strong>{{ formatDate(invoiceData.invoiceDate) }}</strong>
      </div>
    </div>

    <div class="invoice-preview__parties">
      <section>
        <p class="section-label">Émetteur</p>
        <strong>{{ invoiceData.company.name }}</strong>
        <p>{{ invoiceData.company.firstName }}</p>
        <p>{{ invoiceData.company.email }}</p>
        <p>{{ invoiceData.company.phone }}</p>
        <p>{{ invoiceData.company.address }}</p>
        <p>SIRET : {{ invoiceData.company.siret }}</p>
      </section>

      <section>
        <p class="section-label">Client</p>
        <strong>{{ invoiceData.client.name || 'Nom du client' }}</strong>
        <p>{{ invoiceData.client.address || 'Adresse du client' }}</p>
        <p v-if="invoiceData.client.siret">SIRET : {{ invoiceData.client.siret }}</p>
      </section>
    </div>

    <div class="invoice-preview__meta">
      <div>
        <span>Date d'émission</span>
        <strong>{{ formatDate(invoiceData.invoiceDate) }}</strong>
      </div>
      <div>
        <span>Date d'exigibilité</span>
        <strong>{{ formatDate(invoiceData.paymentDueDate) }}</strong>
      </div>
      <div>
        <span>Conditions</span>
        <strong>{{ invoiceData.paymentConditions || 'À définir' }}</strong>
      </div>
    </div>

    <table class="invoice-table">
      <thead>
        <tr>
          <th>#</th>
          <th>Désignation</th>
          <th>Unité</th>
          <th>Qté</th>
          <th>PU HT</th>
          <th>Total HT</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(line, index) in normalizedLines" :key="index">
          <td>{{ index + 1 }}</td>
          <td class="designation">{{ line.designation }}</td>
          <td>{{ line.unit }}</td>
          <td>{{ line.quantity }}</td>
          <td>{{ formatCurrency(line.price) }}</td>
          <td>{{ formatCurrency(line.quantity * line.price) }}</td>
        </tr>
      </tbody>
      <tfoot>
        <tr>
          <td colspan="5" class="total-label">Total HT</td>
          <td>{{ formatCurrency(totalHT) }}</td>
        </tr>
      </tfoot>
    </table>

    <div class="invoice-preview__footer">
      <div>
        <p class="section-label">Mentions</p>
        <p>AUTOLIQUIDATION DE TVA</p>
      </div>
      <div class="invoice-preview__total">
        <span>Total à payer</span>
        <strong>{{ formatCurrency(totalHT) }}</strong>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'FacturePreview',
  props: {
    invoiceData: {
      type: Object,
      required: true
    }
  },
  computed: {
    normalizedLines() {
      return this.invoiceData.lines.map(line => ({
        designation: line.designation || 'Prestation à compléter',
        unit: line.unit || 'unité',
        quantity: Number(line.quantity || 0),
        price: Number(line.price || 0)
      }))
    },
    totalHT() {
      return this.normalizedLines.reduce((sum, line) => sum + line.quantity * line.price, 0)
    }
  },
  methods: {
    formatDate(value) {
      if (!value) {
        return '-'
      }

      return new Date(value).toLocaleDateString('fr-FR')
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
.invoice-preview {
  width: 100%;
  max-width: 210mm;
  min-height: 297mm;
  padding: 12mm;
  margin: 0 auto;
  background: #ffffff;
  color: #0f172a;
  box-sizing: border-box;
  font-family: "Avenir Next", "Segoe UI", Arial, sans-serif;
  display: flex;
  flex-direction: column;
}

.invoice-preview__top,
.invoice-preview__parties,
.invoice-preview__meta,
.invoice-preview__footer {
  display: flex;
  justify-content: space-between;
  gap: 24px;
}

.invoice-preview__top {
  align-items: flex-start;
  margin-bottom: 22px;
}

.invoice-preview__eyebrow,
.section-label {
  margin-bottom: 8px;
  color: #0f766e;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.76rem;
  font-weight: 700;
}

.invoice-preview h1 {
  font-size: 2.15rem;
  margin-bottom: 6px;
}

.invoice-preview__number {
  color: #475569;
  font-weight: 600;
}

.invoice-preview__status {
  padding: 16px 18px;
  border-radius: 20px;
  background: #f8fafc;
  border: 1px solid rgba(15, 23, 42, 0.08);
}

.invoice-preview__status span,
.invoice-preview__meta span,
.invoice-preview__footer span {
  display: block;
  color: #64748b;
  margin-bottom: 6px;
}

.invoice-preview__parties {
  margin-bottom: 18px;
}

.invoice-preview__parties section {
  flex: 1;
  padding: 16px;
  border-radius: 22px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: #fbfdff;
}

.invoice-preview__parties strong {
  display: block;
  margin-bottom: 8px;
}

.invoice-preview__meta {
  margin-bottom: 18px;
}

.invoice-preview__meta > div {
  flex: 1;
  padding: 14px 16px;
  border-radius: 18px;
  background: #f8fafc;
}

.invoice-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 18px;
  table-layout: fixed;
}

.invoice-table th,
.invoice-table td {
  padding: 11px 10px;
  border-bottom: 1px solid #e2e8f0;
  text-align: left;
  vertical-align: top;
  font-size: 0.9rem;
}

.invoice-table th {
  background: #0f766e;
  color: #ffffff;
  border-bottom: none;
  font-size: 0.82rem;
}

.designation {
  white-space: pre-line;
  width: 38%;
}

.total-label {
  text-align: right;
  font-weight: 700;
}

.invoice-preview__footer {
  align-items: flex-end;
  margin-top: auto;
}

.invoice-preview__total {
  padding: 18px 22px;
  border-radius: 20px;
  background: linear-gradient(135deg, rgba(15, 118, 110, 0.1), rgba(20, 184, 166, 0.08));
  border: 1px solid rgba(15, 118, 110, 0.16);
  text-align: right;
}

.invoice-preview__total strong {
  font-size: 1.35rem;
}

@media (max-width: 1100px) {
  .invoice-preview {
    width: 100%;
    height: auto;
    min-height: auto;
    padding: 24px;
    overflow: visible;
  }

  .invoice-preview__top,
  .invoice-preview__parties,
  .invoice-preview__meta,
  .invoice-preview__footer {
    flex-direction: column;
  }
}
</style>
