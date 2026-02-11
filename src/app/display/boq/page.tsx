'use client';

import { useState, useEffect } from 'react';
import { formatNumber } from '@/lib/format';

interface BOQComponent {
  code: number;
  quantity: number;
  type: 'analysis' | 'labor' | 'material' | 'equipment';
}

interface BOQRecord {
  BCode: number;
  BDef: string;
  BUnit: string;
  BQty: number;
  components: BOQComponent[];
}

export default function BOQDisplayPage() {
  const [boqData, setBoqData] = useState<BOQRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/boq')
      .then((res) => res.json())
      .then((data) => {
        setBoqData(data.data || []);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching BOQ data:', error);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <a href="/display" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium">
            ← Back to Display Options
          </a>
        </div>
        <div className="bg-white dark:bg-zinc-900 shadow-lg rounded-lg p-8">
          <h1 className="text-3xl font-bold text-black dark:text-zinc-50 mb-2">
            Bill of Quantity Display
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 mb-8">
            View all BOQ records with their components.
          </p>

          {loading ? (
            <div className="text-center py-8 text-zinc-600 dark:text-zinc-400">Loading BOQ data...</div>
          ) : boqData.length === 0 ? (
            <div className="text-center py-8 text-zinc-600 dark:text-zinc-400">
              No BOQ records found. Add records using the BOQ Input.
            </div>
          ) : (
            <div className="space-y-8">
              {boqData.map((item) => (
                <div key={item.BCode} className="border border-zinc-300 dark:border-zinc-700 rounded-lg p-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">Code</div>
                      <div className="text-sm font-semibold text-black dark:text-zinc-50">{item.BCode}</div>
                    </div>
                    <div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">Definition</div>
                      <div className="text-sm font-semibold text-black dark:text-zinc-50">{item.BDef}</div>
                    </div>
                    <div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">Unit</div>
                      <div className="text-sm font-semibold text-black dark:text-zinc-50">{item.BUnit}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">Quantity</div>
                      <div className="text-sm font-semibold text-black dark:text-zinc-50">{formatNumber(item.BQty, 4)}</div>
                    </div>
                  </div>

                  {item.components && item.components.length > 0 ? (
                    <div className="mb-4">
                      <h4 className="text-sm font-semibold text-black dark:text-zinc-50 mb-3">Components</h4>
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                          <thead>
                            <tr className="bg-teal-50 dark:bg-teal-900/20">
                              <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-left text-xs font-semibold text-black dark:text-zinc-50">Type</th>
                              <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-left text-xs font-semibold text-black dark:text-zinc-50">Code</th>
                              <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-right text-xs font-semibold text-black dark:text-zinc-50">Quantity</th>
                            </tr>
                          </thead>
                          <tbody>
                            {item.components.map((comp, idx) => (
                              <tr key={idx} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                                <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50 capitalize">{comp.type}</td>
                                <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50">{comp.code}</td>
                                <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50 text-right tabular-nums">{formatNumber(comp.quantity, 4)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div className="text-sm text-zinc-500 dark:text-zinc-400">No components added.</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
