import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { env } from '../config/env.js';
import { UserModel } from '../modules/users/user.model.js';

async function seedAdmin(): Promise<void> {
  await connectDatabase(env.MONGODB_URI);

  const email = env.SEED_ADMIN_EMAIL.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(env.SEED_ADMIN_PASSWORD, 12);

  const existing = await UserModel.findOne({ email });

  if (existing) {
    existing.name = env.SEED_ADMIN_NAME;
    existing.role = 'admin';
    existing.status = 'active';
    existing.passwordHash = passwordHash;
    await existing.save();
    console.log(`Updated existing admin user: ${email}`);
  } else {
    await UserModel.create({
      name: env.SEED_ADMIN_NAME,
      email,
      passwordHash,
      role: 'admin',
      status: 'active',
    });
    console.log(`Created initial admin user: ${email}`);
  }

  await disconnectDatabase();
}

seedAdmin().catch((error) => {
  console.error('Failed to seed admin user:', error);
  process.exit(1);
});
