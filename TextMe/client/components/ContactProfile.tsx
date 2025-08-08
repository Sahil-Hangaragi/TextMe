import {
  X,
  Phone,
  Video,
  MessageCircle,
  Bell,
  Search,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface ContactProfileProps {
  contact: {
    wa_id: string;
    name: string;
    avatar?: string;
  } | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ContactProfile({
  contact,
  isOpen,
  onClose,
}: ContactProfileProps) {
  if (!isOpen || !contact) return null;

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .substring(0, 2)
      .toUpperCase();
  };

  const formatPhoneNumber = (waId: string) => {
    // Format the wa_id to a readable phone number
    // Remove the country code and format as +91 98765 43210
    if (waId.startsWith("91")) {
      const number = waId.substring(2);
      return `+91 ${number.substring(0, 5)} ${number.substring(5)}`;
    }
    return `+${waId}`;
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-50 md:hidden"
        onClick={onClose}
      />

      {/* Profile Panel */}
      <div
        className={`
        fixed top-0 right-0 h-full w-full md:w-96 bg-white z-50 transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "translate-x-full"}
      `}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Contact info
            </h2>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Profile Section */}
          <div className="p-6 text-center border-b border-gray-200">
            <Avatar className="h-24 w-24 mx-auto mb-4">
              <AvatarImage src={contact.avatar} alt={contact.name} />
              <AvatarFallback className="bg-gray-300 text-gray-700 text-xl">
                {getInitials(contact.name)}
              </AvatarFallback>
            </Avatar>

            <h3 className="text-xl font-semibold text-gray-900 mb-1">
              {contact.name}
            </h3>

            <p className="text-gray-600 mb-4">
              {formatPhoneNumber(contact.wa_id)}
            </p>

            {/* Action Buttons */}
            <div className="flex justify-center gap-6">
              <div className="flex flex-col items-center">
                <Button
                  variant="outline"
                  size="lg"
                  className="rounded-full h-12 w-12 p-0"
                  onClick={() => alert("Voice call feature coming soon!")}
                >
                  <Phone className="h-5 w-5 text-green-600" />
                </Button>
                <span className="text-xs text-gray-600 mt-1">Call</span>
              </div>

              <div className="flex flex-col items-center">
                <Button
                  variant="outline"
                  size="lg"
                  className="rounded-full h-12 w-12 p-0"
                  onClick={() => alert("Video call feature coming soon!")}
                >
                  <Video className="h-5 w-5 text-green-600" />
                </Button>
                <span className="text-xs text-gray-600 mt-1">Video</span>
              </div>

              <div className="flex flex-col items-center">
                <Button
                  variant="outline"
                  size="lg"
                  className="rounded-full h-12 w-12 p-0"
                  onClick={onClose}
                >
                  <MessageCircle className="h-5 w-5 text-green-600" />
                </Button>
                <span className="text-xs text-gray-600 mt-1">Message</span>
              </div>
            </div>
          </div>

          {/* Options */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-4 space-y-1">
              <div className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                <Bell className="h-5 w-5 text-gray-600" />
                <div>
                  <p className="font-medium text-gray-900">Notifications</p>
                  <p className="text-sm text-gray-600">Default</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                <Search className="h-5 w-5 text-gray-600" />
                <div>
                  <p className="font-medium text-gray-900">Search messages</p>
                </div>
              </div>

              <div className="border-t border-gray-200 my-4" />

              <div className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg cursor-pointer text-red-600">
                <Trash2 className="h-5 w-5" />
                <div>
                  <p className="font-medium">Clear chat</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg cursor-pointer text-red-600">
                <X className="h-5 w-5" />
                <div>
                  <p className="font-medium">Block contact</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
