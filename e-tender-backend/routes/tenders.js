const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all tenders
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [tenders] = await pool.execute(`
      SELECT t.*, u.name as created_by_name
      FROM tenders t
      LEFT JOIN users u ON t.created_by = u.id
      ORDER BY t.created_at DESC
    `);

    res.json({ tenders });
  } catch (error) {
    console.error('Fetch tenders error:', error);
    res.status(500).json({ message: 'Failed to fetch tenders' });
  }
});

// Get single tender by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const [tenders] = await pool.execute(`
      SELECT t.*, u.name as created_by_name
      FROM tenders t
      LEFT JOIN users u ON t.created_by = u.id
      WHERE t.id = ?
    `, [id]);

    if (tenders.length === 0) {
      return res.status(404).json({ message: 'Tender not found' });
    }

    res.json({ tender: tenders[0] });
  } catch (error) {
    console.error('Fetch tender error:', error);
    res.status(500).json({ message: 'Failed to fetch tender' });
  }
});

// Create new tender
router.post('/', authenticateToken, [
  body('title').trim().isLength({ min: 3, max: 255 }),
  body('description').trim().isLength({ min: 10 }),
  body('closingDate').isISO8601()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, closingDate } = req.body;
    const createdBy = req.user.id;

    const [result] = await pool.execute(
      'INSERT INTO tenders (title, description, closing_date, created_by, created_at) VALUES (?, ?, ?, ?, NOW())',
      [title, description, closingDate, createdBy]
    );

    res.status(201).json({
      message: 'Tender created successfully',
      tenderId: result.insertId
    });
  } catch (error) {
    console.error('Create tender error:', error);
    res.status(500).json({ message: 'Failed to create tender' });
  }
});

// Update tender
router.put('/:id', authenticateToken, [
  body('title').optional().trim().isLength({ min: 3, max: 255 }),
  body('description').optional().trim().isLength({ min: 10 }),
  body('closingDate').optional().isISO8601()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { title, description, closingDate } = req.body;

    // Check if tender exists and user owns it
    const [tenders] = await pool.execute(
      'SELECT id FROM tenders WHERE id = ? AND created_by = ?',
      [id, req.user.id]
    );

    if (tenders.length === 0) {
      return res.status(404).json({ message: 'Tender not found or access denied' });
    }

    const updates = [];
    const values = [];

    if (title) {
      updates.push('title = ?');
      values.push(title);
    }

    if (description) {
      updates.push('description = ?');
      values.push(description);
    }

    if (closingDate) {
      updates.push('closing_date = ?');
      values.push(closingDate);
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: 'No valid updates provided' });
    }

    values.push(id);

    await pool.execute(
      `UPDATE tenders SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    res.json({ message: 'Tender updated successfully' });
  } catch (error) {
    console.error('Update tender error:', error);
    res.status(500).json({ message: 'Failed to update tender' });
  }
});

// Delete tender
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if tender exists and user owns it
    const [tenders] = await pool.execute(
      'SELECT id FROM tenders WHERE id = ? AND created_by = ?',
      [id, req.user.id]
    );

    if (tenders.length === 0) {
      return res.status(404).json({ message: 'Tender not found or access denied' });
    }

    // Delete associated bids first
    await pool.execute('DELETE FROM bids WHERE tender_id = ?', [id]);

    // Delete tender
    await pool.execute('DELETE FROM tenders WHERE id = ?', [id]);

    res.json({ message: 'Tender deleted successfully' });
  } catch (error) {
    console.error('Delete tender error:', error);
    res.status(500).json({ message: 'Failed to delete tender' });
  }
});

// Get bids for a specific tender
router.get('/:id/bids', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if tender exists
    const [tenders] = await pool.execute(
      'SELECT id FROM tenders WHERE id = ?',
      [id]
    );

    if (tenders.length === 0) {
      return res.status(404).json({ message: 'Tender not found' });
    }

    const [bids] = await pool.execute(`
      SELECT b.*, u.name as bidder_name, u.email as bidder_email
      FROM bids b
      LEFT JOIN users u ON b.bidder_id = u.id
      WHERE b.tender_id = ?
      ORDER BY b.created_at DESC
    `, [id]);

    res.json({ bids });
  } catch (error) {
    console.error('Fetch tender bids error:', error);
    res.status(500).json({ message: 'Failed to fetch tender bids' });
  }
});

module.exports = router;
