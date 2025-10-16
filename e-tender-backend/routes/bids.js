const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all bids (for admin or general overview)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [bids] = await pool.execute(`
      SELECT b.*, t.title as tender_title, u.name as bidder_name, u.email as bidder_email
      FROM bids b
      LEFT JOIN tenders t ON b.tender_id = t.id
      LEFT JOIN users u ON b.bidder_id = u.id
      ORDER BY b.created_at DESC
    `);

    res.json({ bids });
  } catch (error) {
    console.error('Fetch bids error:', error);
    res.status(500).json({ message: 'Failed to fetch bids' });
  }
});

// Get single bid by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const [bids] = await pool.execute(`
      SELECT b.*, t.title as tender_title, u.name as bidder_name, u.email as bidder_email
      FROM bids b
      LEFT JOIN tenders t ON b.tender_id = t.id
      LEFT JOIN users u ON b.bidder_id = u.id
      WHERE b.id = ?
    `, [id]);

    if (bids.length === 0) {
      return res.status(404).json({ message: 'Bid not found' });
    }

    res.json({ bid: bids[0] });
  } catch (error) {
    console.error('Fetch bid error:', error);
    res.status(500).json({ message: 'Failed to fetch bid' });
  }
});

// Create new bid
router.post('/', authenticateToken, [
  body('tenderId').isInt({ min: 1 }),
  body('amount').isFloat({ min: 0 }),
  body('description').trim().isLength({ min: 5 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { tenderId, amount, description } = req.body;
    const bidderId = req.user.id;

    // Check if tender exists and is still open
    const [tenders] = await pool.execute(
      'SELECT id, closing_date FROM tenders WHERE id = ?',
      [tenderId]
    );

    if (tenders.length === 0) {
      return res.status(404).json({ message: 'Tender not found' });
    }

    const tender = tenders[0];
    const now = new Date();
    const closingDate = new Date(tender.closing_date);

    if (now > closingDate) {
      return res.status(400).json({ message: 'Tender has already closed' });
    }

    // Check if user already bid on this tender
    const [existingBids] = await pool.execute(
      'SELECT id FROM bids WHERE tender_id = ? AND bidder_id = ?',
      [tenderId, bidderId]
    );

    if (existingBids.length > 0) {
      return res.status(409).json({ message: 'You have already placed a bid on this tender' });
    }

    // Insert bid
    const [result] = await pool.execute(
      'INSERT INTO bids (tender_id, bidder_id, amount, description, created_at) VALUES (?, ?, ?, ?, NOW())',
      [tenderId, bidderId, amount, description]
    );

    res.status(201).json({
      message: 'Bid placed successfully',
      bidId: result.insertId
    });
  } catch (error) {
    console.error('Create bid error:', error);
    res.status(500).json({ message: 'Failed to place bid' });
  }
});

// Update bid (only by the bidder and only if tender is still open)
router.put('/:id', authenticateToken, [
  body('amount').optional().isFloat({ min: 0 }),
  body('description').optional().trim().isLength({ min: 5 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { amount, description } = req.body;

    // Check if bid exists and belongs to user
    const [bids] = await pool.execute(`
      SELECT b.*, t.closing_date
      FROM bids b
      LEFT JOIN tenders t ON b.tender_id = t.id
      WHERE b.id = ? AND b.bidder_id = ?
    `, [id, req.user.id]);

    if (bids.length === 0) {
      return res.status(404).json({ message: 'Bid not found or access denied' });
    }

    const bid = bids[0];
    const now = new Date();
    const closingDate = new Date(bid.closing_date);

    if (now > closingDate) {
      return res.status(400).json({ message: 'Cannot update bid - tender has closed' });
    }

    const updates = [];
    const values = [];

    if (amount !== undefined) {
      updates.push('amount = ?');
      values.push(amount);
    }

    if (description) {
      updates.push('description = ?');
      values.push(description);
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: 'No valid updates provided' });
    }

    values.push(id);

    await pool.execute(
      `UPDATE bids SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    res.json({ message: 'Bid updated successfully' });
  } catch (error) {
    console.error('Update bid error:', error);
    res.status(500).json({ message: 'Failed to update bid' });
  }
});

// Delete bid (only by the bidder and only if tender is still open)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if bid exists, belongs to user, and tender is still open
    const [bids] = await pool.execute(`
      SELECT b.*, t.closing_date
      FROM bids b
      LEFT JOIN tenders t ON b.tender_id = t.id
      WHERE b.id = ? AND b.bidder_id = ?
    `, [id, req.user.id]);

    if (bids.length === 0) {
      return res.status(404).json({ message: 'Bid not found or access denied' });
    }

    const bid = bids[0];
    const now = new Date();
    const closingDate = new Date(bid.closing_date);

    if (now > closingDate) {
      return res.status(400).json({ message: 'Cannot delete bid - tender has closed' });
    }

    await pool.execute('DELETE FROM bids WHERE id = ?', [id]);

    res.json({ message: 'Bid deleted successfully' });
  } catch (error) {
    console.error('Delete bid error:', error);
    res.status(500).json({ message: 'Failed to delete bid' });
  }
});

// Get user's bids
router.get('/user/my-bids', authenticateToken, async (req, res) => {
  try {
    const [bids] = await pool.execute(`
      SELECT b.*, t.title as tender_title, t.closing_date
      FROM bids b
      LEFT JOIN tenders t ON b.tender_id = t.id
      WHERE b.bidder_id = ?
      ORDER BY b.created_at DESC
    `, [req.user.id]);

    res.json({ bids });
  } catch (error) {
    console.error('Fetch user bids error:', error);
    res.status(500).json({ message: 'Failed to fetch your bids' });
  }
});

module.exports = router;
