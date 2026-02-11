import { NextRequest, NextResponse } from 'next/server';
import { getBOQByCode, saveBOQ, getAllBOQ } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const bCode = searchParams.get('bCode');

    if (!bCode) {
      const allBOQ = getAllBOQ();
      return NextResponse.json({ data: allBOQ });
    }

    const code = parseInt(bCode, 10);
    if (isNaN(code) || code < 9000 || code > 9999) {
      return NextResponse.json(
        { error: 'BCode must be between 9000 and 9999' },
        { status: 400 }
      );
    }

    const boq = getBOQByCode(code);
    return NextResponse.json({ data: boq });
  } catch (error) {
    console.error('Error fetching BOQ:', error);
    return NextResponse.json(
      { error: 'Failed to fetch BOQ data' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { BCode, BDef, BUnit, BQty, components } = body;

    if (!BCode || BCode < 9000 || BCode > 9999) {
      return NextResponse.json(
        { error: 'BCode must be between 9000 and 9999' },
        { status: 400 }
      );
    }

    if (!BDef || typeof BDef !== 'string' || BDef.length > 30) {
      return NextResponse.json(
        { error: 'BDef must be a string with maximum 30 characters' },
        { status: 400 }
      );
    }

    if (!BUnit || typeof BUnit !== 'string' || BUnit.length > 3) {
      return NextResponse.json(
        { error: 'BUnit must be a string with maximum 3 characters' },
        { status: 400 }
      );
    }

    if (BQty === undefined || BQty === null || isNaN(Number(BQty)) || Number(BQty) < 0) {
      return NextResponse.json(
        { error: 'BQty must be a non-negative number' },
        { status: 400 }
      );
    }

    if (!components || !Array.isArray(components)) {
      return NextResponse.json(
        { error: 'Components must be an array' },
        { status: 400 }
      );
    }

    for (const component of components) {
      if (!component.code || isNaN(Number(component.code))) {
        return NextResponse.json(
          { error: 'Each component must have a valid code' },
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

    const result = saveBOQ({
      BCode: parseInt(BCode, 10),
      BDef: BDef.trim(),
      BUnit: BUnit.trim(),
      BQty: parseFloat(BQty),
      components: components.map((comp: any) => ({
        code: parseInt(comp.code, 10),
        quantity: parseFloat(comp.quantity),
        type: comp.type,
      })),
    });

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: result.message });
  } catch (error: any) {
    console.error('Error saving BOQ:', error);
    return NextResponse.json(
      { error: 'Failed to save BOQ data' },
      { status: 500 }
    );
  }
}
