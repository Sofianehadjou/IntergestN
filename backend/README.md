# Backend IntergestN

API Express + MongoDB (Mongoose), authentification par JWT.

## Configuration

Le serveur lit sa configuration dans `backend/.env` (chargé par `dotenv`). Ce fichier n'est pas versionné : il faut le créer à partir du modèle avant le premier lancement.

```sh
cd backend
cp .env.example .env
```

Puis renseigner dans `.env` :

| Variable | Rôle |
| --- | --- |
| `DB_CONNECTION` | Chaîne de connexion MongoDB (`mongodb://...` ou `mongodb+srv://...`) |
| `JWT_SECRET` | Secret de signature des jetons, long et aléatoire |
| `PORT` | Port d'écoute, optionnel (3000 par défaut) |

Le serveur refuse de démarrer si `DB_CONNECTION` ou `JWT_SECRET` est absent.

Ne jamais committer `.env` ni écrire ces valeurs en dur dans le code. En production (Render), définir ces variables dans les réglages d'environnement du service.

## Lancement

```sh
npm install
npm start
```

## Scripts utilitaires

Ils utilisent le même fichier `.env` :

```sh
node insertInterventions.js
node assignInterventionsToUser.js <email>
```
