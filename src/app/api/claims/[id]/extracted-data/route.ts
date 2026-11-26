import { NextRequest, NextResponse } from 'next/server';
import { BACKEND_URL } from '@/lib/backendUrl';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const claimId = params.id;
  try {
    const body = await request.json();
    const fastApiResponse = await fetch(`${BACKEND_URL}/api/claims/${claimId}/extracted-data`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const data = await fastApiResponse.json();
    return NextResponse.json(data, { status: fastApiResponse.status });
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Backend extracted-data update unreachable', details: err.message },
      { status: 503 }
    );
  }
}
