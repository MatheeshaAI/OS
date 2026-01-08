import { NextRequest, NextResponse } from 'next/server'
import { orchestrator } from '@/lib/services/orchestrator'
import { parseEmailSubject, extractClientEmail } from '@/lib/utils'
import type { ApiResponse } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate webhook secret
    const secret = request.headers.get('x-webhook-secret')
    if (secret !== process.env.N8N_WEBHOOK_SECRET) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Parse email data
    const { subject, cc } = body

    const parsed = parseEmailSubject(subject)
    if (!parsed) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Invalid email format' },
        { status: 400 }
      )
    }

    // Extract client email from CC
    const clientEmail = extractClientEmail(cc || [])

    // Execute email to Notion workflow
    await orchestrator.executeEmailToNotionWorkflow({
      referenceNumber: parsed.referenceNumber,
      clientName: parsed.clientName,
      clientEmail: clientEmail || undefined,
      insuranceType: parsed.insuranceType,
      advisor: parsed.advisor,
    })

    return NextResponse.json<ApiResponse>({
      success: true,
      message: 'Email processed successfully',
      data: { referenceNumber: parsed.referenceNumber },
    })
  } catch (error) {
    console.error('Error processing email:', error)
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
