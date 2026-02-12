import { NextRequest, NextResponse } from 'next/server';
import { getMaterialByCode, saveMaterial, getAllMaterial, getParameters } from '@/lib/db';

// Study value for material: MValue (in MCur) * MultFact[MCur] / MultFact[AStuVal] — used in all calculations
function materialStudyValue(
  MValue: number,
  MCur: number | undefined,
  currencies: { MultFact: number }[],
  AStuVal: number
): number {
  const mCur = MCur && MCur >= 1 && MCur <= 5 ? MCur : 1;
  const multCur = currencies[mCur - 1]?.MultFact ?? 1;
  const multStudy = currencies[AStuVal - 1]?.MultFact ?? 1;
  if (multStudy === 0) return 0;
  return (MValue * multCur) / multStudy;
}

// GET - Fetch material by MCode or all material records (includes studyValue for use in calculations)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const mCode = searchParams.get('mCode');
    const params = getParameters();
    const { currencies, AStuVal } = params;

    // If no mCode parameter, return all material records with studyValue
    if (!mCode) {
      const allMaterial = getAllMaterial();
      const data = allMaterial.map((material) => ({
        ...material,
        studyValue: materialStudyValue(material.MValue, material.MCur, currencies, AStuVal),
      }));
      return NextResponse.json({ data });
    }

    const code = parseInt(mCode, 10);
    if (isNaN(code) || code < 2000 || code > 2999) {
      return NextResponse.json(
        { error: 'MCode must be between 2000 and 2999' },
        { status: 400 }
      );
    }

    const material = getMaterialByCode(code);
    if (!material) {
      return NextResponse.json({ data: null });
    }
    const data = {
      ...material,
      studyValue: materialStudyValue(material.MValue, material.MCur, currencies, AStuVal),
    };
    return NextResponse.json({ data });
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
    const { MCode, MName, MUnit, MValue, MCur } = body;

    // Validation
    const mCodeNum = parseInt(MCode, 10);
    if (isNaN(mCodeNum) || mCodeNum < 2000 || mCodeNum > 2999) {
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

    const mCur =
      MCur !== undefined && MCur !== null && Number(MCur) >= 1 && Number(MCur) <= 5
        ? parseInt(String(MCur), 10)
        : 1;

    const result = saveMaterial({
      MCode: mCodeNum,
      MName: MName.trim(),
      MUnit: MUnit.trim(),
      MValue: parseFloat(MValue),
      MCur,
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
