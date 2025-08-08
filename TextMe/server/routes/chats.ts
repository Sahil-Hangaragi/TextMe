import { RequestHandler } from "express";
import { Chat, ChatsResponse } from "@shared/api";
import { ChatModel } from "../models";
import { fallbackChats, isMongoDBConnected } from "../fallback-data";

// GET /api/chats - Get all chats
export const getChats: RequestHandler = async (req, res) => {
  try {
    const { search } = req.query;

    if (!isMongoDBConnected()) {
      // Use fallback data
      let filteredChats = fallbackChats;
      if (search && typeof search === 'string') {
        const searchLower = search.toLowerCase();
        filteredChats = fallbackChats.filter(chat =>
          chat.name.toLowerCase().includes(searchLower) ||
          chat.lastMessage.toLowerCase().includes(searchLower)
        );
      }

      const sortedChats = filteredChats.sort((a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );

      const response: ChatsResponse = {
        chats: sortedChats,
        total: sortedChats.length
      };

      return res.json(response);
    }

    let query = {};
    if (search && typeof search === 'string') {
      const searchRegex = new RegExp(search, 'i');
      query = {
        $or: [
          { name: searchRegex },
          { lastMessage: searchRegex }
        ]
      };
    }

    const chats = await ChatModel.find(query)
      .sort({ timestamp: -1 })
      .lean();

    const response: ChatsResponse = {
      chats: chats.map(chat => ({
        wa_id: chat.wa_id,
        name: chat.name,
        lastMessage: chat.lastMessage,
        timestamp: chat.timestamp.toISOString(),
        unreadCount: chat.unreadCount,
        avatar: chat.avatar,
      })),
      total: chats.length
    };

    res.json(response);
  } catch (error) {
    console.error('Error fetching chats:', error);
    res.status(500).json({ error: 'Failed to fetch chats' });
  }
};

// PUT /api/chats/:wa_id - Update chat info
export const updateChat: RequestHandler = async (req, res) => {
  try {
    const { wa_id } = req.params;
    const { lastMessage, timestamp, unreadCount } = req.body;

    const updateData: any = {};
    if (lastMessage) updateData.lastMessage = lastMessage;
    if (timestamp) updateData.timestamp = new Date(timestamp);
    if (typeof unreadCount === 'number') updateData.unreadCount = unreadCount;

    const updatedChat = await ChatModel.findOneAndUpdate(
      { wa_id },
      updateData,
      { new: true }
    );

    if (!updatedChat) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    res.json({
      success: true,
      chat: {
        wa_id: updatedChat.wa_id,
        name: updatedChat.name,
        lastMessage: updatedChat.lastMessage,
        timestamp: updatedChat.timestamp.toISOString(),
        unreadCount: updatedChat.unreadCount,
        avatar: updatedChat.avatar,
      }
    });
  } catch (error) {
    console.error('Error updating chat:', error);
    res.status(500).json({ error: 'Failed to update chat' });
  }
};

// POST /api/chats - Create a new chat
export const createChat: RequestHandler = async (req, res) => {
  try {
    const { wa_id, name } = req.body;

    if (!wa_id || !name) {
      return res.status(400).json({ error: 'wa_id and name are required' });
    }

    // Check if chat already exists
    const existingChat = await ChatModel.findOne({ wa_id });
    if (existingChat) {
      return res.status(409).json({ error: 'Chat already exists' });
    }

    const newChat = await ChatModel.create({
      wa_id,
      name,
      lastMessage: "",
      timestamp: new Date(),
      unreadCount: 0,
    });

    res.status(201).json({
      success: true,
      chat: {
        wa_id: newChat.wa_id,
        name: newChat.name,
        lastMessage: newChat.lastMessage,
        timestamp: newChat.timestamp.toISOString(),
        unreadCount: newChat.unreadCount,
        avatar: newChat.avatar,
      }
    });
  } catch (error) {
    console.error('Error creating chat:', error);
    res.status(500).json({ error: 'Failed to create chat' });
  }
};
