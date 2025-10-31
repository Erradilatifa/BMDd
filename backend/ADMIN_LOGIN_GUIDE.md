# Guide de Connexion Admin Dashboard

## 🔐 Identifiants Admin

Les identifiants admin sont configurés dans le fichier `.env`:

```
ADMIN_EMAIL=erradilatifa6@gmail.com
ADMIN_PASSWORD=123456
```

---

## 📝 Étapes pour Accéder au Dashboard Admin

### 1. Créer le Compte Admin

Exécutez cette commande dans le dossier `backend`:

```bash
npm run create-admin
```

Sortie attendue:
```
✅ Connecté à MongoDB
✅ Compte admin créé avec succès:
   Email: erradilatifa6@gmail.com
   Password: 123456
   Role: admin
```

### 2. Se Connecter

1. Ouvrez votre navigateur sur: **http://localhost:8080/login**

2. Entrez les identifiants:
   - **Email**: `erradilatifa6@gmail.com`
   - **Password**: `123456`

3. Cliquez sur **Se connecter**

### 3. Accéder au Dashboard

Après connexion, vous serez redirigé vers le dashboard admin où vous pourrez:
- ✅ Voir tous les clients
- ✅ Ajouter de nouveaux clients
- ✅ Modifier les clients existants
- ✅ Supprimer des clients
- ✅ Toutes les modifications sont persistées dans MongoDB

---

## ❌ Résolution des Problèmes

### Erreur: "Token invalide ou expiré"

**Cause**: Vous n'êtes pas connecté ou votre session a expiré.

**Solution**:
1. Retournez sur `/login`
2. Connectez-vous avec les identifiants admin
3. Le token sera stocké dans `localStorage`
4. Réessayez l'opération

### Erreur: "Email ou mot de passe incorrect"

**Cause**: Le compte admin n'existe pas encore.

**Solution**:
```bash
cd backend
npm run create-admin
```

### Erreur: "Vous n'avez pas la permission"

**Cause**: Votre compte n'a pas le rôle `admin`.

**Solution**:
1. Exécutez `npm run create-admin` pour mettre à jour le rôle
2. Reconnectez-vous

---

## 🔄 Recréer le Compte Admin

Si vous avez besoin de réinitialiser le compte admin:

```bash
npm run create-admin
```

Ce script:
- ✅ Crée un nouveau compte si inexistant
- ✅ Met à jour le mot de passe si le compte existe
- ✅ Force le rôle à `admin`

---

## 🛠️ Commandes Utiles

```bash
# Démarrer le serveur backend
npm run dev

# Créer/Mettre à jour le compte admin
npm run create-admin

# Tester la connexion API
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"erradilatifa6@gmail.com","password":"123456"}'
```

---

## 📊 Vérifier les Données

Vérifier les utilisateurs dans la base de données:

```bash
# Via l'API (nécessite le serveur actif)
curl http://localhost:5000/api/users
```

---

## 🔒 Sécurité

⚠️ **Important**: 
- Le fichier `.env` ne doit **jamais** être commité dans Git
- Changez le mot de passe en production
- Utilisez un `JWT_SECRET` fort en production
- Les tokens expirent après 90 jours (configurable dans `.env`)
