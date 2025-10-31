// routes/auth.js
const express = require('express');
const authController = require('../controllers/authController');

const router = express.Router();

// Debug: vérifiez que les fonctions existent
console.log('Register function exists:', typeof authController.register);
console.log('Login function exists:', typeof authController.login);

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/logout', authController.logout);

// Route protégée exemple
router.get('/profile', authController.protect, (req, res) => {
  res.status(200).json({
    status: 'success',
    data: {
      user: req.user
    }
  });
});

module.exports = router;