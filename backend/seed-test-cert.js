/**
 * Seed a test user + certificate directly into the DB for verify-by-ID testing.
 * Run: node seed-test-cert.js
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User, Certificate } = require('./models');

(async () => {
  await sequelize.authenticate();
  await sequelize.sync();

  // Create test user (skip if exists)
  const hash = await bcrypt.hash('Test@1234', 12);
  const [user] = await User.findOrCreate({
    where: { email: 'testuser@certverify.com' },
    defaults: { name: 'Test User', password: hash, role: 'user' },
  });

  // Create test certificate (skip if exists)
  const [cert, created] = await Certificate.findOrCreate({
    where: { certificate_id: 'CERT-2024-001' },
    defaults: {
      user_id: user.id,
      file_url: 'https://placeholder.url/sample-cert.jpg',
      certificate_id: 'CERT-2024-001',
      name: 'John Michael Smith',
      institution: 'Springfield Technology University',
      course: 'Bachelor of Computer Science',
      issue_date: '2024-06-15',
      raw_ocr_text: 'Sample seeded certificate',
      ocr_confidence: 95,
      status: 'approved',
      is_suspicious: false,
      fraud_flags: [],
    },
  });

  console.log(created ? '✅ Test certificate created' : 'ℹ️  Certificate already exists');
  console.log('');
  console.log('Test credentials:');
  console.log('  Email   : testuser@certverify.com');
  console.log('  Password: Test@1234');
  console.log('');
  console.log('Certificate ID for verify-by-ID test:');
  console.log('  CERT-2024-001');
  console.log('');
  console.log('Certificate UUID (for /certificate/:id):');
  console.log(' ', cert.id);

  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
