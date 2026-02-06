'use client';

import { useState, useEffect } from 'react';
import { formatNumber } from '@/lib/format';

interface LaborRecord {
  LCode: number;
  LName: string;
  LUnit: string;
  LValue: number;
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

interface LaborTotal {
  LCode: number;
  LName: string;
  LUnit: string;
  LTotal: number;
  LCost: number;
}

export default function LaborTotalPage() {
  const [laborTotals, setLaborTotals] = useState<LaborTotal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch all required data
    Promise.all([
      fetch('/api/labor').then((res) => res.json()),
      fetch('/api/analysis').then((res) => res.json()),
      fetch('/api/bill-of-quantity').then((res) => res.json()),
    ])
      .then(([laborData, analysisData, boqData]) => {
        const laborRecords: LaborRecord[] = laborData.data || [];
        const analysisRecords: AnalysisRecord[] = analysisData.data || [];
        const boqRecords: BillOfQuantityRecord[] = boqData.data || [];

        // Create a map of analysis records by code for quick lookup
        const analysisMap = new Map<number, AnalysisRecord>();
        analysisRecords.forEach((analysis) => {
          analysisMap.set(analysis.ACode, analysis);
        });

        // Create a map of labor records by code for quick lookup
        const laborMap = new Map<number, LaborRecord>();
        laborRecords.forEach((labor) => {
          laborMap.set(labor.LCode, labor);
        });

        // Calculate labor totals
        // Map to store total quantity for each labor code
        const laborTotalMap = new Map<number, number>();

        // Iterate through all Bill of Quantity records
        boqRecords.forEach((boq) => {
          // Iterate through BOQ components (which are analyses)
          boq.components.forEach((boqComponent) => {
            if (boqComponent.type === 'analysis') {
              const analysis = analysisMap.get(boqComponent.code);
              if (analysis) {
                // Iterate through analysis components to find labor
                analysis.components.forEach((analysisComponent) => {
                  if (analysisComponent.type === 'labor') {
                    const laborCode = analysisComponent.code;
                    // Calculate: BOQ analysis quantity * analysis labor quantity
                    const laborQuantity =
                      boqComponent.quantity * analysisComponent.quantity;

                    // Add to total for this labor code
                    const currentTotal = laborTotalMap.get(laborCode) || 0;
                    laborTotalMap.set(laborCode, currentTotal + laborQuantity);
                  }
                });
              }
            }
          });
        });

        // Convert map to array and include labor details
        const totals: LaborTotal[] = Array.from(laborTotalMap.entries())
          .map(([lCode, lTotal]) => {
            const labor = laborMap.get(lCode);
            if (labor) {
              const lCost = lTotal * labor.LValue;
              return {
                LCode: lCode,
                LName: labor.LName,
                LUnit: labor.LUnit,
                LTotal: lTotal,
                LCost: lCost,
              };
            }
            return null;
          })
          .filter((item): item is LaborTotal => item !== null)
          .sort((a, b) => a.LCode - b.LCode);

        setLaborTotals(totals);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching data:', error);
        setLoading(false);
      });
  }, []);

  // Calculate total of all LTotal values
  const grandTotal = laborTotals.reduce((sum, item) => sum + item.LTotal, 0);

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
            Labor Total
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 mb-8">
            View total quantities of labor codes used across all Bill of Quantity items. 
            Totals are calculated from Bill of Quantity analysis components.
          </p>

          {loading ? (
            <div className="text-center py-8 text-zinc-600 dark:text-zinc-400">
              Loading labor total data...
            </div>
          ) : laborTotals.length === 0 ? (
            <div className="text-center py-8 text-zinc-600 dark:text-zinc-400">
              No labor totals found. Add Bill of Quantity records with analysis components that include labor.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-blue-50 dark:bg-blue-900/20">
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-left text-sm font-semibold text-black dark:text-zinc-50">
                      LCode
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-left text-sm font-semibold text-black dark:text-zinc-50">
                      LName
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-left text-sm font-semibold text-black dark:text-zinc-50">
                      LUnit
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-right text-sm font-semibold text-black dark:text-zinc-50">
                      LTotal
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-right text-sm font-semibold text-black dark:text-zinc-50">
                      LCost
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {laborTotals.map((item) => (
                    <tr
                      key={item.LCode}
                      className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                    >
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50">
                        {item.LCode}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50">
                        {item.LName}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50">
                        {item.LUnit}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50 text-right">
                        {formatNumber(item.LTotal, 2)}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50 text-right">
                        {formatNumber(item.LCost, 2)}
                      </td>
                    </tr>
                  ))}
                  {/* Total Row */}
                  {laborTotals.length > 0 && (
                    <tr className="bg-blue-100 dark:bg-blue-900/30 font-bold">
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50 font-bold" colSpan={3}>
                        Total Value
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm font-bold text-blue-600 dark:text-blue-400 text-right">
                        {formatNumber(grandTotal, 2)}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm font-bold text-blue-600 dark:text-blue-400 text-right">
                        {formatNumber(laborTotals.reduce((sum, item) => sum + item.LCost, 0), 2)}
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
