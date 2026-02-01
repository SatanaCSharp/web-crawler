import mongoose from 'mongoose';

export const connectMongo = async (uri: string): Promise<typeof mongoose> =>
  mongoose.connect(uri);
