import express from 'express';
import prisma from '../lib/prisma.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// POST /api/subscribe/:planId — Authenticated
router.post('/:planId', authenticate, async (req, res) => {
  try {
    const planId = parseInt(req.params.planId);
    if (isNaN(planId)) {
      return res.status(400).json({ success: false, message: 'Invalid plan ID.' });
    }

    const plan = await prisma.plan.findUnique({ where: { id: planId } });
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Plan not found.' });
    }

    const userId = req.user.id;

    // Cancel any existing active subscription
    await prisma.subscription.updateMany({
      where: { userId, status: 'ACTIVE' },
      data: { status: 'CANCELLED' },
    });

    // Create new subscription
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + plan.duration);

    const subscription = await prisma.subscription.create({
      data: {
        userId,
        planId,
        startDate,
        endDate,
        status: 'ACTIVE',
      },
      include: {
        plan: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });

    return res.status(201).json({
      success: true,
      message: `Successfully subscribed to the ${plan.name} plan!`,
      data: subscription,
    });
  } catch (error) {
    console.error('Subscribe error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /api/my-subscription — Authenticated
router.get('/my-subscription', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;

    const subscription = await prisma.subscription.findFirst({
      where: { userId, status: 'ACTIVE' },
      include: { plan: true },
      orderBy: { createdAt: 'desc' },
    });

    if (!subscription) {
      return res.status(200).json({
        success: true,
        data: null,
        message: 'No active subscription found.',
      });
    }

    // Check if subscription has expired
    if (new Date() > new Date(subscription.endDate)) {
      await prisma.subscription.update({
        where: { id: subscription.id },
        data: { status: 'EXPIRED' },
      });
      return res.status(200).json({
        success: true,
        data: { ...subscription, status: 'EXPIRED' },
        message: 'Your subscription has expired.',
      });
    }

    return res.status(200).json({
      success: true,
      data: subscription,
    });
  } catch (error) {
    console.error('Get subscription error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

export default router;
