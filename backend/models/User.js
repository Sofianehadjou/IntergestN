// models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  pseudo: {
    type: String,
    trim: true,
    default: function() {
      return this.email ? this.email.split('@')[0] : 'Utilisateur';
    }
  },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});

module.exports = mongoose.model('User', userSchema);
