const express = require('express');
const ContactLead = require('../models/ContactLead');

const router = express.Router();

// Public endpoint to list contact leads (for quick testing)
router.get('/', async (req, res) => {
  try {
    const { limit = 50 } = req.query;
    const leads = await ContactLead.find({}).sort({ createdAt: -1 }).limit(Number(limit));
    res.status(200).json({ status: 'success', results: leads.length, data: { leads } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Erreur lors du chargement des leads', error: error.message });
  }
});

// Public endpoint to create a contact lead from the website form
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, subject, comments, submittedAt, ipAddress, status } = req.body;

    const lead = await ContactLead.create({
      name,
      email,
      phone,
      subject,
      comments,
      submittedAt: submittedAt ? new Date(submittedAt) : new Date(),
      ipAddress,
      status: status || 'new',
    });

    res.status(201).json({ status: 'success', data: { lead } });
  } catch (error) {
    res.status(400).json({ status: 'error', message: 'Invalid contact data', error: error.message });
  }
});

module.exports = router;
