#!/usr/bin/env node
/**
 * Script to hash an admin password for use in .env.local
 * Usage: node scripts/generate-hash.js <your-password>
 *
 * Never run this with production passwords in a CI environment.
 * Always set ADMIN_PASSWORD_HASH in .env.local, never commit it.
 */
const bcrypt = require('bcryptjs');
const readline = require('readline');
const crypto = require('crypto');

const args = process.argv.slice(2);

if (args[0] === '--session-secret') {
  // Generate a random session secret
  const secret = crypto.randomBytes(32).toString('hex');
  console.log('\n=== Generated Session Secret ===');
  console.log('Add this to your .env.local file:');
  console.log(`SESSION_SECRET=${secret}`);
  console.log('================================\n');
  process.exit(0);
}

if (args.length > 0) {
  const password = args[0];
  if (password.length < 8) {
    console.error('Error: Password must be at least 8 characters.');
    process.exit(1);
  }
  bcrypt.hash(password, 12).then((hash) => {
    const escapedHash = hash.replace(/\$/g, '\\$');
    console.log('\n=== Admin Password Hash ===');
    console.log('Add these to your .env.local file:');
    console.log(`ADMIN_USERNAME=admin`);
    console.log(`ADMIN_PASSWORD_HASH="${escapedHash}"`);
    console.log('==========================');
    console.log('\nNever commit .env.local to version control.\n');
  });
} else {
  // Interactive mode
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  rl.question('Enter admin username (default: admin): ', (username) => {
    const adminUsername = username.trim() || 'admin';
    rl.question('Enter admin password (min 8 chars): ', async (password) => {
      rl.close();
      if (!password || password.length < 8) {
        console.error('Error: Password must be at least 8 characters.');
        process.exit(1);
      }
      const hash = await bcrypt.hash(password, 12);
      const escapedHash = hash.replace(/\$/g, '\\$');
      const sessionSecret = crypto.randomBytes(32).toString('hex');
      console.log('\n=== .env.local Configuration ===');
      console.log('Add these to your .env.local file:\n');
      console.log(`ADMIN_USERNAME=${adminUsername}`);
      console.log(`ADMIN_PASSWORD_HASH="${escapedHash}"`);
      console.log(`SESSION_SECRET=${sessionSecret}`);
      console.log('\n================================');
      console.log('\nNever commit .env.local to version control.\n');
    });
  });
}
