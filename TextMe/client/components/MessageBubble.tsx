import { Check, CheckCheck } from "lucide-react";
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

interface MessageBubbleProps {
  message: Message;
  isLastInGroup: boolean;
}

export function MessageBubble({ message, isLastInGroup }: MessageBubbleProps) {
  const formatTime = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

      // If today, show just time
      if (diffInHours < 24 && date.toDateString() === now.toDateString()) {
        return date.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
      }

      // If yesterday, show "Yesterday HH:MM"
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      if (date.toDateString() === yesterday.toDateString()) {
        return `Yesterday ${date.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })}`;
      }

      // If this week, show day name
      if (diffInHours < 168) {
        return date.toLocaleDateString([], {
          weekday: "short",
          hour: "2-digit",
          minute: "2-digit",
        });
      }

      // Otherwise show date
      return date.toLocaleDateString([], {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "sent":
        return <Check className="h-4 w-4 text-gray-400" />;
      case "delivered":
        return <CheckCheck className="h-4 w-4 text-gray-400" />;
      case "read":
        return <CheckCheck className="h-4 w-4 text-blue-500" />;
      default:
        return null;
    }
  };

  const isOutgoing = message.type === "outgoing";

  return (
    <div
      className={cn(
        "flex w-full",
        isOutgoing ? "justify-end" : "justify-start",
      )}
    >
      <div
        className={cn(
          "max-w-md px-4 py-2 rounded-lg relative",
          isOutgoing
            ? "bg-green-500 text-white rounded-br-sm"
            : "bg-white text-gray-900 rounded-bl-sm",
          "shadow-sm",
        )}
        style={{
          borderRadius: isOutgoing
            ? "18px 18px 4px 18px"
            : "18px 18px 18px 4px",
        }}
      >
        <p className="text-sm leading-relaxed break-words">{message.text}</p>

        <div
          className={cn(
            "flex items-center justify-end gap-1 mt-1",
            isOutgoing ? "text-green-100" : "text-gray-500",
          )}
        >
          <span className="text-xs">{formatTime(message.timestamp)}</span>
          {isOutgoing && getStatusIcon(message.status)}
        </div>
      </div>
    </div>
  );
}
