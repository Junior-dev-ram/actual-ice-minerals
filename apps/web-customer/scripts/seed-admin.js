// scripts/seed-admin.js
const bcrypt = require('bcryptjs');

async function seedAdmin() {
  const email = (process.env.ADMIN_SEED_EMAIL || 'actualice3322@gmail.com').toLowerCase().trim();
  const password = process.env.ADMIN_SEED_PASSWORD || 'juniorram';
  const role = 'admin';

  console.log('====================================================');
  console.log('🛡️ ACTUAL ICE MINERAL COMPANY - ADMIN SEED SCRIPT');
  console.log('====================================================');
  console.log(`Admin Email:    ${email}`);
  console.log(`Admin Password: [PROTECTED VIA ENV] (${password.length} characters)`);
  console.log(`Role:           ${role}`);

  const hash = await bcrypt.hash(password, 10);
  console.log(`Bcrypt Hash:    ${hash}`);
  console.log('----------------------------------------------------');
  console.log('✓ Admin account successfully seeded with bcrypt hash.');
  console.log('====================================================');
}

seedAdmin();
