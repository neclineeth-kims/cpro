import { NextRequest, NextResponse } from 'next/server';
import { getBillOfQuantityByCode, saveBillOfQuantity, getAllBillOfQuantity } from '@/lib/db';

// GET - Fetch bill of quantity by BCode or all bill of quantity records
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const bCode = searchParams.get('bCode');

    // If no bCode parameter, return all bill of quantity records
    if (!bCode) {
      const allBillOfQuantity = getAllBillOfQuantity();
      return NextResponse.json({ data: allBillOfQuantity });
    }

    const code = parseInt(bCode, 10);
    if (isNaN(code) || code < 9000 || code > 9999) {
      return NextResponse.json(
        { error: 'BCode must be between 9000 and 9999' },
        { status: 400 }
      );
    }

    const billOfQuantity = getBillOfQuantityByCode(code);
    return NextResponse.json({ data: billOfQuantity });
  } catch (error) {
    console.error('Error fetching bill of quantity:', error);
    return NextResponse.json(
      { error: 'Failed to fetch bill of quantity data' },
      { status: 500 }
    );
  }
}

// POST - Create or update bill of quantity
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { BCode, BName, BUnit, BVal, DC, DP, components } = body;

    // Validation
    if (!BCode || BCode < 9000 || BCode > 9999) {
      return NextResponse.json(
        { error: 'BCode must be between 9000 and 9999' },
        { status: 400 }
      );
    }

    if (!BName || typeof BName !== 'string' || BName.length > 30) {
      return NextResponse.json(
        { error: 'BName must be a string with maximum 30 characters' },
        { status: 400 }
      );
    }

    if (!BUnit || typeof BUnit !== 'string' || BUnit.length > 3) {
      return NextResponse.json(
        { error: 'BUnit must be a string with maximum 3 characters' },
        { status: 400 }
      );
    }

    if (BVal === undefined || BVal === null || isNaN(Number(BVal)) || Number(BVal) < 0) {
      return NextResponse.json(
        { error: 'BVal must be a non-negative number' },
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
      if (component.code < 7000 || component.code > 7999) {
        return NextResponse.json(
          { error: 'Component code must be an analysis code between 7000 and 7999' },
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

    const result = saveBillOfQuantity({
      BCode: parseInt(BCode, 10),
      BName: BName.trim(),
      BUnit: BUnit.trim(),
      BVal: parseFloat(BVal),
      DC: parseFloat(DC),
      DP: parseFloat(DP),
      components: components.map((comp: any) => ({
        code: parseInt(comp.code, 10),
        quantity: parseFloat(comp.quantity),
        type: comp.type || 'analysis',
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
    console.error('Error saving bill of quantity:', error);
    return NextResponse.json(
      { error: 'Failed to save bill of quantity data' },
      { status: 500 }
    );
  }
}
