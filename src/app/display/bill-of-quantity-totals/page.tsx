'use client';

import { useState, useEffect } from 'react';
import { formatNumber } from '@/lib/format';

interface BillOfQuantityRecord {
  BCode: number;
  BName: string;
  BUnit: string;
  BVal: number;
  DC: number;
  DP: number;
  components: any[];
}

interface BillOfQuantityTotals {
  BCode: number;
  BName: string;
  BUnit: string;
  BVal: number;
  BURDir: number;
  BURDep: number;
  BURTot: number;
}

export default function BillOfQuantityTotalsPage() {
  const [totalsData, setTotalsData] = useState<BillOfQuantityTotals[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/bill-of-quantity')
      .then((res) => res.json())
      .then((data) => {
        const billOfQuantityRecords: BillOfQuantityRecord[] = data.data || [];
        
        // Calculate totals for each bill of quantity
        const totals: BillOfQuantityTotals[] = billOfQuantityRecords.map((item) => {
          const burDir = item.DC; // BURDir = DC
          const burDep = item.DP; // BURDep = DP
          const burTot = burDir + burDep; // BURTot = BURDir + BURDep

          return {
            BCode: item.BCode,
            BName: item.BName,
            BUnit: item.BUnit,
            BVal: item.BVal,
            BURDir: burDir,
            BURDep: burDep,
            BURTot: burTot,
          };
        });

        setTotalsData(totals);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching bill of quantity data:', error);
        setLoading(false);
      });
  }, []);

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
            Bill of Quantity Totals
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 mb-8">
            View bill of quantity totals showing Direct Cost (BURDir), Depreciation (BURDep), and Total (BURTot) for each bill of quantity.
          </p>

          {loading ? (
            <div className="text-center py-8 text-zinc-600 dark:text-zinc-400">
              Loading bill of quantity totals data...
            </div>
          ) : totalsData.length === 0 ? (
            <div className="text-center py-8 text-zinc-600 dark:text-zinc-400">
              No bill of quantity records found. Add records using the Bill of Quantity Rates Input.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-indigo-50 dark:bg-indigo-900/20">
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-left text-sm font-semibold text-black dark:text-zinc-50">
                      BCode
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-left text-sm font-semibold text-black dark:text-zinc-50">
                      BName
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-left text-sm font-semibold text-black dark:text-zinc-50">
                      BUnit
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-right text-sm font-semibold text-black dark:text-zinc-50">
                      BVal
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-right text-sm font-semibold text-black dark:text-zinc-50">
                      BURDir
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-right text-sm font-semibold text-black dark:text-zinc-50">
                      BURDep
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-right text-sm font-semibold text-black dark:text-zinc-50">
                      BURTot
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {totalsData.map((item) => (
                    <tr
                      key={item.BCode}
                      className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                    >
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50">
                        {item.BCode}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50">
                        {item.BName}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50">
                        {item.BUnit}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50 text-right">
                        {formatNumber(item.BVal, 2)}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50 text-right">
                        {formatNumber(item.BURDir, 2)}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50 text-right">
                        {formatNumber(item.BURDep, 2)}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm font-semibold text-indigo-600 dark:text-indigo-400 text-right">
                        {formatNumber(item.BURTot, 2)}
                      </td>
                    </tr>
                  ))}
                  {/* Total Row */}
                  {totalsData.length > 0 && (
                    <tr className="bg-indigo-100 dark:bg-indigo-900/30 font-bold">
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50 font-bold" colSpan={4}>
                        TOTAL
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50 text-right font-bold">
                        {formatNumber(totalsData.reduce((sum, item) => sum + item.BURDir, 0), 2)}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50 text-right font-bold">
                        {formatNumber(totalsData.reduce((sum, item) => sum + item.BURDep, 0), 2)}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm font-bold text-indigo-600 dark:text-indigo-400 text-right">
                        {formatNumber(totalsData.reduce((sum, item) => sum + item.BURTot, 0), 2)}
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
