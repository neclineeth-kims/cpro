import { NextRequest, NextResponse } from 'next/server';
import { getLaborByCode, saveLabor, getAllLabor, getParameters } from '@/lib/db';

// Study value for labor: LValue (in LCur) * MultFact[LCur] / MultFact[AStuVal] — used in all calculations
function laborStudyValue(
  LValue: number,
  LCur: number | undefined,
  currencies: { MultFact: number }[],
  AStuVal: number
): number {
  const lCur = LCur && LCur >= 1 && LCur <= 5 ? LCur : 1;
  const multCur = currencies[lCur - 1]?.MultFact ?? 1;
  const multStudy = currencies[AStuVal - 1]?.MultFact ?? 1;
  if (multStudy === 0) return 0;
  return (LValue * multCur) / multStudy;
}

// GET - Fetch labor by LCode or all labor records (includes studyValue for use in calculations)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const lCode = searchParams.get('lCode');
    const params = getParameters();
    const { currencies, AStuVal } = params;

    // If no lCode parameter, return all labor records with studyValue
    if (!lCode) {
      const allLabor = getAllLabor();
      const data = allLabor.map((labor) => ({
        ...labor,
        studyValue: laborStudyValue(labor.LValue, labor.LCur, currencies, AStuVal),
      }));
      return NextResponse.json({ data });
    }

    const code = parseInt(lCode, 10);
    if (isNaN(code) || code < 1000 || code > 1999) {
      return NextResponse.json(
        { error: 'LCode must be between 1000 and 1999' },
        { status: 400 }
      );
    }

    const labor = getLaborByCode(code);
    if (!labor) {
      return NextResponse.json({ data: null });
    }
    const data = {
      ...labor,
      studyValue: laborStudyValue(labor.LValue, labor.LCur, currencies, AStuVal),
    };
    return NextResponse.json({ data });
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
    const { LCode, LName, LUnit, LValue, LCur } = body;

    // Validation
    const lCodeNum = parseInt(LCode, 10);
    if (isNaN(lCodeNum) || lCodeNum < 1000 || lCodeNum > 1999) {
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

    const lCur =
      LCur !== undefined && LCur !== null && Number(LCur) >= 1 && Number(LCur) <= 5
        ? parseInt(String(LCur), 10)
        : 1;

    const result = saveLabor({
      LCode: lCodeNum,
      LName: LName.trim(),
      LUnit: LUnit.trim(),
      LValue: parseFloat(LValue),
      LCur,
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
