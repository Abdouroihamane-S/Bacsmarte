const express = require('express');
const User = require('../models/User');
const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existing = await User.findByEmail(email);
    if (existing) return res.status(400).json({ message: 'Email déjà utilisé' });

    const user = await User.create({ name, email, password });
    res.status(201).json({ message: 'Utilisateur créé', user });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findByEmailAndPassword(email, password);
    if (!user) return res.status(401).json({ message: 'Identifiants invalides' });

    res.json({ message: 'Connexion réussie', user: User.toSafeUser(user) });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;
