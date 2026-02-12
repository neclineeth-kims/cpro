'use client';

import { useState, useEffect } from 'react';
import { formatNumber } from '@/lib/format';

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

export default function AnalysisDisplayPage() {
  const [analysisData, setAnalysisData] = useState<AnalysisRecord[]>([]);
  const [studyCurName, setStudyCurName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetch('/api/analysis'), fetch('/api/parameters')])
      .then(async ([analysisRes, paramsRes]) => {
        const analysisJson = await analysisRes.json();
        const paramsJson = await paramsRes.json();
        setAnalysisData(analysisJson.data || []);
        if (paramsJson.data?.AStuVal >= 1 && paramsJson.data?.AStuVal <= 5 && paramsJson.data?.currencies?.length) {
          setStudyCurName(paramsJson.data.currencies[paramsJson.data.AStuVal - 1]?.CurName || '');
        }
      })
      .catch((error) => {
        console.error('Error fetching data:', error);
      })
      .finally(() => setLoading(false));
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
            Analysis Rates Display
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 mb-8">
            View all analysis rate records with their components and calculations.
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
            <div className="space-y-8">
              {analysisData.map((item) => (
                <div key={item.ACode} className="border border-zinc-300 dark:border-zinc-700 rounded-lg p-6">
                  {/* Analysis Basic Info */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">Code</div>
                      <div className="text-sm font-semibold text-black dark:text-zinc-50">{item.ACode}</div>
                    </div>
                    <div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">Name</div>
                      <div className="text-sm font-semibold text-black dark:text-zinc-50">{item.AName}</div>
                    </div>
                    <div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">Unit</div>
                      <div className="text-sm font-semibold text-black dark:text-zinc-50">{item.AUnit}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">AVal</div>
                      <div className="text-sm font-semibold text-black dark:text-zinc-50">{formatNumber(item.AVal)}</div>
                    </div>
                  </div>

                  {/* Components Table */}
                  {item.components && item.components.length > 0 ? (
                    <div className="mb-6">
                      <h4 className="text-sm font-semibold text-black dark:text-zinc-50 mb-3">Components</h4>
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                          <thead>
                            <tr className="bg-orange-50 dark:bg-orange-900/20">
                              <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-left text-xs font-semibold text-black dark:text-zinc-50">
                                Type
                              </th>
                              <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-left text-xs font-semibold text-black dark:text-zinc-50">
                                Code
                              </th>
                              <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-right text-xs font-semibold text-black dark:text-zinc-50">
                                Quantity
                              </th>
                              {item.components.some(c => c.DCA !== undefined) && (
                                <>
                                  <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-right text-xs font-semibold text-black dark:text-zinc-50">
                                    DCA
                                  </th>
                                  <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-right text-xs font-semibold text-black dark:text-zinc-50">
                                    DPA
                                  </th>
                                </>
                              )}
                            </tr>
                          </thead>
                          <tbody>
                            {item.components.map((comp, idx) => (
                              <tr
                                key={idx}
                                className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                              >
                                <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50">
                                  {comp.type === 'labor' ? 'Labor' : comp.type === 'material' ? 'Material' : 'Equipment'}
                                </td>
                                <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50">
                                  {comp.code}
                                </td>
                                <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50 text-right tabular-nums">
                                  {formatNumber(comp.quantity)}
                                </td>
                                {item.components.some(c => c.DCA !== undefined) && (
                                  <>
                                    <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50 text-right tabular-nums">
                                      {comp.DCA !== undefined ? formatNumber(comp.DCA) : '-'}
                                    </td>
                                    <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50 text-right tabular-nums">
                                      {comp.DPA !== undefined ? formatNumber(comp.DPA) : '-'}
                                    </td>
                                  </>
                                )}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div className="mb-6 text-sm text-zinc-500 dark:text-zinc-400">
                      No components added.
                    </div>
                  )}

                  {/* Calculation Results (AStuVal) / AUnit */}
                  <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4 space-y-2">
                    <h4 className="text-sm font-semibold text-black dark:text-zinc-50 mb-2">
                      Calculation Results ({studyCurName || '—'}/{item.AUnit})
                    </h4>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-black dark:text-zinc-50 font-medium">Direct Cost (DC) / AVal:</span>
                      <span className="text-sm text-black dark:text-zinc-50 font-semibold text-right tabular-nums">
                        {item.AVal > 0 ? formatNumber(item.DC / item.AVal) : '—'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-black dark:text-zinc-50 font-medium">Depreciation (DP) / AVal:</span>
                      <span className="text-sm text-black dark:text-zinc-50 font-semibold text-right tabular-nums">
                        {item.AVal > 0 ? formatNumber(item.DP / item.AVal) : '—'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-zinc-300 dark:border-zinc-700">
                      <span className="text-base text-black dark:text-zinc-50 font-bold">(DC + DP) / AVal:</span>
                      <span className="text-base text-orange-600 dark:text-orange-400 font-bold text-right tabular-nums">
                        {item.AVal > 0 ? formatNumber((item.DC + item.DP) / item.AVal) : '—'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
