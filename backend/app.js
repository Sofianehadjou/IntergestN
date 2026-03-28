require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const app = express();
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');


app.use(cors());

const Intervention = require('./models/Intervention');

mongoose.connect(process.env.DB_CONNECTION, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('Connexion à MongoDB réussie !'))
  .catch(error => console.error('Connexion à MongoDB échouée !', error));



app.use(express.json());


  // Route GET pour récupérer toutes les interventions
app.get('/api/intervention', (req, res, next) => {
  Intervention.find().sort({ date: -1 }).lean()
    .then(interventions => res.status(200).json(interventions))
    .catch(error => res.status(400).json({error}));
});

  //Post intervention
app.post('/api/intervention', (req, res, next) => {
  const intervention = new Intervention({
    ...req.body
  });
  intervention.save() 
    .then(() => res.status(201).json({ message: 'inter ajoutée !'}))
    .catch(error => res.status(400).json({ error }));
});

app.put('/api/intervention/:id', async (req, res) => {
  try {
    const updatedIntervention = await Intervention.findById(req.params.id);

    if (!updatedIntervention) {
      return res.status(404).json({ error: 'Intervention introuvable' });
    }

    updatedIntervention.jeton = req.body.jeton;
    updatedIntervention.date = req.body.date;
    updatedIntervention.typeIntervention = req.body.typeIntervention;
    updatedIntervention.prixIntervention = req.body.prixIntervention;
    updatedIntervention.note = req.body.note;

    await updatedIntervention.save();

    res.status(200).json(updatedIntervention);
  } catch (error) {
    res.status(400).json({ error });
  }
});

app.delete('/api/intervention/:id', async (req, res) => {
  try {
    const deletedIntervention = await Intervention.findByIdAndDelete(req.params.id);

    if (!deletedIntervention) {
      return res.status(404).json({ error: 'Intervention introuvable' });
    }

    res.status(200).json({ message: 'Intervention supprimée avec succès' });
  } catch (error) {
    res.status(400).json({ error });
  }
});


  // Import du modèle utilisateur
const User = require('./models/User');

// Route pour l'inscription
app.post('/api/signup', async (req, res) => {
  try {
    // Vérification si l'utilisateur existe déjà
    const existingUser = await User.findOne({ email: req.body.email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Vérification des données d'entrée
    if (!req.body.email || !req.body.password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Validation du mot de passe
    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
    if (!passwordRegex.test(req.body.password)) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long and contain at least one letter and one number' });
    }

    // Hachage du mot de passe avant de le stocker
    const hashedPassword = await bcrypt.hash(req.body.password, 10);

    // Création d'un nouvel utilisateur
    const user = new User({
      email: req.body.email,
      password: hashedPassword
    });

    console.log('New user:', user);


    // Sauvegarde de l'utilisateur dans la base de données
    await user.save();
    
    // Réponse avec succès
    res.status(201).json({ message: 'User created successfully' });
  } catch (error) {
    // Gestion des erreurs
    console.error('Error registering user:', error.message);
    res.status(500).json({ error: 'Error registering user' });
  }
});



// Route pour la connexion
app.post('/api/login', async (req, res) => {
  try {
    // Recherche de l'utilisateur dans la base de données par son adresse e-mail
    const user = await User.findOne({ email: req.body.email });
    
    // Vérification si l'utilisateur existe
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Vérification du mot de passe
    const validPassword = await bcrypt.compare(req.body.password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Si l'adresse e-mail et le mot de passe sont valides, générer un token JWT
    const token = req.headers['authorization']?.split(' ')[1];

    // Réponse avec le token JWT
    res.json({ token });
  } catch (error) {
    // Gestion des erreurs
    console.error('Error logging in:', error.message);
    res.status(500).json({ error: 'An unexpected error occurred' });
  }
});



// Middleware pour vérifier le token JWT
const verifyToken = (req, res, next) => {
  // Extraction du token de l'en-tête Authorization
  const token = req.headers['authorization'];
  
  // Vérification si le token est présent
  if (!token) {
    return res.status(401).json({ error: 'Token missing' });
  }

  // Vérification du token JWT
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ error: 'Invalid token' });
    }
    // Si le token est valide, on stocke l'ID de l'utilisateur dans la requête pour une utilisation ultérieure
    req.userId = decoded.userId;
    next();
  });
};

// Exemple de route protégée nécessitant une authentification
app.get('/api/protected', verifyToken, (req, res) => {
  // Si le middleware verifyToken autorise la requête, l'ID de l'utilisateur sera disponible dans req.userId
  res.json({ message: 'Protected route accessed' });
});



const crypto = require('crypto');

// Générer une clé aléatoire de 32 octets (256 bits)
const secretKeyBytes = crypto.randomBytes(32);

// Convertir les bytes en une chaîne hexadécimale
const secretKeyHex = secretKeyBytes.toString('hex');

// Utiliser la clé secrète générée
//console.log('Clé secrète générée :', secretKeyHex);




 module.exports = app;
