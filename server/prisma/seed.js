import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Upsert Plans
  const plans = [
    {
      name: 'Free',
      price: 0,
      features: ['1 Project', 'Up to 3 users', '1GB Storage', 'Community support', 'Basic analytics'],
      duration: 36500, // ~100 years (never expires for free)
    },
    {
      name: 'Starter',
      price: 9.99,
      features: ['5 Projects', 'Up to 10 users', '10GB Storage', 'Email support', 'Advanced analytics', 'Custom domain'],
      duration: 30,
    },
    {
      name: 'Pro',
      price: 29.99,
      features: ['Unlimited Projects', 'Up to 50 users', '100GB Storage', 'Priority support', 'Advanced analytics', 'Custom domain', 'API access', 'Team collaboration'],
      duration: 30,
    },
    {
      name: 'Enterprise',
      price: 99.99,
      features: ['Unlimited Projects', 'Unlimited users', '1TB Storage', '24/7 dedicated support', 'Custom analytics', 'Custom domain', 'Full API access', 'SSO & SAML', 'SLA guarantee', 'Custom integrations'],
      duration: 365,
    },
  ];

  for (const plan of plans) {
    await prisma.plan.upsert({
      where: { name: plan.name },
      update: plan,
      create: plan,
    });
  }
  console.log('✅ Plans seeded:', plans.map(p => p.name).join(', '));

  // Create an admin user
  const adminPassword = await bcrypt.hash('Admin@123', 12);
  await prisma.user.upsert({
    where: { email: 'admin@dashboard.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@dashboard.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  });
  console.log('✅ Admin user seeded: admin@dashboard.com / Admin@123');

  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
