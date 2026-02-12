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
  components: unknown[];
}

export default function AnalysisPerUnitDisplayPage() {
  const [analysisData, setAnalysisData] = useState<AnalysisRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analysis')
      .then((res) => res.json())
      .then((data) => {
        setAnalysisData(data.data || []);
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
            Unit Rate Analysis per unit
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 mb-8">
            Unit rate per AUnit: URDir = (DC)/AVal (direct cost per unit), URDep = (DP)/AVal (depreciation per unit), URTot = URDir + URDep (total unit rate).
          </p>

          {loading ? (
            <div className="text-center py-8 text-zinc-600 dark:text-zinc-400">
              Loading analysis data...
            </div>
          ) : analysisData.length === 0 ? (
            <div className="text-center py-8 text-zinc-600 dark:text-zinc-400">
              No analysis records found. Add records using the Analysis Rates Input.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-orange-50 dark:bg-orange-900/20">
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-left text-sm font-semibold text-black dark:text-zinc-50">
                      ACode
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-left text-sm font-semibold text-black dark:text-zinc-50">
                      AName
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-left text-sm font-semibold text-black dark:text-zinc-50">
                      AUnit
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-right text-sm font-semibold text-black dark:text-zinc-50">
                      URDir
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-right text-sm font-semibold text-black dark:text-zinc-50">
                      URDep
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-right text-sm font-semibold text-black dark:text-zinc-50">
                      URTot
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {analysisData.map((item) => {
                    const urDir = item.AVal > 0 ? item.DC / item.AVal : 0;  // URDir = (DC)/AVal
                    const urDep = item.AVal > 0 ? item.DP / item.AVal : 0;  // URDep = (DP)/AVal
                    const urTot = urDir + urDep;  // URTot = URDir + URDep
                    return (
                      <tr
                        key={item.ACode}
                        className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                      >
                        <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm text-black dark:text-zinc-50">
                          {item.ACode}
                        </td>
                        <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm text-black dark:text-zinc-50">
                          {item.AName}
                        </td>
                        <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm text-black dark:text-zinc-50">
                          {item.AUnit}
                        </td>
                        <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm text-black dark:text-zinc-50 text-right tabular-nums">
                          {formatNumber(urDir)}
                        </td>
                        <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm text-black dark:text-zinc-50 text-right tabular-nums">
                          {formatNumber(urDep)}
                        </td>
                        <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm text-black dark:text-zinc-50 text-right tabular-nums">
                          {formatNumber(urTot)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
