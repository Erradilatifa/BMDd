const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Le nom du responsable est obligatoire'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'L\'email est obligatoire'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Le mot de passe est obligatoire'],
    minlength: [6, 'Le mot de passe doit contenir au moins 6 caractères']
  },
  boutique: {
    type: String,
    required: [true, 'Le nom de la boutique est obligatoire']
  },
  telephone: {
    type: String,
    required: [true, 'Le téléphone est obligatoire']
  },
  ville: {
    type: String,
    required: [true, 'La ville est obligatoire']
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  }
}, {
  timestamps: true
});

// Middleware pour hacher le mot de passe avant sauvegarde
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Méthode pour comparer les mots de passe
userSchema.methods.correctPassword = async function(candidatePassword) {
  if (!candidatePassword) {
    throw new Error('Le mot de passe à comparer doit être fourni');
  }
  if (!this.password) {
    throw new Error('Le mot de passe utilisateur n\'est pas disponible');
  }
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);