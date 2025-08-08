import { useState, useEffect } from "react";

export default function Test() {
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Test API endpoints
      const chatsResponse = await fetch("/api/chats");
      const messagesResponse = await fetch("/api/messages");

      if (!chatsResponse.ok || !messagesResponse.ok) {
        throw new Error("Failed to fetch data");
      }

      const chatsData = await chatsResponse.json();
      const messagesData = await messagesResponse.json();

      setChats(chatsData.chats);
      setMessages(messagesData.messages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center text-red-600">
          <h2 className="text-xl font-semibold mb-2">Error</h2>
          <p>{error}</p>
          <button
            onClick={fetchData}
            className="mt-4 px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
          WhatsApp Web Clone - API Test
        </h1>
        
        <div className="grid md:grid-cols-2 gap-8">
          {/* Chats */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">
              Chats ({chats.length})
            </h2>
            <div className="space-y-3">
              {chats.map((chat: any) => (
                <div key={chat.wa_id} className="p-3 border rounded-lg">
                  <div className="font-medium">{chat.name}</div>
                  <div className="text-sm text-gray-600">{chat.lastMessage}</div>
                  <div className="text-xs text-gray-500">
                    {new Date(chat.timestamp).toLocaleString()}
                  </div>
                  {chat.unreadCount > 0 && (
                    <span className="inline-block bg-green-500 text-white text-xs px-2 py-1 rounded-full mt-1">
                      {chat.unreadCount}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Messages */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">
              Messages ({messages.length})
            </h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {messages.map((message: any) => (
                <div
                  key={message.id}
                  className={`p-3 rounded-lg ${
                    message.type === "outgoing"
                      ? "bg-green-100 ml-8"
                      : "bg-gray-100 mr-8"
                  }`}
                >
                  <div className="text-sm font-medium">
                    {message.type === "outgoing" ? "You" : message.from}
                  </div>
                  <div className="text-sm">{message.text}</div>
                  <div className="text-xs text-gray-500 flex justify-between items-center mt-1">
                    <span>{new Date(message.timestamp).toLocaleString()}</span>
                    <span className="capitalize">{message.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="text-center mt-8">
          <a
            href="/"
            className="inline-block px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
          >
            Go to WhatsApp Web
          </a>
        </div>
      </div>
    </div>
  );
}
