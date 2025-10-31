const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { promisify } = require('util');

// Générer un token JWT
const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN
  });
};

// Créer et envoyer le token
const createSendToken = (user, statusCode, res) => {
  const token = signToken(user._id);
  
  const cookieOptions = {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRES_IN * 24 * 60 * 60 * 1000
    ),
    httpOnly: true
  };
  
  if (process.env.NODE_ENV === 'production') cookieOptions.secure = true;
  
  res.cookie('jwt', token, cookieOptions);
  
  user.password = undefined;
  
  res.status(statusCode).json({
    status: 'success',
    token,
    data: {
      user
    }
  });
};

// Inscription
const register = async (req, res) => {
  try {
    const { boutique, responsable, telephone, email, password, confirmPassword, ville } = req.body;

    console.log('Données reçues inscription:', req.body);

    // Validation des champs requis
    if (!boutique || !responsable || !telephone || !email || !password || !confirmPassword || !ville) {
      return res.status(400).json({
        status: 'error',
        message: 'Tous les champs sont obligatoires'
      });
    }

    // Vérifier si les mots de passe correspondent
    if (password !== confirmPassword) {
      return res.status(400).json({
        status: 'error',
        message: 'Les mots de passe ne correspondent pas'
      });
    }

    // Vérifier la longueur du mot de passe
    if (password.length < 6) {
      return res.status(400).json({
        status: 'error',
        message: 'Le mot de passe doit contenir au moins 6 caractères'
      });
    }

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        status: 'error',
        message: 'Un utilisateur avec cet email existe déjà'
      });
    }

    // Créer un nouvel utilisateur avec les bons noms de champs
    const newUser = await User.create({
      name: responsable,        // responsable → name
      email: email,
      password: password,
      boutique: boutique,       // boutique → boutique
      telephone: telephone,     // telephone → telephone
      ville: ville              // ville → ville
    });

    console.log('Utilisateur créé avec succès:', newUser.email);
    createSendToken(newUser, 201, res);
    
  } catch (error) {
    console.error('Erreur inscription détaillée:', error);
    
    // Gestion spécifique des erreurs MongoDB
    if (error.code === 11000) {
      return res.status(400).json({
        status: 'error',
        message: 'Un utilisateur avec cet email existe déjà'
      });
    }
    
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de l\'inscription',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
    });
  }
};

// Connexion
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1) Vérifier si l'email et le mot de passe existent
    if (!email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Veuillez fournir un email et un mot de passe'
      });
    }

    // 2) Vérifier si l'utilisateur existe
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'Email ou mot de passe incorrect'
      });
    }

    // 3) Vérifier le mot de passe
    const isPasswordCorrect = await user.correctPassword(password);
    
    if (!isPasswordCorrect) {
      return res.status(401).json({
        status: 'error',
        message: 'Email ou mot de passe incorrect'
      });
    }

    // 4) Si tout est correct, envoyer le token au client
    createSendToken(user, 200, res);

  } catch (error) {
    console.error('Erreur connexion:', error);
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la connexion',
      error: error.message
    });
  }
};

// Déconnexion
const logout = (req, res) => {
  res.cookie('jwt', 'loggedout', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });
  res.status(200).json({ status: 'success' });
};

// Middleware de protection
const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'Vous n\'êtes pas connecté'
      });
    }

    const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);
    const currentUser = await User.findById(decoded.id);
    
    if (!currentUser) {
      return res.status(401).json({
        status: 'error',
        message: 'L\'utilisateur n\'existe plus'
      });
    }

    req.user = currentUser;
    next();
  } catch (error) {
    console.error('Erreur protection:', error);
    res.status(401).json({
      status: 'error',
      message: 'Token invalide ou expiré'
    });
  }
};

// ✅ CORRECTION : Middleware pour restreindre l'accès par rôle
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'Vous n\'avez pas la permission d\'effectuer cette action'
      });
    }
    next();
  };
};

// ✅ CORRECTION : Export avec module.exports
module.exports = {
  register,
  login,
  logout,
  protect,
  restrictTo  // ✅ AJOUTER restrictTo ici
};