// models/intervention.js
const mongoose = require('mongoose');

// Définition du schéma du modèle Intervention
const interventionSchema = mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false, index: true },
  jeton: { type: Number, required: true, unique: true },
  date: { type: Date, required: true },
  typeIntervention: { type: String, required: true, enum: ['Aérien', 'Façade', 'Chambre', 'Immeuble', 'PLP', 'SAV', 'PSER'] }, // Exemple d'utilisation d'enum
  prixIntervention: { type: Number, required: true, min: 0 },
  note: { type: String, required: false },
});

interventionSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('Intervention', interventionSchema);
