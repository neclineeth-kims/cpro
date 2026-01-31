import { NextRequest, NextResponse } from 'next/server';
import { getMaterialByCode, saveMaterial, getAllMaterial } from '@/lib/db';

// GET - Fetch material by MCode or all material records
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const mCode = searchParams.get('mCode');

    // If no mCode parameter, return all material records
    if (!mCode) {
      const allMaterial = getAllMaterial();
      return NextResponse.json({ data: allMaterial });
    }

    const code = parseInt(mCode, 10);
    if (isNaN(code) || code < 2000 || code > 2999) {
      return NextResponse.json(
        { error: 'MCode must be between 2000 and 2999' },
        { status: 400 }
      );
    }

    const material = getMaterialByCode(code);
    return NextResponse.json({ data: material });
  } catch (error) {
    console.error('Error fetching material:', error);
    return NextResponse.json(
      { error: 'Failed to fetch material data' },
      { status: 500 }
    );
  }
}

// POST - Create or update material
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { MCode, MName, MUnit, MValue } = body;

    // Validation
    if (!MCode || MCode < 2000 || MCode > 2999) {
      return NextResponse.json(
        { error: 'MCode must be between 2000 and 2999' },
        { status: 400 }
      );
    }

    if (!MName || typeof MName !== 'string' || MName.length > 20) {
      return NextResponse.json(
        { error: 'MName must be a string with maximum 20 characters' },
        { status: 400 }
      );
    }

    if (!MUnit || typeof MUnit !== 'string' || MUnit.length > 3) {
      return NextResponse.json(
        { error: 'MUnit must be a string with maximum 3 characters' },
        { status: 400 }
      );
    }

    if (MValue === undefined || MValue === null || isNaN(Number(MValue)) || Number(MValue) < 0) {
      return NextResponse.json(
        { error: 'MValue must be a non-negative number' },
        { status: 400 }
      );
    }

    const result = saveMaterial({
      MCode: parseInt(MCode, 10),
      MName: MName.trim(),
      MUnit: MUnit.trim(),
      MValue: parseFloat(MValue),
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
    console.error('Error saving material:', error);
    return NextResponse.json(
      { error: 'Failed to save material data' },
      { status: 500 }
    );
  }
}
