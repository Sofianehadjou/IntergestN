require('dotenv').config();
const mongoose = require('mongoose');
const Intervention = require('./models/Intervention'); // Import du modèle Intervention

// Connexion à MongoDB
if (!process.env.DB_CONNECTION) {
  console.error('DB_CONNECTION is missing');
  process.exit(1);
}

mongoose.connect(process.env.DB_CONNECTION, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('Connecté à MongoDB');
}).catch((error) => {
  console.error('Erreur de connexion à MongoDB', error);
});

// Les données que tu veux insérer
const interventionsData = [
    { "jeton": 0557915307, "date": "2024-10-01", "typeIntervention": "PLP", "prixIntervention": 35 },
    { "jeton": 0556503203, "date": "2024-10-01", "typeIntervention": "SAV", "prixIntervention": 35 },
    { "jeton": 0556922436, "date": "2024-10-01", "typeIntervention": "PLP", "prixIntervention": 35 },
  
    { "jeton": 0556920484, "date": "2024-10-02", "typeIntervention": "PLP", "prixIntervention": 35 },
    { "jeton": 0556922262, "date": "2024-10-02", "typeIntervention": "PLP", "prixIntervention": 35 },
    { "jeton": 0557912648, "date": "2024-10-02", "typeIntervention": "SAV", "prixIntervention": 35 },
  
    { "jeton": 0556506224, "date": "2024-10-03", "typeIntervention": "Immeuble", "prixIntervention": 47 },
    { "jeton": 0557955446, "date": "2024-10-03", "typeIntervention": "PLP", "prixIntervention": 35 },
    { "jeton": 0556803659, "date": "2024-10-03", "typeIntervention": "PLP", "prixIntervention": 35 }
  ];   
  
  

// Utilisation de bulkWrite pour éviter les duplicatas et insérer ou mettre à jour
const insertInterventions = async () => {
  try {
    const bulkOps = interventionsData.map(intervention => ({
      updateOne: {
        filter: { jeton: intervention.jeton },
        update: { $set: intervention },
        upsert: true // Insert if it doesn't exist
      }
    }));

    await Intervention.bulkWrite(bulkOps);
    console.log('Les interventions ont été ajoutées/mises à jour avec succès');
  } catch (error) {
    console.error('Erreur lors de l\'insertion des interventions', error);
  } finally {
    mongoose.connection.close(); // Fermer la connexion après insertion
  }
};

// Appel de la fonction pour insérer les données
insertInterventions();
