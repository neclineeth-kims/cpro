import { NextRequest, NextResponse } from 'next/server';
import { getAnalysisByCode, saveAnalysis, getAllAnalysis } from '@/lib/db';

// GET - Fetch analysis by ACode or all analysis records
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const aCode = searchParams.get('aCode');

    // If no aCode parameter, return all analysis records
    if (!aCode) {
      const allAnalysis = getAllAnalysis();
      return NextResponse.json({ data: allAnalysis });
    }

    const code = parseInt(aCode, 10);
    if (isNaN(code) || code < 7000 || code > 7999) {
      return NextResponse.json(
        { error: 'ACode must be between 7000 and 7999' },
        { status: 400 }
      );
    }

    const analysis = getAnalysisByCode(code);
    return NextResponse.json({ data: analysis });
  } catch (error) {
    console.error('Error fetching analysis:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analysis data' },
      { status: 500 }
    );
  }
}

// POST - Create or update analysis
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { ACode, AName, AUnit, AVal, DC, DP, components } = body;

    // Validation
    if (!ACode || ACode < 7000 || ACode > 7999) {
      return NextResponse.json(
        { error: 'ACode must be between 7000 and 7999' },
        { status: 400 }
      );
    }

    if (!AName || typeof AName !== 'string' || AName.length > 20) {
      return NextResponse.json(
        { error: 'AName must be a string with maximum 20 characters' },
        { status: 400 }
      );
    }

    if (!AUnit || typeof AUnit !== 'string' || AUnit.length > 3) {
      return NextResponse.json(
        { error: 'AUnit must be a string with maximum 3 characters' },
        { status: 400 }
      );
    }

    if (AVal === undefined || AVal === null || isNaN(Number(AVal)) || Number(AVal) < 0) {
      return NextResponse.json(
        { error: 'AVal must be a non-negative number' },
        { status: 400 }
      );
    }

    if (DC === undefined || DC === null || isNaN(Number(DC)) || Number(DC) < 0) {
      return NextResponse.json(
        { error: 'DC must be a non-negative number' },
        { status: 400 }
      );
    }

    if (DP === undefined || DP === null || isNaN(Number(DP)) || Number(DP) < 0) {
      return NextResponse.json(
        { error: 'DP must be a non-negative number' },
        { status: 400 }
      );
    }

    // Validate components
    if (!components || !Array.isArray(components)) {
      return NextResponse.json(
        { error: 'Components must be an array' },
        { status: 400 }
      );
    }

    // Validate each component
    for (const component of components) {
      if (!component.code || isNaN(Number(component.code))) {
        return NextResponse.json(
          { error: 'Each component must have a valid code' },
          { status: 400 }
        );
      }
      if (component.type === 'labor' && (component.code < 1000 || component.code > 1999)) {
        return NextResponse.json(
          { error: 'Labor code must be between 1000 and 1999' },
          { status: 400 }
        );
      }
      if (component.type === 'material' && (component.code < 2000 || component.code > 2999)) {
        return NextResponse.json(
          { error: 'Material code must be between 2000 and 2999' },
          { status: 400 }
        );
      }
      if (component.type === 'equipment' && (component.code < 6000 || component.code > 6999)) {
        return NextResponse.json(
          { error: 'Equipment code must be between 6000 and 6999' },
          { status: 400 }
        );
      }
      if (!component.quantity || isNaN(Number(component.quantity)) || Number(component.quantity) <= 0) {
        return NextResponse.json(
          { error: 'Each component must have a valid positive quantity' },
          { status: 400 }
        );
      }
    }

    const result = saveAnalysis({
      ACode: parseInt(ACode, 10),
      AName: AName.trim(),
      AUnit: AUnit.trim(),
      AVal: parseFloat(AVal),
      DC: parseFloat(DC),
      DP: parseFloat(DP),
      components: components.map((comp: any) => ({
        code: parseInt(comp.code, 10),
        quantity: parseFloat(comp.quantity),
        type: comp.type,
        DCA: comp.DCA !== undefined ? parseFloat(comp.DCA) : undefined,
        DPA: comp.DPA !== undefined ? parseFloat(comp.DPA) : undefined,
      })),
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
    console.error('Error saving analysis:', error);
    return NextResponse.json(
      { error: 'Failed to save analysis data' },
      { status: 500 }
    );
  }
}
