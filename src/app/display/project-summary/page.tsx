'use client';

import { useState, useEffect } from 'react';
import { formatNumber } from '@/lib/format';

interface ProjectSummary {
  totalCost: number;
  totalDC: number;
  totalDP: number;
  laborSummary: { code: number; name: string; unit: string; totalHours: number }[];
  materialSummary: { code: number; name: string; unit: string; totalQty: number }[];
  equipmentSummary: { code: number; name: string; unit: string; totalHours: number; totalDC: number; totalDP: number; totalCost: number }[];
  boqItems: { code: number; def: string; unit: string; qty: number; unitCost: number; totalCost: number }[];
}

export default function ProjectSummaryPage() {
  const [summary, setSummary] = useState<ProjectSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/project-summary')
      .then((res) => res.json())
      .then((data) => {
        setSummary(data.data || null);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching project summary:', error);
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
          <h1 className="text-3xl font-bold text-black dark:text-zinc-50 mb-2">Project Summary</h1>
          <p className="text-zinc-600 dark:text-zinc-400 mb-8">
            Complete project cost breakdown resolved from all BOQ items.
          </p>

          {loading ? (
            <div className="text-center py-8 text-zinc-600 dark:text-zinc-400">Resolving project summary...</div>
          ) : !summary || summary.boqItems.length === 0 ? (
            <div className="text-center py-8 text-zinc-600 dark:text-zinc-400">
              No BOQ records found. Add BOQ items first.
            </div>
          ) : (
            <div className="space-y-8">
              {/* Grand Totals */}
              <div className="bg-teal-50 dark:bg-teal-900/20 rounded-lg p-6">
                <h2 className="text-xl font-bold text-black dark:text-zinc-50 mb-4">Grand Totals</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white dark:bg-zinc-800 rounded-lg p-4 text-center">
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">Total Cost</div>
                    <div className="text-2xl font-bold text-teal-600 dark:text-teal-400">{formatNumber(summary.totalCost)}</div>
                  </div>
                  <div className="bg-white dark:bg-zinc-800 rounded-lg p-4 text-center">
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">Total Direct Cost</div>
                    <div className="text-2xl font-bold text-black dark:text-zinc-50">{formatNumber(summary.totalDC)}</div>
                  </div>
                  <div className="bg-white dark:bg-zinc-800 rounded-lg p-4 text-center">
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">Total Depreciation</div>
                    <div className="text-2xl font-bold text-black dark:text-zinc-50">{formatNumber(summary.totalDP)}</div>
                  </div>
                </div>
              </div>

              {/* BOQ Items */}
              <div>
                <h2 className="text-xl font-bold text-black dark:text-zinc-50 mb-4">BOQ Items</h2>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-teal-50 dark:bg-teal-900/20">
                        <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-left text-xs font-semibold text-black dark:text-zinc-50">Code</th>
                        <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-left text-xs font-semibold text-black dark:text-zinc-50">Definition</th>
                        <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-left text-xs font-semibold text-black dark:text-zinc-50">Unit</th>
                        <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-right text-xs font-semibold text-black dark:text-zinc-50">Quantity</th>
                        <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-right text-xs font-semibold text-black dark:text-zinc-50">Unit Cost</th>
                        <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-right text-xs font-semibold text-black dark:text-zinc-50">Total Cost</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.boqItems.map((item) => (
                        <tr key={item.code} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                          <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50">{item.code}</td>
                          <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50">{item.def}</td>
                          <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50">{item.unit}</td>
                          <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50 text-right tabular-nums">{formatNumber(item.qty, 4)}</td>
                          <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50 text-right tabular-nums">{formatNumber(item.unitCost)}</td>
                          <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs font-semibold text-teal-600 dark:text-teal-400 text-right tabular-nums">{formatNumber(item.totalCost)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Labor Summary */}
              {summary.laborSummary.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold text-black dark:text-zinc-50 mb-4">Labor Summary</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-blue-50 dark:bg-blue-900/20">
                          <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-left text-xs font-semibold text-black dark:text-zinc-50">Code</th>
                          <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-left text-xs font-semibold text-black dark:text-zinc-50">Name</th>
                          <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-left text-xs font-semibold text-black dark:text-zinc-50">Unit</th>
                          <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-right text-xs font-semibold text-black dark:text-zinc-50">Total Hours</th>
                        </tr>
                      </thead>
                      <tbody>
                        {summary.laborSummary.map((item) => (
                          <tr key={item.code} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                            <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50">{item.code}</td>
                            <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50">{item.name}</td>
                            <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50">{item.unit}</td>
                            <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50 text-right tabular-nums">{formatNumber(item.totalHours, 4)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Material Summary */}
              {summary.materialSummary.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold text-black dark:text-zinc-50 mb-4">Material Summary</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-green-50 dark:bg-green-900/20">
                          <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-left text-xs font-semibold text-black dark:text-zinc-50">Code</th>
                          <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-left text-xs font-semibold text-black dark:text-zinc-50">Name</th>
                          <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-left text-xs font-semibold text-black dark:text-zinc-50">Unit</th>
                          <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-right text-xs font-semibold text-black dark:text-zinc-50">Total Qty</th>
                        </tr>
                      </thead>
                      <tbody>
                        {summary.materialSummary.map((item) => (
                          <tr key={item.code} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                            <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50">{item.code}</td>
                            <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50">{item.name}</td>
                            <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50">{item.unit}</td>
                            <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50 text-right tabular-nums">{formatNumber(item.totalQty, 4)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Equipment Summary */}
              {summary.equipmentSummary.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold text-black dark:text-zinc-50 mb-4">Equipment Summary</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-purple-50 dark:bg-purple-900/20">
                          <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-left text-xs font-semibold text-black dark:text-zinc-50">Code</th>
                          <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-left text-xs font-semibold text-black dark:text-zinc-50">Name</th>
                          <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-left text-xs font-semibold text-black dark:text-zinc-50">Unit</th>
                          <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-right text-xs font-semibold text-black dark:text-zinc-50">Hours</th>
                          <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-right text-xs font-semibold text-black dark:text-zinc-50">DC</th>
                          <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-right text-xs font-semibold text-black dark:text-zinc-50">DP</th>
                          <th className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-right text-xs font-semibold text-black dark:text-zinc-50">Total Cost</th>
                        </tr>
                      </thead>
                      <tbody>
                        {summary.equipmentSummary.map((item) => (
                          <tr key={item.code} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                            <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50">{item.code}</td>
                            <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50">{item.name}</td>
                            <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50">{item.unit}</td>
                            <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50 text-right tabular-nums">{formatNumber(item.totalHours, 4)}</td>
                            <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50 text-right tabular-nums">{formatNumber(item.totalDC)}</td>
                            <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs text-black dark:text-zinc-50 text-right tabular-nums">{formatNumber(item.totalDP)}</td>
                            <td className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs font-semibold text-purple-600 dark:text-purple-400 text-right tabular-nums">{formatNumber(item.totalCost)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
