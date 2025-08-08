import mongoose from 'mongoose';

// Message Schema
const messageSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  wa_id: { type: String, required: true, index: true },
  text: { type: String, required: true },
  timestamp: { type: Date, required: true, default: Date.now },
  status: { 
    type: String, 
    enum: ['sent', 'delivered', 'read'], 
    default: 'sent',
    index: true 
  },
  from: { type: String, required: true },
  to: { type: String, required: true },
  type: { type: String, enum: ['incoming', 'outgoing'], required: true },
  meta_msg_id: { type: String, index: true }, // For webhook status updates
}, {
  timestamps: true,
  collection: 'processed_messages'
});

// Chat Schema
const chatSchema = new mongoose.Schema({
  wa_id: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  lastMessage: { type: String, default: '' },
  timestamp: { type: Date, required: true, default: Date.now },
  unreadCount: { type: Number, default: 0 },
  avatar: { type: String },
}, {
  timestamps: true,
  collection: 'chats'
});

// Add indexes for better performance
messageSchema.index({ wa_id: 1, timestamp: -1 });
messageSchema.index({ meta_msg_id: 1 });
chatSchema.index({ timestamp: -1 });

export const MessageModel = mongoose.model('Message', messageSchema);
export const ChatModel = mongoose.model('Chat', chatSchema);

// Database connection
export const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/whatsapp';

    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
    });

    console.log('✅ Connected to MongoDB');

    // Create indexes
    await MessageModel.createIndexes();
    await ChatModel.createIndexes();
    console.log('✅ Database indexes created');

  } catch (error) {
    console.error('⚠️ MongoDB connection failed, using in-memory storage for demo:', error.message);
    // Don't exit process, continue with in-memory storage
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  try {
    await mongoose.connection.close();
    console.log('📴 MongoDB connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('Error closing MongoDB connection:', error);
    process.exit(1);
  }
});
