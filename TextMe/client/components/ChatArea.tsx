import { useState, useRef, useEffect } from "react";
import {
  Menu,
  Phone,
  Video,
  MoreVertical,
  Send,
  Smile,
  Paperclip,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MessageBubble } from "@/components/MessageBubble";
import { ContactProfile } from "@/components/ContactProfile";
import { DateSeparator } from "@/components/DateSeparator";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  wa_id: string;
  text: string;
  timestamp: string;
  status: "sent" | "delivered" | "read";
  from: string;
  to: string;
  type: "incoming" | "outgoing";
}

interface Chat {
  wa_id: string;
  name: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  avatar?: string;
}

interface ChatAreaProps {
  selectedChat: Chat | undefined;
  messages: Message[];
  onSendMessage: (text: string) => void;
  onMobileMenuOpen: () => void;
}

export function ChatArea({
  selectedChat,
  messages,
  onSendMessage,
  onMobileMenuOpen,
}: ChatAreaProps) {
  const [messageText, setMessageText] = useState("");
  const [showProfile, setShowProfile] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (messageText.trim() && selectedChat) {
      onSendMessage(messageText.trim());
      setMessageText("");
      inputRef.current?.focus();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .substring(0, 2)
      .toUpperCase();
  };

  const formatPhoneNumber = (waId: string) => {
    if (waId.startsWith("91")) {
      const number = waId.substring(2);
      return `+91 ${number.substring(0, 5)} ${number.substring(5)}`;
    }
    return `+${waId}`;
  };

  if (!selectedChat) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-gray-50">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-80 h-80 mx-auto mb-8 opacity-10">
            <svg viewBox="0 0 303 172" className="w-full h-full">
              <defs>
                <linearGradient
                  id="intro-background"
                  x1="50%"
                  x2="50%"
                  y1="0%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#f0f0f0" />
                  <stop offset="100%" stopColor="#e5e5e5" />
                </linearGradient>
              </defs>
              <path
                fill="url(#intro-background)"
                d="M229.04 25.673c.039-2.435-.53-5.284-1.911-8.16-2.135-4.448-5.611-8.668-9.799-11.555C209.397-.064 199.82-1.804 192.95 2.09c-5.47 3.1-9.278 8.23-11.858 13.86-1.388 3.03-2.434 6.256-3.124 9.576-.691 3.32-.95 6.78-.771 10.22.152 2.93.607 5.85 1.357 8.68.75 2.83 1.8 5.59 3.134 8.2 1.334 2.61 2.954 5.08 4.831 7.35 1.878 2.27 3.999 4.35 6.327 6.19 4.655 3.68 10.225 6.36 16.056 7.57 5.83 1.21 12.014.92 17.575-1.13 5.561-2.05 10.584-5.73 14.288-10.46 3.704-4.73 6.133-10.56 6.988-16.56.855-6 .135-12.23-2.344-17.83z"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-light text-gray-800 mb-4">
            WhatsApp Web
          </h2>
          <p className="text-gray-600 text-sm leading-relaxed">
            Send and receive messages without keeping your phone online.
            <br />
            Use WhatsApp on up to 4 linked devices and 1 phone at the same time.
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden mt-6"
            onClick={onMobileMenuOpen}
          >
            <Menu className="h-5 w-5 mr-2" />
            Open chats
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Chat Header */}
      <div className="flex items-center justify-between p-4 bg-white border-b border-gray-200">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden p-2"
            onClick={onMobileMenuOpen}
          >
            <Menu className="h-5 w-5" />
          </Button>

          <Avatar className="h-10 w-10">
            <AvatarImage src={selectedChat.avatar} alt={selectedChat.name} />
            <AvatarFallback className="bg-gray-300 text-gray-700">
              {getInitials(selectedChat.name)}
            </AvatarFallback>
          </Avatar>

          <div>
            <h3 className="font-medium text-gray-900">{selectedChat.name}</h3>
            <p className="text-xs text-gray-500">
              {formatPhoneNumber(selectedChat.wa_id)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="p-2"
            onClick={() => alert("Video call feature coming soon!")}
            title="Video call"
          >
            <Video className="h-5 w-5 text-gray-600" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="p-2"
            onClick={() => alert("Voice call feature coming soon!")}
            title="Voice call"
          >
            <Phone className="h-5 w-5 text-gray-600" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="p-2"
            onClick={() => setShowProfile(true)}
            title="Contact info"
          >
            <MoreVertical className="h-5 w-5 text-gray-600" />
          </Button>
        </div>
      </div>

      {/* Messages Area */}
      <div
        className="flex-1 overflow-y-auto p-4 space-y-4"
        style={{
          backgroundImage:
            "url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTIwIDIwSDIwLjAxIiBzdHJva2U9IiNmOWY5ZjkiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+Cjwvc3ZnPgo=')",
          backgroundColor: "#f0f2f5",
        }}
      >
        {messages.map((message, index) => {
          const showDateSeparator =
            index === 0 ||
            new Date(message.timestamp).toDateString() !==
              new Date(messages[index - 1].timestamp).toDateString();

          return (
            <div key={message.id}>
              {showDateSeparator && <DateSeparator date={message.timestamp} />}
              <MessageBubble
                message={message}
                isLastInGroup={
                  index === messages.length - 1 ||
                  messages[index + 1]?.type !== message.type
                }
              />
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 bg-white border-t border-gray-200">
        <div className="flex items-end gap-3">
          <Button variant="ghost" size="sm" className="p-2 flex-shrink-0">
            <Smile className="h-5 w-5 text-gray-600" />
          </Button>

          <Button variant="ghost" size="sm" className="p-2 flex-shrink-0">
            <Paperclip className="h-5 w-5 text-gray-600" />
          </Button>

          <div className="flex-1 relative">
            <Input
              ref={inputRef}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message"
              className="pr-12 py-3 rounded-full bg-gray-50 border-none focus:bg-white"
            />
          </div>

          <Button
            onClick={handleSend}
            disabled={!messageText.trim()}
            className={cn(
              "rounded-full p-3 flex-shrink-0 transition-colors",
              messageText.trim()
                ? "bg-green-500 hover:bg-green-600 text-white"
                : "bg-gray-200 text-gray-400 cursor-not-allowed",
            )}
          >
            <Send className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Contact Profile */}
      <ContactProfile
        contact={selectedChat}
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
      />
    </div>
  );
}
