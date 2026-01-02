import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getAllLeads, getLeadByReference } from '@/lib/db/notion'
import type { ApiResponse } from '@/types'

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get query parameters
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status') || undefined
    const insuranceType = searchParams.get('insuranceType') || undefined
    const leadSource = searchParams.get('leadSource') || undefined
    const reference = searchParams.get('reference')

    // If reference provided, get single lead
    if (reference) {
      const lead = await getLeadByReference(reference)
      return NextResponse.json<ApiResponse>({
        success: true,
        data: lead,
      })
    }

    // Otherwise, get all leads with filters
    const leads = await getAllLeads({
      status,
      insuranceType,
      leadSource,
    })

    return NextResponse.json<ApiResponse>({
      success: true,
      data: leads,
    })
  } catch (error) {
    console.error('Error getting leads:', error)
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
