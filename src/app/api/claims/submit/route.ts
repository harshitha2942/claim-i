import { NextRequest, NextResponse } from 'next/server';
import { BACKEND_URL } from '@/lib/backendUrl';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const fastApiResponse = await fetch(`${BACKEND_URL}/api/claims/submit`, {
      method: 'POST',
      body: formData,
    });

    const data = await fastApiResponse.json();
    return NextResponse.json(data, { status: fastApiResponse.status });
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Backend claims ingestion service unreachable', details: err.message },
      { status: 503 }
    );
  }
}
