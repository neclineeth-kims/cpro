import { NextResponse } from 'next/server';
import { resolveProjectSummary } from '@/lib/db';

export async function GET() {
  try {
    const summary = resolveProjectSummary();
    return NextResponse.json({ data: summary });
  } catch (error) {
    console.error('Error resolving project summary:', error);
    return NextResponse.json(
      { error: 'Failed to resolve project summary' },
      { status: 500 }
    );
  }
}
