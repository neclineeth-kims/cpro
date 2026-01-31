import { NextRequest, NextResponse } from 'next/server';
import { getLaborByCode, saveLabor, getAllLabor } from '@/lib/db';

// GET - Fetch labor by LCode or all labor records
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const lCode = searchParams.get('lCode');

    // If no lCode parameter, return all labor records
    if (!lCode) {
      const allLabor = getAllLabor();
      return NextResponse.json({ data: allLabor });
    }

    const code = parseInt(lCode, 10);
    if (isNaN(code) || code < 1000 || code > 1999) {
      return NextResponse.json(
        { error: 'LCode must be between 1000 and 1999' },
        { status: 400 }
      );
    }

    const labor = getLaborByCode(code);
    return NextResponse.json({ data: labor });
  } catch (error) {
    console.error('Error fetching labor:', error);
    return NextResponse.json(
      { error: 'Failed to fetch labor data' },
      { status: 500 }
    );
  }
}

// POST - Create or update labor
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { LCode, LName, LUnit, LValue } = body;

    // Validation
    if (!LCode || LCode < 1000 || LCode > 1999) {
      return NextResponse.json(
        { error: 'LCode must be between 1000 and 1999' },
        { status: 400 }
      );
    }

    if (!LName || typeof LName !== 'string' || LName.length > 20) {
      return NextResponse.json(
        { error: 'LName must be a string with maximum 20 characters' },
        { status: 400 }
      );
    }

    if (!LUnit || typeof LUnit !== 'string' || LUnit.length > 3) {
      return NextResponse.json(
        { error: 'LUnit must be a string with maximum 3 characters' },
        { status: 400 }
      );
    }

    if (LValue === undefined || LValue === null || isNaN(Number(LValue)) || Number(LValue) < 0) {
      return NextResponse.json(
        { error: 'LValue must be a non-negative number' },
        { status: 400 }
      );
    }

    const result = saveLabor({
      LCode: parseInt(LCode, 10),
      LName: LName.trim(),
      LUnit: LUnit.trim(),
      LValue: parseFloat(LValue),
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
  } catch (error: any) {
    console.error('Error saving labor:', error);
    return NextResponse.json(
      { error: 'Failed to save labor data' },
      { status: 500 }
    );
  }
}
