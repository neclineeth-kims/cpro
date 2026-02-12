import { NextRequest, NextResponse } from 'next/server';
import { getParameters, saveParameters } from '@/lib/db';

// GET - Fetch parameters (currencies + AStuVal)
export async function GET() {
  try {
    const data = getParameters();
    return NextResponse.json({ data });
  } catch (error) {
    console.error('Error fetching parameters:', error);
    return NextResponse.json(
      { error: 'Failed to fetch parameters' },
      { status: 500 }
    );
  }
}

// POST - Save parameters
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { currencies, AStuVal } = body;

    if (!Array.isArray(currencies) || currencies.length !== 5) {
      return NextResponse.json(
        { error: 'Exactly 5 currency rows are required' },
        { status: 400 }
      );
    }

    const aStu = AStuVal !== undefined && AStuVal !== null
      ? Math.min(5, Math.max(1, parseInt(String(AStuVal), 10)))
      : 2;

    const result = saveParameters({
      currencies: currencies.map((c: { ValNo: number; CurName: string; MultFact: number }, i: number) => ({
        ValNo: i + 1,
        CurName: (c.CurName ?? '').toString().slice(0, 4),
        MultFact: parseFloat(Number(c.MultFact).toFixed(2)),
      })),
      AStuVal: aStu,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    console.error('Error saving parameters:', error);
    return NextResponse.json(
      { error: 'Failed to save parameters' },
      { status: 500 }
    );
  }
}
