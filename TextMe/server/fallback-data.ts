import { Message, Chat } from "@shared/api";

// In-memory fallback storage when MongoDB is not available
export let fallbackMessages: Message[] = [
  {
    id: "1",
    wa_id: "919937320320",
    text: "Hi, I'd like to know more about your services.",
    timestamp: "2024-08-06T12:00:00Z",
    status: "read",
    from: "919937320320",
    to: "your_number",
    type: "incoming",
  },
  {
    id: "2",
    wa_id: "919937320320",
    text: "Hi Ravi! Sure, I'd be happy to help you with that. Could you tell me what you're looking for?",
    timestamp: "2024-08-06T15:56:00Z",
    status: "delivered",
    from: "your_number",
    to: "919937320320",
    type: "outgoing",
  },
  {
    id: "4",
    wa_id: "919967673820",
    text: "Hi, I saw your ad. Can you share more details?",
    timestamp: "2024-08-06T12:16:00Z",
    status: "read",
    from: "919967673820",
    to: "your_number",
    type: "incoming",
  },
  {
    id: "5",
    wa_id: "919967673820",
    text: "Hi Neha! Absolutely. We offer curated home decor pieces—are you looking for nameplates, wall art, or something else?",
    timestamp: "2024-08-06T14:45:00Z",
    status: "delivered",
    from: "your_number",
    to: "919967673820",
    type: "outgoing",
  },
  {
    id: "6",
    wa_id: "919876543212",
    text: "Thanks for the help",
    timestamp: "2024-08-05T16:45:00Z",
    status: "read",
    from: "919876543212",
    to: "your_number",
    type: "incoming",
  },
  {
    id: "7",
    wa_id: "919876543212",
    text: "You're welcome! Let me know if you need anything else.",
    timestamp: "2024-08-05T16:47:00Z",
    status: "delivered",
    from: "your_number",
    to: "919876543212",
    type: "outgoing",
  },
];

export let fallbackChats: Chat[] = [
  {
    wa_id: "919937320320",
    name: "Ravi Kumar",
    lastMessage: "Hi Ravi! Sure, I'd be happy ...",
    timestamp: "2024-08-06T15:56:00Z",
    unreadCount: 2,
  },
  {
    wa_id: "919967673820",
    name: "Neha Joshi",
    lastMessage:
      "Hi Neha! Absolutely. We offer curated home decor pieces—are you looking for nameplates, wall art, or something else?",
    timestamp: "2024-08-06T14:45:00Z",
    unreadCount: 0,
  },
  {
    wa_id: "919876543212",
    name: "Alice ",
    lastMessage: "Thanks for the help",
    timestamp: "2024-08-05T16:45:00Z",
    unreadCount: 1,
  },
];

import mongoose from "mongoose";

export const isMongoDBConnected = () => {
  try {
    return mongoose.connection.readyState === 1;
  } catch {
    return false;
  }
};
