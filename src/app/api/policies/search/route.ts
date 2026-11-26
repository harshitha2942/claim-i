import { NextRequest, NextResponse } from 'next/server';
import { BACKEND_URL } from '@/lib/backendUrl';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('query') || '';
    const topK = searchParams.get('top_k') || '4';

    const fastApiResponse = await fetch(
      `${BACKEND_URL}/api/policies/search?query=${encodeURIComponent(query)}&top_k=${topK}`,
      { method: 'GET' }
    );

    const data = await fastApiResponse.json();
    return NextResponse.json(data, { status: fastApiResponse.status });
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Policy RAG engine unreachable', details: err.message },
      { status: 503 }
    );
  }
}
