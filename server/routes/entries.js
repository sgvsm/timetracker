const express = require('express');
const router = express.Router();
const { readEntries, addEntry, updateEntry, deleteEntry } = require('../utils/csvHandler');

// Get all entries
router.get('/', async (req, res) => {
  try {
    const entries = await readEntries();
    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new entry
router.post('/', async (req, res) => {
  try {
    const newEntry = await addEntry(req.body);
    res.status(201).json(newEntry);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update entry
router.put('/:id', async (req, res) => {
  try {
    const updatedEntry = await updateEntry(req.params.id, req.body);
    res.json(updatedEntry);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

// Delete entry
router.delete('/:id', async (req, res) => {
  try {
    await deleteEntry(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

module.exports = router;
