import express from 'express';

const router = express.Router();

// POST /v1/payments/checkout
router.post('/checkout', async (req, res) => {
  res.status(200).json({ success: true, message: 'Checkout endpoint stub' });
});

// GET /v1/payments/:id/status
router.get('/:id/status', async (req, res) => {
  res.status(200).json({ success: true, status: 'PENDING' });
});

export default router;