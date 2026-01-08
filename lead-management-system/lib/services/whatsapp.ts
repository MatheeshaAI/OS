import axios from 'axios'
import type { WhatsAppMessage } from '@/types'

const EVOLUTION_API_URL = process.env.EVOLUTION_API_URL || ''
const EVOLUTION_API_KEY = process.env.EVOLUTION_API_KEY || ''
const EVOLUTION_INSTANCE = process.env.EVOLUTION_INSTANCE || 'IM'

const api = axios.create({
  baseURL: EVOLUTION_API_URL,
  headers: {
    'Content-Type': 'application/json',
    'apikey': EVOLUTION_API_KEY,
  },
})

export async function sendWhatsAppMessage(
  to: string,
  message: string
): Promise<boolean> {
  try {
    const response = await api.post(`/message/sendText/${EVOLUTION_INSTANCE}`, {
      number: to,
      text: message,
    })

    return response.status === 200 || response.status === 201
  } catch (error) {
    console.error('Error sending WhatsApp message:', error)
    throw error
  }
}

export async function sendWhatsAppImage(
  to: string,
  imageUrl: string,
  caption?: string
): Promise<boolean> {
  try {
    const response = await api.post(`/message/sendImage/${EVOLUTION_INSTANCE}`, {
      number: to,
      image: imageUrl,
      caption: caption || '',
    })

    return response.status === 200 || response.status === 201
  } catch (error) {
    console.error('Error sending WhatsApp image:', error)
    throw error
  }
}

export async function getInstanceStatus(): Promise<{
  connected: boolean
  status: string
}> {
  try {
    const response = await api.get(`/instance/connectionState/${EVOLUTION_INSTANCE}`)

    return {
      connected: response.data.state === 'open',
      status: response.data.state,
    }
  } catch (error) {
    console.error('Error getting instance status:', error)
    return {
      connected: false,
      status: 'error',
    }
  }
}

export async function getChats(): Promise<any[]> {
  try {
    const response = await api.get(`/chat/findMessages/${EVOLUTION_INSTANCE}`)
    return response.data || []
  } catch (error) {
    console.error('Error getting chats:', error)
    return []
  }
}

export async function markAsRead(messageId: string): Promise<boolean> {
  try {
    // Evolution API endpoint for marking messages as read
    // Adjust based on actual API
    return true
  } catch (error) {
    console.error('Error marking message as read:', error)
    return false
  }
}

export function formatPhoneForWhatsApp(phone: string): string {
  // Remove all non-digits
  let cleaned = phone.replace(/\D/g, '')

  // If starts with 0, replace with 971
  if (cleaned.startsWith('0')) {
    cleaned = '971' + cleaned.slice(1)
  }

  // If doesn't start with 971, add it
  if (!cleaned.startsWith('971')) {
    cleaned = '971' + cleaned
  }

  return cleaned
}

export function parseIncomingMessage(webhookData: any): WhatsAppMessage | null {
  try {
    // Parse Evolution API webhook format
    const message = webhookData.data?.message
    const from = webhookData.data?.key?.remoteJid

    if (!message || !from) return null

    return {
      from: from.replace('@s.whatsapp.net', ''),
      message: message.conversation || message.extendedTextMessage?.text || '',
      timestamp: new Date(webhookData.data?.messageTimestamp * 1000).toISOString(),
      messageId: webhookData.data?.key?.id || '',
    }
  } catch (error) {
    console.error('Error parsing incoming message:', error)
    return null
  }
}

export async function setWebhook(webhookUrl: string): Promise<boolean> {
  try {
    const response = await api.put(`/webhook/set/${EVOLUTION_INSTANCE}`, {
      url: webhookUrl,
      webhook_by_events: true,
      events: [
        'MESSAGES_UPSERT',
        'CONNECTION_UPDATE',
        'MESSAGES_UPDATE',
      ],
    })

    return response.status === 200
  } catch (error) {
    console.error('Error setting webhook:', error)
    return false
  }
}

export async function getWebhook(): Promise<any> {
  try {
    const response = await api.get(`/webhook/find/${EVOLUTION_INSTANCE}`)
    return response.data
  } catch (error) {
    console.error('Error getting webhook:', error)
    return null
  }
}
