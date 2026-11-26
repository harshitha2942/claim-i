import { NextRequest, NextResponse } from 'next/server';
import { BACKEND_URL } from '@/lib/backendUrl';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const claimId = params.id;
  try {
    const fastApiResponse = await fetch(`${BACKEND_URL}/api/claims/${claimId}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    const data = await fastApiResponse.json();
    return NextResponse.json(data, { status: fastApiResponse.status });
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Backend claim detail unreachable', details: err.message },
      { status: 503 }
    );
  }
}
