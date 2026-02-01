import mongoose from 'mongoose';

const allowedDomainSchema = new mongoose.Schema(
  {
    domain: { type: String, required: true, unique: true, index: true },
  },
  { timestamps: true },
);

export const AllowedDomainModel = mongoose.model('AllowedDomain', allowedDomainSchema);
