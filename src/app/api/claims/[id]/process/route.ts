import { NextRequest, NextResponse } from 'next/server';
import { BACKEND_URL } from '@/lib/backendUrl';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const claimId = params.id;
  try {
    const body = await request.json().catch(() => ({}));
    const fastApiResponse = await fetch(`${BACKEND_URL}/api/claims/${claimId}/process`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const data = await fastApiResponse.json();
    return NextResponse.json(data, { status: fastApiResponse.status });
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Backend AI engine unreachable', details: err.message },
      { status: 503 }
    );
  }
}
