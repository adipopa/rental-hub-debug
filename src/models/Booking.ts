// Fișier: src/models/Booking.ts
import { Schema, model, models, Types } from 'mongoose';

const BookingSchema = new Schema({
  item: { type: Types.ObjectId, ref: 'Item', required: true },
  renter: { type: Types.ObjectId, ref: 'User', required: true },
  owner: { type: Types.ObjectId, ref: 'User', required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  totalPrice: { type: Number, required: true },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending',
  },
}, { timestamps: true });

const Booking = models.Booking || model('Booking', BookingSchema);
export default Booking;