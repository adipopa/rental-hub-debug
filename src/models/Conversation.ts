import { Schema, model, models, Types } from 'mongoose';

const ConversationSchema = new Schema({
  participants: [{ type: Types.ObjectId, ref: 'User' }],
  item: { type: Types.ObjectId, ref: 'Item' },
  lastMessageAt: { type: Date, default: Date.now, index: -1 }
}, { timestamps: true });

ConversationSchema.index({ participants: 1 });

const Conversation = models.Conversation || model('Conversation', ConversationSchema);
export default Conversation;
