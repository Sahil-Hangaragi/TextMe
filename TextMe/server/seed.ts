import { MessageModel, ChatModel, connectDB } from "./models";

export const seedDatabase = async () => {
  try {
    const mongoose = await import('mongoose');

    // Check if MongoDB is connected
    if (mongoose.default.connection.readyState !== 1) {
      console.log('📊 MongoDB not connected, skipping database seed (using fallback data)');
      return;
    }

    console.log('🌱 Seeding database...');

    // Check if data already exists
    const existingChats = await ChatModel.countDocuments();
    if (existingChats > 0) {
      console.log('📊 Database already has data, skipping seed');
      return;
    }

    // Sample chats
    const sampleChats = [
      {
        wa_id: "919876543210",
        name: "John Doe",
        lastMessage: "Hey, how are you?",
        timestamp: new Date("2024-01-20T10:30:00Z"),
        unreadCount: 2,
      },
      {
        wa_id: "919876543211",
        name: "Jane Smith", 
        lastMessage: "See you tomorrow!",
        timestamp: new Date("2024-01-20T09:15:00Z"),
        unreadCount: 0,
      },
      {
        wa_id: "919876543212",
        name: "Alice Johnson",
        lastMessage: "Thanks for the help",
        timestamp: new Date("2024-01-19T16:45:00Z"),
        unreadCount: 1,
      },
      {
        wa_id: "919876543213",
        name: "Bob Wilson",
        lastMessage: "Perfect! Let's do it.",
        timestamp: new Date("2024-01-19T14:20:00Z"),
        unreadCount: 0,
      },
      {
        wa_id: "919876543214",
        name: "Sarah Davis",
        lastMessage: "I'll call you later",
        timestamp: new Date("2024-01-19T11:30:00Z"),
        unreadCount: 3,
      },
    ];

    // Sample messages
    const sampleMessages = [
      {
        id: "1",
        wa_id: "919876543210",
        text: "Hello there!",
        timestamp: new Date("2024-01-20T10:25:00Z"),
        status: "read",
        from: "919876543210",
        to: "your_number",
        type: "incoming",
      },
      {
        id: "2",
        wa_id: "919876543210",
        text: "Hi! How are you doing?",
        timestamp: new Date("2024-01-20T10:26:00Z"),
        status: "delivered",
        from: "your_number",
        to: "919876543210",
        type: "outgoing",
      },
      {
        id: "3",
        wa_id: "919876543210",
        text: "Hey, how are you?",
        timestamp: new Date("2024-01-20T10:30:00Z"),
        status: "sent",
        from: "919876543210",
        to: "your_number",
        type: "incoming",
      },
      {
        id: "4",
        wa_id: "919876543211",
        text: "Good morning!",
        timestamp: new Date("2024-01-20T09:10:00Z"),
        status: "read",
        from: "919876543211",
        to: "your_number",
        type: "incoming",
      },
      {
        id: "5",
        wa_id: "919876543211",
        text: "See you tomorrow!",
        timestamp: new Date("2024-01-20T09:15:00Z"),
        status: "delivered",
        from: "919876543211",
        to: "your_number",
        type: "incoming",
      },
      {
        id: "6",
        wa_id: "919876543212",
        text: "Thanks for the help",
        timestamp: new Date("2024-01-19T16:45:00Z"),
        status: "delivered",
        from: "919876543212",
        to: "your_number",
        type: "incoming",
      },
    ];

    // Insert sample data
    await ChatModel.insertMany(sampleChats);
    await MessageModel.insertMany(sampleMessages);

    console.log('✅ Database seeded successfully');
    console.log(`📊 Created ${sampleChats.length} chats and ${sampleMessages.length} messages`);
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  }
};

// Run seed if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  connectDB().then(() => {
    seedDatabase().then(() => {
      process.exit(0);
    });
  });
}
