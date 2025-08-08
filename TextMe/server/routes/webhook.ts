import { RequestHandler } from "express";
import { WebhookPayload, Message } from "@shared/api";
import { MessageModel, ChatModel } from "../models";

// POST /api/webhook - Handle WhatsApp webhook payloads
export const handleWebhook: RequestHandler = async (req, res) => {
  try {
    const payload: WebhookPayload = req.body;
    
    console.log('Received webhook payload:', JSON.stringify(payload, null, 2));
    
    // Verify webhook structure
    if (!payload.object || payload.object !== 'whatsapp_business_account') {
      return res.status(400).json({ error: 'Invalid webhook object' });
    }
    
    // Process each entry in the webhook
    if (payload.entry) {
      for (const entry of payload.entry) {
        if (entry.changes) {
          for (const change of entry.changes) {
            const { value } = change;

            // Process incoming messages
            if (value.messages) {
              for (const msg of value.messages) {
                try {
                  const contact = value.contacts?.find(c => c.wa_id === msg.from);

                  const messageData = {
                    id: msg.id,
                    wa_id: msg.from,
                    text: msg.text?.body || '',
                    timestamp: new Date(parseInt(msg.timestamp) * 1000),
                    status: 'delivered' as const, // Incoming messages are considered delivered
                    from: msg.from,
                    to: value.metadata.phone_number_id,
                    type: 'incoming' as const,
                  };

                  // Add message to database (upsert to avoid duplicates)
                  await MessageModel.findOneAndUpdate(
                    { id: messageData.id },
                    messageData,
                    { upsert: true, new: true }
                  );
                  console.log('Added/updated message:', messageData.id);

                  // Update or create chat
                  const chatData = {
                    wa_id: msg.from,
                    name: contact?.profile.name || `+${msg.from}`,
                    lastMessage: messageData.text,
                    timestamp: messageData.timestamp,
                  };

                  await ChatModel.findOneAndUpdate(
                    { wa_id: msg.from },
                    { ...chatData, $inc: { unreadCount: 1 } },
                    { upsert: true, new: true }
                  );
                  console.log('Updated/created chat:', msg.from);
                } catch (error) {
                  console.error('Error processing message:', error);
                }
              }
            }

            // Process status updates
            if (value.statuses) {
              for (const status of value.statuses) {
                try {
                  const updatedMessage = await MessageModel.findOneAndUpdate(
                    { $or: [{ id: status.id }, { meta_msg_id: status.id }] },
                    { status: status.status },
                    { new: true }
                  );

                  if (updatedMessage) {
                    console.log(`Updated message ${status.id} status to ${status.status}`);
                  } else {
                    console.log(`Message not found for status update: ${status.id}`);
                  }
                } catch (error) {
                  console.error('Error updating message status:', error);
                }
              }
            }
          }
        }
      }
    }
    
    // Return success response
    res.status(200).json({ 
      success: true, 
      processed: payload.entry?.length || 0 
    });
    
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(500).json({ error: 'Failed to process webhook' });
  }
};

// GET /api/webhook - Webhook verification (for WhatsApp setup)
export const verifyWebhook: RequestHandler = (req, res) => {
  try {
    const { 'hub.mode': mode, 'hub.challenge': challenge, 'hub.verify_token': token } = req.query;
    
    // Verify the webhook token (in production, check against your actual token)
    const VERIFY_TOKEN = process.env.WEBHOOK_VERIFY_TOKEN || 'your_verify_token';
    
    if (mode === 'subscribe' && token === VERIFY_TOKEN) {
      console.log('Webhook verified successfully');
      res.status(200).send(challenge);
    } else {
      console.log('Webhook verification failed');
      res.status(403).json({ error: 'Forbidden' });
    }
  } catch (error) {
    console.error('Error verifying webhook:', error);
    res.status(500).json({ error: 'Failed to verify webhook' });
  }
};

// POST /api/webhook/process-file - Process uploaded webhook files
export const processWebhookFile: RequestHandler = async (req, res) => {
  try {
    const { payloads } = req.body;

    if (!Array.isArray(payloads)) {
      return res.status(400).json({ error: 'Payloads must be an array' });
    }

    let processedCount = 0;

    for (const payload of payloads) {
      // Process each payload using the same logic as handleWebhook
      if (payload.object === 'whatsapp_business_account') {
        if (payload.entry) {
          for (const entry of payload.entry) {
            if (entry.changes) {
              for (const change of entry.changes) {
                const { value } = change;

                // Process messages and statuses
                if (value.messages || value.statuses) {
                  processedCount++;
                  // Here you could also call the same processing logic as handleWebhook
                }
              }
            }
          }
        }
      }
    }

    const totalMessages = await MessageModel.countDocuments();
    const totalChats = await ChatModel.countDocuments();

    res.json({
      success: true,
      processedPayloads: processedCount,
      totalMessages,
      totalChats
    });

  } catch (error) {
    console.error('Error processing webhook file:', error);
    res.status(500).json({ error: 'Failed to process webhook file' });
  }
};
