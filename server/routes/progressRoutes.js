const express = require('express');
const Progress = require('../models/Progress');
const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const progress = await Progress.create(req.body);
    res.status(201).json(progress);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

router.get('/:email', async (req, res) => {
  try {
    const items = await Progress.findByEmail(req.params.email);
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;
