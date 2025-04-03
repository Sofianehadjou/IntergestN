<template>
    <div class="facture-form">
      <h2>Informations Entreprise (Vendeur)</h2>
      <p><strong>{{ invoiceData.company.name }}</strong></p>
      <p>{{ invoiceData.company.firstName }}</p>
      <p>{{ invoiceData.company.email }}</p>
      <p>{{ invoiceData.company.phone }}</p>
      <p>{{ invoiceData.company.address }}</p>
      <p>N° SIRET : {{ invoiceData.company.siret }}</p>
      
      <h2>Informations Client (Acheteur)</h2>
      <label>Nom du client :</label>
      <input type="text" v-model="localData.client.name" placeholder="Nom du client" />
      <label>Adresse du client :</label>
      <input type="text" v-model="localData.client.address" placeholder="Adresse du client" />
      <label>Téléphone du client :</label>
      <input type="text" v-model="localData.client.phone" placeholder="Téléphone" />
      
      <h2>Informations de la Facture</h2>
      <label>Numéro de facture :</label>
      <input type="text" v-model="localData.invoiceNumber" placeholder="F-2025-0024" />
      <label>Date d'émission :</label>
      <input type="date" v-model="localData.invoiceDate" />
      <label>Date d'exigibilité du paiement :</label>
      <input type="date" v-model="localData.paymentDueDate" />
      
      <h2>Lignes de Facturation</h2>
      <table>
        <thead>
          <tr>
            <th>Désignation</th>
            <th>Unité</th>
            <th>Quantité</th>
            <th>Prix unitaire</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(line, index) in localData.lines" :key="index">
            <td>
              <textarea v-model="line.designation" placeholder="Désignation et description"></textarea>
            </td>
            <td>
              <input type="text" v-model="line.unit" placeholder="Unité" />
            </td>
            <td>
              <input type="number" v-model.number="line.quantity" min="0" />
            </td>
            <td>
              <input type="number" v-model.number="line.price" min="0" step="0.01" />
            </td>
            <td>
              <button @click="removeLine(index)">Supprimer</button>
            </td>
          </tr>
        </tbody>
      </table>
      <button @click="addLine">Ajouter une ligne</button>
      
      <h2>Conditions de paiement</h2>
      <input type="text" v-model="localData.paymentConditions" placeholder="Ex: À la réception" />
      
      <button class="update-btn" @click="emitUpdate">Mettre à jour la facture</button>
    </div>
  </template>
  
  <script>
  export default {
    name: "FactureForm",
    props: {
      invoiceData: {
        type: Object,
        required: true
      }
    },
    data() {
      return {
        localData: JSON.parse(JSON.stringify(this.invoiceData))
      };
    },
    methods: {
      addLine() {
        this.localData.lines.push({ designation: "", unit: "", quantity: 1, price: 0 });
      },
      removeLine(index) {
        this.localData.lines.splice(index, 1);
      },
      emitUpdate() {
        this.$emit("update", this.localData);
      }
    },
    watch: {
      invoiceData: {
        handler(newVal) {
          this.localData = JSON.parse(JSON.stringify(newVal));
        },
        deep: true
      }
    }
  };
  </script>
  
  <style scoped>
  .facture-form {
    margin-bottom: 20px;
    padding: 10px;
    border: 1px solid #ddd;
  }
  label {
    display: block;
    margin-top: 10px;
  }
  input[type="text"],
  input[type="date"],
  input[type="number"],
  textarea {
    width: 100%;
    padding: 6px;
    margin: 4px 0;
    box-sizing: border-box;
  }
  textarea {
    resize: vertical;
    height: 60px;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 10px;
  }
  table, th, td {
    border: 1px solid #ccc;
  }
  th, td {
    padding: 8px;
    text-align: left;
  }
  button {
    margin: 5px 0;
    padding: 6px 12px;
    cursor: pointer;
  }
  .update-btn {
    background-color: #007BFF;
    color: white;
    border: none;
  }
  </style>
  