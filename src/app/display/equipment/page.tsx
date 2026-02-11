'use client';

import { useState, useEffect } from 'react';
import { formatNumber } from '@/lib/format';

interface EquipmentComponent {
  code: number;
  quantity: number;
  type: 'labor' | 'material';
}

interface EquipmentRecord {
  ECode: number;
  EName: string;
  EUnit: string;
  ETVal: number;
  EDeprT: number;
  DC: number;
  DP: number;
  components: EquipmentComponent[];
}

export default function EquipmentDisplayPage() {
  const [equipmentData, setEquipmentData] = useState<EquipmentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/equipment')
      .then((res) => res.json())
      .then((data) => {
        setEquipmentData(data.data || []);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching equipment data:', error);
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
            Equipment Rates Display
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 mb-8">
            View all equipment rate records with their components and calculations.
          </p>

          {loading ? (
            <div className="text-center py-8 text-zinc-600 dark:text-zinc-400">
              Loading equipment data...
            </div>
          ) : equipmentData.length === 0 ? (
            <div className="text-center py-8 text-zinc-600 dark:text-zinc-400">
              No equipment records found. Add records using the Equipment Rates Input.
            </div>
          ) : (
            <div className="space-y-8">
              {equipmentData.map((item) => (
                <div key={item.ECode} className="border border-zinc-300 dark:border-zinc-700 rounded-lg p-6">
                  {/* Equipment Basic Info */}
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                    <div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">Code</div>
                      <div className="text-sm font-semibold text-black dark:text-zinc-50">{item.ECode}</div>
                    </div>
                    <div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">Name</div>
                      <div className="text-sm font-semibold text-black dark:text-zinc-50">{item.EName}</div>
                    </div>
                    <div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">Unit</div>
                      <div className="text-sm font-semibold text-black dark:text-zinc-50">{item.EUnit}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">ETVal</div>
                      <div className="text-sm font-semibold text-black dark:text-zinc-50">{formatNumber(item.ETVal)}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">EDeprT</div>
                      <div className="text-sm font-semibold text-black dark:text-zinc-50">{formatNumber(item.EDeprT)}</div>
                    </div>
                  </div>

                  {/* Components Table */}
                  {item.components && item.components.length > 0 ? (
                    <div className="mb-6">
                      <h4 className="text-sm font-semibold text-black dark:text-zinc-50 mb-3">Components</h4>
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                          <thead>
                            <tr className="bg-purple-50 dark:bg-purple-900/20">
                              <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-left text-xs font-semibold text-black dark:text-zinc-50">
                                Type
                              </th>
                              <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-left text-xs font-semibold text-black dark:text-zinc-50">
                                Code
                              </th>
                              <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-right text-xs font-semibold text-black dark:text-zinc-50">
                                Quantity
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {item.components.map((comp, idx) => (
                              <tr
                                key={idx}
                                className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                              >
                                <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50">
                                  {comp.type === 'labor' ? 'Labor' : 'Material'}
                                </td>
                                <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50">
                                  {comp.code}
                                </td>
                                <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50 text-right tabular-nums">
                                  {formatNumber(comp.quantity)}
                                </td>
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

                  {/* Calculation Results */}
                  <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-black dark:text-zinc-50 font-medium">Direct Cost (DC):</span>
                      <span className="text-sm text-black dark:text-zinc-50 font-semibold text-right tabular-nums">{formatNumber(item.DC)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-black dark:text-zinc-50 font-medium">Depreciation (DP):</span>
                      <span className="text-sm text-black dark:text-zinc-50 font-semibold text-right tabular-nums">{formatNumber(item.DP)}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-zinc-300 dark:border-zinc-700">
                      <span className="text-base text-black dark:text-zinc-50 font-bold">Equipment Price:</span>
                      <span className="text-base text-purple-600 dark:text-purple-400 font-bold text-right tabular-nums">{formatNumber(item.DC + item.DP)}</span>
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
