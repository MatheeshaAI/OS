import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPhoneNumber(phone: string): string {
  // Ensure phone number is in WhatsApp format (+971...)
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.startsWith('971')) {
    return `+${cleaned}`
  }
  if (cleaned.startsWith('0')) {
    return `+971${cleaned.slice(1)}`
  }
  return `+971${cleaned}`
}

export function parseReferenceNumber(subject: string): string | null {
  // Extract reference like HEA-Z4Q2NFV7 from email subject
  const match = subject.match(/([A-Z]{3}-[A-Z0-9]+)/)
  return match ? match[1] : null
}

export function parseEmailSubject(subject: string) {
  // Parse "Ch Si's Health Insurance with Alfred HEA-Z4Q2NFV7"
  const regex = /(.+)'s (.+) with (.+) ([A-Z]{3}-[A-Z0-9]+)/
  const match = subject.match(regex)

  if (!match) return null

  return {
    clientName: match[1],
    insuranceType: match[2],
    advisor: match[3],
    referenceNumber: match[4]
  }
}

export function extractClientEmail(ccEmails: string[]): string | null {
  // Filter out internal emails and return client email
  const internalDomains = ['insurancemarket.ae', 'notify.insurancemarket.ae']
  const clientEmail = ccEmails.find(email =>
    !internalDomains.some(domain => email.includes(domain))
  )
  return clientEmail || null
}

export function calculateConfidence(messageLength: number, hasContext: boolean): number {
  // Simple confidence calculation for AI responses
  let confidence = 70

  if (hasContext) confidence += 15
  if (messageLength > 50 && messageLength < 200) confidence += 10
  if (messageLength <= 50) confidence -= 10

  return Math.min(Math.max(confidence, 0), 100)
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-AE', {
    style: 'currency',
    currency: 'AED',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('en-AE', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(d)
}

export function getTimeAgo(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  const seconds = Math.floor((now.getTime() - d.getTime()) / 1000)

  if (seconds < 60) return `${seconds}s ago`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  return `${Math.floor(seconds / 86400)}d ago`
}

export function sanitizeMessage(message: string): string {
  // Remove potentially harmful content from messages
  return message
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .trim()
}

export function generateTaskId(): string {
  return `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}
