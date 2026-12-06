import mongoose from 'mongoose';

/**
 * Connects to MongoDB using Mongoose and logs the active host/database.
 */
export async function connectDatabase(uri: string): Promise<typeof mongoose> {
  mongoose.set('strictQuery', true);

  const connection = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  const { host, name } = connection.connection;
  console.log(`MongoDB connected: ${host}/${name}`);

  return connection;
}

/**
 * Gracefully closes the active MongoDB connection.
 */
export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  console.log('MongoDB disconnected');
}
