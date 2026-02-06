'use client';

import { useState, useEffect } from 'react';
import { formatNumber } from '@/lib/format';

interface MaterialRecord {
  MCode: number;
  MName: string;
  MUnit: string;
  MValue: number;
}

interface AnalysisComponent {
  code: number;
  quantity: number;
  type: 'labor' | 'material' | 'equipment';
  DCA?: number;
  DPA?: number;
}

interface AnalysisRecord {
  ACode: number;
  AName: string;
  AUnit: string;
  AVal: number;
  DC: number;
  DP: number;
  components: AnalysisComponent[];
}

interface BillOfQuantityComponent {
  code: number;
  quantity: number;
  type: 'analysis';
  DCA?: number;
  DPA?: number;
}

interface BillOfQuantityRecord {
  BCode: number;
  BName: string;
  BUnit: string;
  BVal: number;
  DC: number;
  DP: number;
  components: BillOfQuantityComponent[];
}

interface MaterialTotal {
  MCode: number;
  MName: string;
  MUnit: string;
  MTotal: number;
  MCost: number;
}

export default function MaterialTotalPage() {
  const [materialTotals, setMaterialTotals] = useState<MaterialTotal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch all required data
    Promise.all([
      fetch('/api/material').then((res) => res.json()),
      fetch('/api/analysis').then((res) => res.json()),
      fetch('/api/bill-of-quantity').then((res) => res.json()),
    ])
      .then(([materialData, analysisData, boqData]) => {
        const materialRecords: MaterialRecord[] = materialData.data || [];
        const analysisRecords: AnalysisRecord[] = analysisData.data || [];
        const boqRecords: BillOfQuantityRecord[] = boqData.data || [];

        // Create a map of analysis records by code for quick lookup
        const analysisMap = new Map<number, AnalysisRecord>();
        analysisRecords.forEach((analysis) => {
          analysisMap.set(analysis.ACode, analysis);
        });

        // Create a map of material records by code for quick lookup
        const materialMap = new Map<number, MaterialRecord>();
        materialRecords.forEach((material) => {
          materialMap.set(material.MCode, material);
        });

        // Calculate material totals
        // Map to store total quantity for each material code
        const materialTotalMap = new Map<number, number>();

        // Iterate through all Bill of Quantity records
        boqRecords.forEach((boq) => {
          // Iterate through BOQ components (which are analyses)
          boq.components.forEach((boqComponent) => {
            if (boqComponent.type === 'analysis') {
              const analysis = analysisMap.get(boqComponent.code);
              if (analysis) {
                // Iterate through analysis components to find material
                analysis.components.forEach((analysisComponent) => {
                  if (analysisComponent.type === 'material') {
                    const materialCode = analysisComponent.code;
                    // Calculate: BOQ analysis quantity * analysis material quantity
                    const materialQuantity =
                      boqComponent.quantity * analysisComponent.quantity;

                    // Add to total for this material code
                    const currentTotal = materialTotalMap.get(materialCode) || 0;
                    materialTotalMap.set(materialCode, currentTotal + materialQuantity);
                  }
                });
              }
            }
          });
        });

        // Convert map to array and include material details
        const totals: MaterialTotal[] = Array.from(materialTotalMap.entries())
          .map(([mCode, mTotal]) => {
            const material = materialMap.get(mCode);
            if (material) {
              const mCost = mTotal * material.MValue;
              return {
                MCode: mCode,
                MName: material.MName,
                MUnit: material.MUnit,
                MTotal: mTotal,
                MCost: mCost,
              };
            }
            return null;
          })
          .filter((item): item is MaterialTotal => item !== null)
          .sort((a, b) => a.MCode - b.MCode);

        setMaterialTotals(totals);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching data:', error);
        setLoading(false);
      });
  }, []);

  // Calculate total of all MTotal values
  const grandTotal = materialTotals.reduce((sum, item) => sum + item.MTotal, 0);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <a
            href="/display"
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium"
          >
            ← Back to Display Options
          </a>
        </div>
        <div className="bg-white dark:bg-zinc-900 shadow-lg rounded-lg p-8">
          <h1 className="text-3xl font-bold text-black dark:text-zinc-50 mb-2">
            Material Total
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 mb-8">
            View total quantities of material codes used across all Bill of Quantity items. 
            Totals are calculated from Bill of Quantity analysis components.
          </p>

          {loading ? (
            <div className="text-center py-8 text-zinc-600 dark:text-zinc-400">
              Loading material total data...
            </div>
          ) : materialTotals.length === 0 ? (
            <div className="text-center py-8 text-zinc-600 dark:text-zinc-400">
              No material totals found. Add Bill of Quantity records with analysis components that include material.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-green-50 dark:bg-green-900/20">
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-left text-sm font-semibold text-black dark:text-zinc-50">
                      MCode
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-left text-sm font-semibold text-black dark:text-zinc-50">
                      MName
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-left text-sm font-semibold text-black dark:text-zinc-50">
                      MUnit
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-right text-sm font-semibold text-black dark:text-zinc-50">
                      MTotal
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-right text-sm font-semibold text-black dark:text-zinc-50">
                      MCost
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {materialTotals.map((item) => (
                    <tr
                      key={item.MCode}
                      className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                    >
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50">
                        {item.MCode}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50">
                        {item.MName}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50">
                        {item.MUnit}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50 text-right">
                        {formatNumber(item.MTotal, 2)}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50 text-right">
                        {formatNumber(item.MCost, 2)}
                      </td>
                    </tr>
                  ))}
                  {/* Total Row */}
                  {materialTotals.length > 0 && (
                    <tr className="bg-green-100 dark:bg-green-900/30 font-bold">
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50 font-bold" colSpan={3}>
                        Total Value
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm font-bold text-green-600 dark:text-green-400 text-right">
                        {formatNumber(grandTotal, 2)}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm font-bold text-green-600 dark:text-green-400 text-right">
                        {formatNumber(materialTotals.reduce((sum, item) => sum + item.MCost, 0), 2)}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
