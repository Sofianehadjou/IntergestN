<template>
    <div class="facture-preview">
      <div class="header">
        <div class="left-section">
          <h1>Facture</h1>
          <p class="mt-1 "><strong>N° {{ invoiceData.invoiceNumber }}</strong></p>

          <div class="mt-5">
              <h2>{{ invoiceData.company.name }}</h2>
              <p>{{ invoiceData.company.firstName }}</p>
              <p>{{ invoiceData.company.email }}</p>
              <p>{{ invoiceData.company.phone }}</p>
              <p>{{ invoiceData.company.address }}</p>
              <p>N° SIRET : {{ invoiceData.company.siret }}</p>
          </div>
        </div>
        <div class="right-section mt-15">
          <p><strong>{{ invoiceData.client.name }}</strong></p>
          <p>{{ invoiceData.client.address }}</p>
          <p>N° SIRET : {{ invoiceData.client.siret }}</p>
        </div>
      </div>
      <div class="dates">
        <p><strong>Date d'émission :</strong> {{ invoiceData.invoiceDate }}</p>
        <p><strong>Date d'exigibilité :</strong> {{ invoiceData.paymentDueDate }}</p>
      </div>
      <div class="table-section">
        <table>
          <thead class="thead">
            <tr>
              <th>#</th>
              <th>Désignation et description</th>
              <th>Unité</th>
              <th>Quantité</th>
              <th>Prix unitaire</th>
              <th>Montant HT</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(line, index) in invoiceData.lines" :key="index">
              <td>{{ index + 1 }}</td>
              <td>{{ line.designation }}</td>
              <td>{{ line.unit }}</td>
              <td>{{ line.quantity }}</td>
              <td>{{ line.price.toFixed(2) }} €</td>
              <td>{{ (line.quantity * line.price).toFixed(2) }} €</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colspan="5" class="total-label">Total HT</td>
              <td>{{ totalHT.toFixed(2) }} €</td>
            </tr>
          </tfoot>
        </table>

        <div class="mt-5">
            <p><strong>Conditions de paiement :</strong> {{ invoiceData.paymentConditions }}</p>
            <p>AUTOLIQUIDATION DE TVA</p>
        </div>
      </div>
      <div class="footer mt-15">
        <p>1/1</p>
      </div>
    </div>
  </template>
  
  <script>
  export default {
    name: "FacturePreview",
    props: {
      invoiceData: {
        type: Object,
        required: true
      }
    },
    computed: {
      totalHT() {
        return this.invoiceData.lines.reduce((sum, line) => {
          return sum + line.quantity * line.price;
        }, 0);
      }
    }
  };
  </script>
  
  <style scoped>
  .facture-preview {
    padding: 20px;
    margin-top: 20px;
    font-size: 14PX;
    font-family: ROBOTO, Arial, sans-serif;
    color: rgb(37, 56, 94);
    line-height: 16px;
  }
  .header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 10px;
}
.left-section {
    width: 50%;
}

.left-section > h1 {
    font-weight: 700;
      color: #4647B8;

  }
  .right-section {
    width: 45%;
    text-align: left;
  }
  .dates {
    margin-bottom: 10px;
  }
  .table-section table {
    width: 100%;
    border-collapse: collapse;
  }
  .table-section th,
  .table-section td {
      padding: 8px;
      text-align: left;
      border-top: 2px solid #f3f1f1;
    }
    .table-section th {
      border: 2px solid #ffffff;
    color: aliceblue;
    background-color:#4647B8!important ;

  }


  .total-label {
    text-align: right;
    font-weight: bold;
    padding-right: 10px;
  }
  .footer {
    margin-top: 10px;
    text-align: center;
  }
  </style>
  