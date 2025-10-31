require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const createAdminUser = async () => {
  try {
    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/bmd_database', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Connecté à MongoDB');
    
    const adminEmail = process.env.ADMIN_EMAIL || 'erradilatifa6@gmail.com';
    const adminPassword = process.env.ADMIN_PASSWORD || '123456';
    
    // Vérifier si l'admin existe déjà
    const existingAdmin = await User.findOne({ email: adminEmail });
    
    if (existingAdmin) {
      console.log('ℹ️  Un compte admin existe déjà avec cet email');
      
      // Mettre à jour le mot de passe et le rôle
      existingAdmin.password = adminPassword;
      existingAdmin.role = 'admin';
      await existingAdmin.save();
      
      console.log('✅ Compte admin mis à jour:');
      console.log('   Email:', adminEmail);
      console.log('   Password:', adminPassword);
      console.log('   Role:', existingAdmin.role);
    } else {
      // Créer un nouveau compte admin
      const admin = await User.create({
        name: 'Admin BMD',
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
        boutique: 'BMD Administration',
        telephone: '0600000000',
        ville: 'Casablanca'
      });
      
      console.log('✅ Compte admin créé avec succès:');
      console.log('   Email:', admin.email);
      console.log('   Password:', adminPassword);
      console.log('   Role:', admin.role);
    }
    
    console.log('\n🔐 Vous pouvez maintenant vous connecter avec ces identifiants sur /login');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    process.exit(1);
  }
};

createAdminUser();
