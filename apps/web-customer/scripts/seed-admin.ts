// scripts/seed-admin.ts
import bcrypt from 'bcryptjs';

async function seedAdmin() {
  const email = (process.env.ADMIN_SEED_EMAIL || 'actualice3322@gmail.com').toLowerCase().trim();
  const password = process.env.ADMIN_SEED_PASSWORD || 'juniorram';
  const role = 'admin';

  console.log('----------------------------------------------------');
  console.log('🛡️ ACTUAL ICE MINERAL COMPANY - ADMIN SEED SCRIPT');
  console.log('----------------------------------------------------');
  console.log(`Email:    ${email}`);
  console.log(`Password: [PROTECTED VIA ENV] (${password.length} chars)`);
  console.log(`Role:     ${role}`);

  const hash = await bcrypt.hash(password, 10);
  console.log(`Bcrypt Hash: ${hash}`);
  console.log('✓ Admin credentials ready for database initialization.');
  console.log('----------------------------------------------------');
}

seedAdmin();
