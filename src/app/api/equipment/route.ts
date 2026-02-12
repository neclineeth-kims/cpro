import { NextRequest, NextResponse } from 'next/server';
import { getEquipmentByCode, saveEquipment, getAllEquipment, isValidLaborComponentCode, isValidMaterialComponentCode } from '@/lib/db';

// GET - Fetch equipment by ECode or all equipment records
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const eCode = searchParams.get('eCode');

    // If no eCode parameter, return all equipment records
    if (!eCode) {
      const allEquipment = getAllEquipment();
      return NextResponse.json({ data: allEquipment });
    }

    const code = parseInt(eCode, 10);
    if (isNaN(code) || code < 6000 || code > 6999) {
      return NextResponse.json(
        { error: 'ECode must be between 6000 and 6999' },
        { status: 400 }
      );
    }

    const equipment = getEquipmentByCode(code);
    return NextResponse.json({ data: equipment });
  } catch (error) {
    console.error('Error fetching equipment:', error);
    return NextResponse.json(
      { error: 'Failed to fetch equipment data' },
      { status: 500 }
    );
  }
}

// POST - Create or update equipment
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { ECode, EName, EUnit, ETVal, EDeprT, DC, DP, components } = body;

    // Validation
    const eCodeNum = parseInt(ECode, 10);
    if (isNaN(eCodeNum) || eCodeNum < 6000 || eCodeNum > 6999) {
      return NextResponse.json(
        { error: 'ECode must be between 6000 and 6999' },
        { status: 400 }
      );
    }

    if (!EName || typeof EName !== 'string' || EName.length > 20) {
      return NextResponse.json(
        { error: 'EName must be a string with maximum 20 characters' },
        { status: 400 }
      );
    }

    if (!EUnit || typeof EUnit !== 'string' || EUnit.length > 3) {
      return NextResponse.json(
        { error: 'EUnit must be a string with maximum 3 characters' },
        { status: 400 }
      );
    }

    if (ETVal === undefined || ETVal === null || isNaN(Number(ETVal)) || Number(ETVal) < 0) {
      return NextResponse.json(
        { error: 'ETVal must be a non-negative number' },
        { status: 400 }
      );
    }

    if (EDeprT === undefined || EDeprT === null || isNaN(Number(EDeprT)) || Number(EDeprT) <= 0) {
      return NextResponse.json(
        { error: 'EDeprT must be a positive number' },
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
      const compCode = String(component.code).trim();
      if (!compCode) {
        return NextResponse.json(
          { error: 'Each component must have a code' },
          { status: 400 }
        );
      }
      if (component.type === 'labor' && !isValidLaborComponentCode(compCode)) {
        return NextResponse.json(
          { error: 'Labor code must be between 1000 and 1999' },
          { status: 400 }
        );
      }
      if (component.type === 'material' && !isValidMaterialComponentCode(compCode)) {
        return NextResponse.json(
          { error: 'Material code must be between 2000 and 2999' },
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

    const result = saveEquipment({
      ECode: eCodeNum,
      EName: EName.trim(),
      EUnit: EUnit.trim(),
      ETVal: parseFloat(ETVal),
      EDeprT: parseFloat(EDeprT),
      DC: parseFloat(DC),
      DP: parseFloat(DP),
      components: components.map((comp: { code: string | number; quantity: number; type: string }) => ({
        code: String(comp.code).trim(),
        quantity: parseFloat(Number(comp.quantity).toString()),
        type: comp.type as 'labor' | 'material',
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
    console.error('Error saving equipment:', error);
    return NextResponse.json(
      { error: 'Failed to save equipment data' },
      { status: 500 }
    );
  }
}
