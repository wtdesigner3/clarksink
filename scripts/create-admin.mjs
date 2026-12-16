/**
 * Create a Super Admin user in MongoDB.
 * Usage:
 *   node --env-file=.env.local scripts/create-admin.mjs --email=you@example.com --password=YourStrongPassword --name="Admin"
 */
import dns from 'dns';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../src/app/models/User.js';

dns.setServers(['8.8.8.8', '1.1.1.1']);

function getArg(name) {
  const prefix = `--${name}=`;
  const found = process.argv.find((a) => a.startsWith(prefix));
  return found ? found.slice(prefix.length) : '';
}

async function main() {
  const email = getArg('email').trim().toLowerCase();
  const password = getArg('password');
  const name = getArg('name') || 'Super Admin';

  if (!email || !password || password.length < 8) {
    console.error('Usage: node --env-file=.env.local scripts/create-admin.mjs --email=... --password=...(min 8 chars)');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const hashedPassword = await bcrypt.hash(password, 12);

  await User.findOneAndUpdate(
    { email },
    {
      $set: {
        name,
        email,
        username: email.split('@')[0],
        password: hashedPassword,
        role: 'super_admin',
        isActive: true,
        isLocked: false,
        failedAttempts: 0,
      },
    },
    { upsert: true, new: true }
  );

  console.log(`Super admin ready for: ${email}`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
