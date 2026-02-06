'use client';

import { useState, useEffect } from 'react';
import { formatNumber } from '@/lib/format';

interface AnalysisRecord {
  ACode: number;
  AName: string;
  AUnit: string;
  AVal: number;
  DC: number;
  DP: number;
  components: any[];
}

interface UnitRateAnalysis {
  ACode: number;
  AName: string;
  AUnit: string;
  URDir: number;
  URDep: number;
  URTot: number;
}

export default function UnitRateAnalysisPage() {
  const [unitRateData, setUnitRateData] = useState<UnitRateAnalysis[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analysis')
      .then((res) => res.json())
      .then((data) => {
        const analysisRecords: AnalysisRecord[] = data.data || [];
        
        // Calculate unit rates for each analysis
        const unitRates: UnitRateAnalysis[] = analysisRecords.map((item) => {
          const analysisPrice = item.DC + item.DP;
          const urDir = item.AVal > 0 ? item.DC / item.AVal : 0;
          const urDep = item.AVal > 0 ? item.DP / item.AVal : 0;
          const urTot = item.AVal > 0 ? analysisPrice / item.AVal : 0;

          return {
            ACode: item.ACode,
            AName: item.AName,
            AUnit: item.AUnit,
            URDir: urDir,
            URDep: urDep,
            URTot: urTot,
          };
        });

        setUnitRateData(unitRates);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching analysis data:', error);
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
            Unit Rate Analysis Per Unit
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 mb-8">
            View unit rate analysis showing Direct Cost, Depreciation, and Total per unit for each analysis.
          </p>

          {loading ? (
            <div className="text-center py-8 text-zinc-600 dark:text-zinc-400">
              Loading unit rate analysis data...
            </div>
          ) : unitRateData.length === 0 ? (
            <div className="text-center py-8 text-zinc-600 dark:text-zinc-400">
              No analysis records found. Add records using the Analysis Rates Input.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-orange-50 dark:bg-orange-900/20">
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-left text-sm font-semibold text-black dark:text-zinc-50">
                      ACode
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-left text-sm font-semibold text-black dark:text-zinc-50">
                      AName
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-left text-sm font-semibold text-black dark:text-zinc-50">
                      AUnit
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-right text-sm font-semibold text-black dark:text-zinc-50">
                      URDir
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-right text-sm font-semibold text-black dark:text-zinc-50">
                      URDep
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-right text-sm font-semibold text-black dark:text-zinc-50">
                      URTot
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {unitRateData.map((item) => (
                    <tr
                      key={item.ACode}
                      className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                    >
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50">
                        {item.ACode}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50">
                        {item.AName}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50">
                        {item.AUnit}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50 text-right">
                        {formatNumber(item.URDir, 4)}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm text-black dark:text-zinc-50 text-right">
                        {formatNumber(item.URDep, 4)}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm font-semibold text-orange-600 dark:text-orange-400 text-right">
                        {formatNumber(item.URTot, 4)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
