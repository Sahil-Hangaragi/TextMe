import { RequestHandler } from "express";
import { Message, MessagesResponse, SendMessageRequest, SendMessageResponse } from "@shared/api";
import { MessageModel, ChatModel } from "../models";
import { fallbackMessages, fallbackChats, isMongoDBConnected } from "../fallback-data";

// GET /api/messages - Get all messages or messages for specific chat
export const getMessages: RequestHandler = async (req, res) => {
  try {
    const { wa_id } = req.query;

    if (!isMongoDBConnected()) {
      // Use fallback data
      let filteredMessages = fallbackMessages;
      if (wa_id && typeof wa_id === 'string') {
        filteredMessages = fallbackMessages.filter(msg => msg.wa_id === wa_id);
      }

      const response: MessagesResponse = {
        messages: filteredMessages.sort((a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        ),
        total: filteredMessages.length
      };

      return res.json(response);
    }

    let query = {};
    if (wa_id && typeof wa_id === 'string') {
      query = { wa_id };
    }

    const messages = await MessageModel.find(query)
      .sort({ timestamp: 1 })
      .lean();

    const response: MessagesResponse = {
      messages: messages.map(msg => ({
        id: msg.id,
        wa_id: msg.wa_id,
        text: msg.text,
        timestamp: msg.timestamp.toISOString(),
        status: msg.status,
        from: msg.from,
        to: msg.to,
        type: msg.type,
        meta_msg_id: msg.meta_msg_id,
      })),
      total: messages.length
    };

    res.json(response);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
};

// POST /api/messages - Send a new message
export const sendMessage: RequestHandler = async (req, res) => {
  try {
    const { wa_id, text } = req.body as SendMessageRequest;

    if (!wa_id || !text) {
      return res.status(400).json({ error: 'wa_id and text are required' });
    }

    const newMessage: Message = {
      id: Date.now().toString(),
      wa_id,
      text,
      timestamp: new Date().toISOString(),
      status: "sent",
      from: "your_number",
      to: wa_id,
      type: "outgoing",
    };

    if (!isMongoDBConnected()) {
      // Use fallback data
      fallbackMessages.push(newMessage);

      // Update chat in fallback data
      const chatIndex = fallbackChats.findIndex(chat => chat.wa_id === wa_id);
      if (chatIndex !== -1) {
        fallbackChats[chatIndex].lastMessage = text;
        fallbackChats[chatIndex].timestamp = newMessage.timestamp;
      }

      // Simulate status updates
      setTimeout(() => {
        const msgIndex = fallbackMessages.findIndex(m => m.id === newMessage.id);
        if (msgIndex !== -1) fallbackMessages[msgIndex].status = "delivered";
      }, 1000);

      setTimeout(() => {
        const msgIndex = fallbackMessages.findIndex(m => m.id === newMessage.id);
        if (msgIndex !== -1) fallbackMessages[msgIndex].status = "read";
      }, 3000);

      const response: SendMessageResponse = {
        success: true,
        message: newMessage
      };

      return res.status(201).json(response);
    }

    const messageData = {
      id: newMessage.id,
      wa_id,
      text,
      timestamp: new Date(),
      status: "sent" as const,
      from: "your_number",
      to: wa_id,
      type: "outgoing" as const,
    };

    // Save to database
    const savedMessage = await MessageModel.create(messageData);

    // Update chat with latest message
    await ChatModel.findOneAndUpdate(
      { wa_id },
      {
        lastMessage: text,
        timestamp: messageData.timestamp,
      },
      { upsert: true }
    );

    // Simulate status updates (sent -> delivered -> read)
    setTimeout(async () => {
      try {
        await MessageModel.findOneAndUpdate(
          { id: messageData.id },
          { status: "delivered" }
        );
      } catch (error) {
        console.error('Error updating message status to delivered:', error);
      }
    }, 1000);

    setTimeout(async () => {
      try {
        await MessageModel.findOneAndUpdate(
          { id: messageData.id },
          { status: "read" }
        );
      } catch (error) {
        console.error('Error updating message status to read:', error);
      }
    }, 3000);

    const response: SendMessageResponse = {
      success: true,
      message: {
        id: savedMessage.id,
        wa_id: savedMessage.wa_id,
        text: savedMessage.text,
        timestamp: savedMessage.timestamp.toISOString(),
        status: savedMessage.status,
        from: savedMessage.from,
        to: savedMessage.to,
        type: savedMessage.type,
      }
    };

    res.status(201).json(response);
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
};

// PUT /api/messages/:id/status - Update message status
export const updateMessageStatus: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['sent', 'delivered', 'read'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    // Find by id or meta_msg_id
    const updatedMessage = await MessageModel.findOneAndUpdate(
      { $or: [{ id }, { meta_msg_id: id }] },
      { status },
      { new: true }
    );

    if (!updatedMessage) {
      return res.status(404).json({ error: 'Message not found' });
    }

    res.json({
      success: true,
      message: {
        id: updatedMessage.id,
        wa_id: updatedMessage.wa_id,
        text: updatedMessage.text,
        timestamp: updatedMessage.timestamp.toISOString(),
        status: updatedMessage.status,
        from: updatedMessage.from,
        to: updatedMessage.to,
        type: updatedMessage.type,
      }
    });
  } catch (error) {
    console.error('Error updating message status:', error);
    res.status(500).json({ error: 'Failed to update message status' });
  }
};
