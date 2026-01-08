import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { sendWhatsAppMessage } from '@/lib/services/whatsapp'
import { updateLead } from '@/lib/db/notion'
import { deleteApprovalRequest } from '@/lib/db/redis'
import type { ApiResponse } from '@/types'

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { approvalId, leadId, phone, message } = body

    if (!approvalId || !phone || !message) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Send WhatsApp message
    const sent = await sendWhatsAppMessage(phone, message)

    if (!sent) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Failed to send WhatsApp message' },
        { status: 500 }
      )
    }

    // Update lead's last contact
    if (leadId) {
      await updateLead(leadId, {
        lastContact: new Date().toISOString(),
        conversationCount: undefined, // Will be incremented separately
      })
    }

    // Remove from approval queue
    await deleteApprovalRequest(approvalId)

    return NextResponse.json<ApiResponse>({
      success: true,
      message: 'Message approved and sent',
    })
  } catch (error) {
    console.error('Error approving message:', error)
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
