import { NextRequest, NextResponse } from 'next/server';
import { BACKEND_URL } from '@/lib/backendUrl';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const claimId = params.id;
  try {
    // Proxy request to FastAPI backend
    const fastApiResponse = await fetch(`${BACKEND_URL}/api/claims/${claimId}/report/pdf`, {
      method: 'GET',
    });

    if (!fastApiResponse.ok) {
      return NextResponse.json(
        { error: 'Failed to generate PDF report from backend' },
        { status: fastApiResponse.status }
      );
    }

    const pdfBuffer = await fastApiResponse.arrayBuffer();

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="ClaimSense_Assessment_${claimId}.pdf"`,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Backend AI engine unreachable', details: err.message },
      { status: 503 }
    );
  }
}
