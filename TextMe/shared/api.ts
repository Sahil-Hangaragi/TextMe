/**
 * Shared code between client and server
 * Useful to share types between client and server
 * and/or small pure JS functions that can be used on both client and server
 */

/**
 * Example response type for /api/demo
 */
export interface DemoResponse {
  message: string;
}

/**
 * WhatsApp Message Types
 */
export interface Message {
  id: string;
  wa_id: string;
  text: string;
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
  from: string;
  to: string;
  type: 'incoming' | 'outgoing';
  meta_msg_id?: string;
}

export interface Chat {
  wa_id: string;
  name: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  avatar?: string;
}

export interface WebhookPayload {
  object: string;
  entry: Array<{
    id: string;
    changes: Array<{
      value: {
        messaging_product: string;
        metadata: {
          display_phone_number: string;
          phone_number_id: string;
        };
        contacts?: Array<{
          profile: {
            name: string;
          };
          wa_id: string;
        }>;
        messages?: Array<{
          from: string;
          id: string;
          timestamp: string;
          text: {
            body: string;
          };
          type: string;
        }>;
        statuses?: Array<{
          id: string;
          status: 'sent' | 'delivered' | 'read';
          timestamp: string;
          recipient_id: string;
        }>;
      };
      field: string;
    }>;
  }>;
}

/**
 * API Response Types
 */
export interface MessagesResponse {
  messages: Message[];
  total: number;
}

export interface ChatsResponse {
  chats: Chat[];
  total: number;
}

export interface SendMessageRequest {
  wa_id: string;
  text: string;
}

export interface SendMessageResponse {
  success: boolean;
  message: Message;
}
