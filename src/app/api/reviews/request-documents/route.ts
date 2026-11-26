import { NextRequest, NextResponse } from 'next/server';
import { BACKEND_URL } from '@/lib/backendUrl';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const fastApiResponse = await fetch(`${BACKEND_URL}/api/reviews/request-documents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const data = await fastApiResponse.json();
    return NextResponse.json(data, { status: fastApiResponse.status });
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Backend document request service unreachable', details: err.message },
      { status: 503 }
    );
  }
}
