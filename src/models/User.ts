// Fișier: src/models/User.ts
import { Schema, model, models } from 'mongoose';

const UserSchema = new Schema({
  name: { type: String },
  email: { type: String, unique: true },
  image: { type: String },
  password: { type: String }, // ADAUGĂ ACEST CÂMP
  emailVerified: { type: Date, default: null },
  // CÂMPUL NOU PENTRU ROLURI
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },
}, { timestamps: true });

const User = models.User || model('User', UserSchema);
export default User;