import { Schema, model, models, Types } from 'mongoose';

const MessageSchema = new Schema({
  conversationId: { type: Types.ObjectId, ref: 'Conversation', required: true, index: true },
  sender: { type: Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true },
  isRead: { type: Boolean, default: false }
}, { timestamps: true });

const Message = models.Message || model('Message', MessageSchema);
export default Message;
