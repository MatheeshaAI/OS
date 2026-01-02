import Anthropic from '@anthropic-ai/sdk'
import type { Lead, Conversation } from '@/types'
import { calculateConfidence, sanitizeMessage } from '@/lib/utils'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

const MODEL = 'claude-sonnet-4-20250514'

export interface AIResponse {
  message: string
  confidence: number
  needsApproval: boolean
  reasoning?: string
}

export async function generateWhatsAppResponse(
  lead: Lead,
  userMessage: string,
  conversationHistory: Conversation[] = []
): Promise<AIResponse> {
  try {
    const prompt = buildPrompt(lead, userMessage, conversationHistory)

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1000,
      temperature: 0.7,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    })

    const aiMessage = response.content[0].type === 'text'
      ? response.content[0].text
      : ''

    const sanitized = sanitizeMessage(aiMessage)
    const confidence = calculateConfidence(sanitized.length, conversationHistory.length > 0)

    // Determine if approval is needed
    const needsApproval = determineApprovalNeed(lead, sanitized, confidence)

    return {
      message: sanitized,
      confidence,
      needsApproval,
      reasoning: `Generated response based on lead context and conversation history. Confidence: ${confidence}%`,
    }
  } catch (error) {
    console.error('Error generating AI response:', error)
    throw error
  }
}

function buildPrompt(
  lead: Lead,
  userMessage: string,
  conversationHistory: Conversation[]
): string {
  const historyText = conversationHistory
    .slice(-5) // Last 5 messages for context
    .map((conv) => `${conv.sender}: ${conv.message}`)
    .join('\n')

  return `You are an AI assistant for InsuranceMarket.ae, helping qualify leads for insurance products in Dubai, UAE.

Lead Context:
- Name: ${lead.clientName}
- Insurance Type: ${lead.insuranceType}
- Quote Amount: ${lead.quoteAmount ? `AED ${lead.quoteAmount}` : 'Not quoted'}
- Status: ${lead.status}
- Advisor: ${lead.advisor}
${lead.vehicleMake ? `- Vehicle: ${lead.vehicleMake} ${lead.vehicleModel} (${lead.vehicleYear})` : ''}

Previous Messages:
${historyText || 'No previous conversation'}

Incoming Message: "${userMessage}"

Your task:
1. Respond professionally and helpfully
2. Qualify the lead by asking relevant questions about their insurance needs
3. Address objections tactfully and provide reassurance
4. Guide toward next steps (document submission, payment, policy activation)
5. Keep responses concise (2-3 sentences max)
6. Use friendly but professional tone
7. Use proper English grammar and spelling
8. If asked about pricing, refer to the quoted amount above
9. If technical questions arise, suggest speaking with advisor ${lead.advisor}

IMPORTANT:
- Do NOT make promises about coverage without verification
- Do NOT provide medical or legal advice
- Do NOT discuss competitor products
- Do NOT request sensitive information via WhatsApp
- Be empathetic and understanding

Generate a helpful, professional response:`
}

function determineApprovalNeed(
  lead: Lead,
  message: string,
  confidence: number
): boolean {
  // Always need approval if:
  // 1. Lead is not whitelisted (AI not enabled)
  // 2. Confidence is low (<70%)
  // 3. Message contains sensitive topics

  if (!lead.aiEnabled) return true
  if (confidence < 70) return true

  // Check for sensitive keywords
  const sensitiveKeywords = [
    'refund',
    'cancel',
    'complaint',
    'price',
    'discount',
    'coverage',
    'claim',
    'medical',
    'pre-existing',
  ]

  const lowerMessage = message.toLowerCase()
  const hasSensitiveContent = sensitiveKeywords.some((keyword) =>
    lowerMessage.includes(keyword)
  )

  if (hasSensitiveContent) return true

  // Otherwise, auto-approve
  return false
}

export async function classifyIntent(message: string): Promise<string> {
  try {
    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 50,
      temperature: 0.3,
      messages: [
        {
          role: 'user',
          content: `Classify the intent of this WhatsApp message into one category:
- query (asking questions)
- objection (concerns or doubts)
- ready_to_buy (ready to proceed)
- complaint (unhappy or issue)
- other

Message: "${message}"

Reply with only the category name.`,
        },
      ],
    })

    const intent = response.content[0].type === 'text'
      ? response.content[0].text.trim().toLowerCase()
      : 'other'

    return intent
  } catch (error) {
    console.error('Error classifying intent:', error)
    return 'other'
  }
}

export async function extractQualificationData(
  conversationHistory: Conversation[]
): Promise<Record<string, any>> {
  try {
    const messages = conversationHistory
      .map((conv) => `${conv.sender}: ${conv.message}`)
      .join('\n')

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 500,
      temperature: 0.3,
      messages: [
        {
          role: 'user',
          content: `Analyze this conversation and extract qualification data in JSON format:

Conversation:
${messages}

Extract:
- interested: boolean (is the lead genuinely interested?)
- ready_to_buy: boolean (ready to proceed with purchase?)
- objections: string[] (list of concerns raised)
- questions: string[] (list of questions asked)
- next_step: string (recommended next action)

Reply with ONLY valid JSON.`,
        },
      ],
    })

    const jsonText = response.content[0].type === 'text'
      ? response.content[0].text
      : '{}'

    return JSON.parse(jsonText)
  } catch (error) {
    console.error('Error extracting qualification data:', error)
    return {}
  }
}

export async function generateGreeting(lead: Lead): Promise<string> {
  try {
    const prompt = `Generate a friendly, professional WhatsApp greeting for a new insurance lead.

Lead Info:
- Name: ${lead.clientName}
- Insurance Type: ${lead.insuranceType}
- Quote Amount: ${lead.quoteAmount ? `AED ${lead.quoteAmount}` : 'Not available'}

Requirements:
- Personalize with their name
- Reference their quote
- Be warm and welcoming
- Offer to help with questions
- Keep it 2-3 sentences
- Professional but friendly tone

Generate greeting:`

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 200,
      temperature: 0.8,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    })

    return response.content[0].type === 'text'
      ? response.content[0].text.trim()
      : `Hi ${lead.clientName}! I see you received a ${lead.insuranceType} insurance quote. How can I help you today?`
  } catch (error) {
    console.error('Error generating greeting:', error)
    return `Hi ${lead.clientName}! I see you received a ${lead.insuranceType} insurance quote. How can I help you today?`
  }
}
