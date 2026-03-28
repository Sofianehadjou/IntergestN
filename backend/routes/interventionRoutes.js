// routes/interventionRoutes.js
const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const Intervention = require('../models/intervention');



// Route pour ajouter une intervention (méthode POST) avec validation
router.post('/interventions', [
  body('jeton').isNumeric(),
  body('date').isISO8601(),
  body('typeIntervention').isIn(['Aérien', 'Façade', 'chambre', 'immeuble', 'plp', 'SAV']),
  body('prixIntervention').isNumeric(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const intervention = new Intervention(req.body);
    const savedIntervention = await intervention.save();
    res.json(savedIntervention);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de l\'ajout de l\'intervention' });
  }
});



// ... Autres routes ...

module.exports = router;
