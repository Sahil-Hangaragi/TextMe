import { useState, useEffect } from "react";
import { ChatSidebar } from "@/components/ChatSidebar";
import { ChatArea } from "@/components/ChatArea";
import { cn } from "@/lib/utils";
import { Message, Chat, ChatsResponse, MessagesResponse, SendMessageRequest } from "@shared/api";

export default function Index() {
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [chats, setChats] = useState<Chat[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch chats and messages on component mount
  useEffect(() => {
    fetchChats();
    fetchMessages();
  }, []);

  const fetchChats = async () => {
    try {
      const response = await fetch("/api/chats");
      const data: ChatsResponse = await response.json();
      setChats(data.chats);
    } catch (error) {
      console.error("Error fetching chats:", error);
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await fetch("/api/messages");
      const data: MessagesResponse = await response.json();
      setMessages(data.messages);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching messages:", error);
      setLoading(false);
    }
  };

  const handleChatSelect = (wa_id: string) => {
    setSelectedChat(wa_id);
    setIsMobileMenuOpen(false);
  };

  const handleSendMessage = async (text: string) => {
    if (!selectedChat) return;

    const requestData: SendMessageRequest = {
      wa_id: selectedChat,
      text,
    };

    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData),
      });

      if (response.ok) {
        const data = await response.json();
        const newMessage = data.message;

        // Add message to local state
        setMessages((prev) => [...prev, newMessage]);

        // Update last message in chat list
        setChats((prev) =>
          prev.map((chat) =>
            chat.wa_id === selectedChat
              ? { ...chat, lastMessage: text, timestamp: newMessage.timestamp }
              : chat
          )
        );
      } else {
        console.error("Failed to send message:", response.statusText);
      }
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const filteredMessages = messages.filter(
    (msg) => msg.wa_id === selectedChat
  );

  const selectedChatInfo = chats.find((chat) => chat.wa_id === selectedChat);

  if (loading) {
    return (
      <div className="h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading WhatsApp Web...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-100 flex overflow-hidden">
      {/* Sidebar */}
      <div
        className={cn(
          "w-full md:w-96 bg-white border-r border-gray-200 flex flex-col",
          "md:relative absolute inset-y-0 left-0 z-50 transition-transform duration-300 ease-in-out",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        <ChatSidebar
          chats={chats}
          selectedChat={selectedChat}
          onChatSelect={handleChatSelect}
          onMobileMenuClose={() => setIsMobileMenuOpen(false)}
        />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        <ChatArea
          selectedChat={selectedChatInfo}
          messages={filteredMessages}
          onSendMessage={handleSendMessage}
          onMobileMenuOpen={() => setIsMobileMenuOpen(true)}
        />
      </div>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
}
