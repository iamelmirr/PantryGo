import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create demo user
  const hashedPassword = await bcrypt.hash('demo123', 12);
  
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@pantrygo.com' },
    update: {},
    create: {
      email: 'demo@pantrygo.com',
      password: hashedPassword,
      preferences: {
        create: {
          diet: 'NO_PREFERENCE',
          allergens: [],
          maxTimeMin: 30,
          skillLevel: 'BEGINNER',
          language: 'hr',
        },
      },
    },
  });

  // Add sample pantry items
  const pantryItems = [
    { name: 'Jaja', quantity: 6, unit: 'kom', category: 'Mliječni proizvodi' },
    { name: 'Mlijeko', quantity: 1, unit: 'l', category: 'Mliječni proizvodi' },
    { name: 'Kruh', quantity: 1, unit: 'kom', category: 'Pekarski proizvodi' },
    { name: 'Rajčice', quantity: 4, unit: 'kom', category: 'Povrće' },
    { name: 'Luk', quantity: 2, unit: 'kom', category: 'Povrće' },
    { name: 'Tjestenina', quantity: 500, unit: 'g', category: 'Suho' },
    { name: 'Sir', quantity: 200, unit: 'g', category: 'Mliječni proizvodi' },
    { name: 'Maslinovo ulje', quantity: 250, unit: 'ml', category: 'Ulja' },
  ];

  for (const item of pantryItems) {
    await prisma.pantryItem.upsert({
      where: { 
        id: `demo-${item.name.toLowerCase().replace(/\s+/g, '-')}` 
      },
      update: {},
      create: {
        id: `demo-${item.name.toLowerCase().replace(/\s+/g, '-')}`,
        userId: demoUser.id,
        ...item,
        location: 'PANTRY',
      },
    });
  }

  console.log('✅ Database seeded successfully!');
  console.log('📧 Demo user: demo@pantrygo.com');
  console.log('🔑 Demo password: demo123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });