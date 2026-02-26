import express from 'express';
import prisma from '../lib/prisma.js';

const router = express.Router();

// GET /api/plans - Public
router.get('/', async (req, res) => {
  try {
    const plans = await prisma.plan.findMany({
      orderBy: { price: 'asc' },
    });

    return res.status(200).json({
      success: true,
      data: plans,
    });
  } catch (error) {
    console.error('Get plans error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

export default router;
