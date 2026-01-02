import { NextRequest, NextResponse } from 'next/server'
import { orchestrator } from '@/lib/services/orchestrator'
import { parseIncomingMessage } from '@/lib/services/whatsapp'
import { getLeadByPhone } from '@/lib/db/notion'
import { getCachedLeadByPhone, cacheConversation } from '@/lib/db/redis'
import { generateWhatsAppResponse } from '@/lib/services/claude'
import { createConversation, createApprovalRequest } from '@/lib/db/notion'
import { generateTaskId } from '@/lib/utils'
import type { ApiResponse, Conversation } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Parse incoming WhatsApp message
    const message = parseIncomingMessage(body)
    if (!message) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Invalid message format' },
        { status: 400 }
      )
    }

    // Get lead by phone number
    let lead = await getCachedLeadByPhone(message.from)
    if (!lead) {
      lead = await getLeadByPhone(message.from)
    }

    if (!lead) {
      // Unknown contact - log and ignore for now
      console.log('Unknown WhatsApp contact:', message.from)
      return NextResponse.json<ApiResponse>({
        success: true,
        message: 'Message logged - unknown contact',
      })
    }

    // Log incoming conversation
    const incomingConv: Partial<Conversation> = {
      id: generateTaskId(),
      leadId: lead.id,
      timestamp: message.timestamp,
      direction: 'Inbound',
      sender: 'Client',
      message: message.message,
      status: 'Sent',
    }

    await createConversation(incomingConv)
    await cacheConversation(message.from, incomingConv as Conversation)

    // Generate AI response
    const conversationHistory = [] // TODO: Get from cache
    const aiResponse = await generateWhatsAppResponse(
      lead,
      message.message,
      conversationHistory
    )

    // Create outgoing conversation record
    const outgoingConv: Partial<Conversation> = {
      id: generateTaskId(),
      leadId: lead.id,
      timestamp: new Date().toISOString(),
      direction: 'Outbound',
      sender: 'AI',
      message: aiResponse.message,
      status: aiResponse.needsApproval ? 'Pending' : 'Sent',
      aiConfidence: aiResponse.confidence,
    }

    await createConversation(outgoingConv)

    if (aiResponse.needsApproval) {
      // Create approval request
      const approvalId = generateTaskId()
      await createApprovalRequest({
        id: approvalId,
        leadId: lead.id,
        proposedMessage: aiResponse.message,
        status: 'Pending',
        requestedAt: new Date().toISOString(),
        aiConfidence: aiResponse.confidence,
        reasoning: aiResponse.reasoning,
      })

      // Notify admin via orchestrator
      await orchestrator.handleApprovalNeeded({
        leadId: lead.id,
        proposedMessage: aiResponse.message,
        confidence: aiResponse.confidence,
      })
    } else {
      // Auto-send (whitelist approved)
      // TODO: Implement auto-send logic
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      message: 'WhatsApp message processed',
      data: {
        needsApproval: aiResponse.needsApproval,
        confidence: aiResponse.confidence,
      },
    })
  } catch (error) {
    console.error('Error processing WhatsApp message:', error)
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
