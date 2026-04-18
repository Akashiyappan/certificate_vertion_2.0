'use strict';

const bcrypt = require('bcryptjs');

// Pre-hashed passwords (bcrypt, 12 rounds)
// admin@certverify.com  → Admin@1234
// john.smith@email.com  → User@1234
// sarah.j@email.com     → User@1234

module.exports = {
  async up(queryInterface) {
    const adminHash = await bcrypt.hash('Admin@1234', 12);
    const userHash  = await bcrypt.hash('User@1234', 12);

    await queryInterface.bulkInsert('users', [
      {
        id:         'a1b2c3d4-0001-0001-0001-000000000001',
        name:       'System Admin',
        email:      'admin@certverify.com',
        password:   adminHash,
        role:       'admin',
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id:         'a1b2c3d4-0002-0002-0002-000000000002',
        name:       'John Smith',
        email:      'john.smith@email.com',
        password:   userHash,
        role:       'user',
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id:         'a1b2c3d4-0003-0003-0003-000000000003',
        name:       'Sarah Johnson',
        email:      'sarah.j@email.com',
        password:   userHash,
        role:       'user',
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', {
      email: [
        'admin@certverify.com',
        'john.smith@email.com',
        'sarah.j@email.com',
      ],
    });
  },
};
