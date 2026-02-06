'use client';

import { useState, useEffect } from 'react';
import { formatNumber } from '@/lib/format';

interface MaterialRecord {
  MCode: number;
  MName: string;
  MUnit: string;
  MValue: number;
}

export default function MaterialDisplayPage() {
  const [materialData, setMaterialData] = useState<MaterialRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/material')
      .then((res) => res.json())
      .then((data) => {
        setMaterialData(data.data || []);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching material data:', error);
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
            Material Rates Display
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 mb-8">
            View all material rate records in the database.
          </p>

          {loading ? (
            <div className="text-center py-8 text-zinc-600 dark:text-zinc-400">
              Loading material data...
            </div>
          ) : materialData.length === 0 ? (
            <div className="text-center py-8 text-zinc-600 dark:text-zinc-400">
              No material records found. Add records using the Material Rates Input.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-green-50 dark:bg-green-900/20">
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-left text-sm font-semibold text-black dark:text-zinc-50">
                      Code
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-left text-sm font-semibold text-black dark:text-zinc-50">
                      Description
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-left text-sm font-semibold text-black dark:text-zinc-50">
                      Unit
                    </th>
                        <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-right text-sm font-semibold text-black dark:text-zinc-50">
                          Value
                        </th>
                  </tr>
                </thead>
                <tbody>
                  {materialData.map((item) => (
                    <tr
                      key={item.MCode}
                      className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                    >
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm text-black dark:text-zinc-50">
                        {item.MCode}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm text-black dark:text-zinc-50">
                        {item.MName}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm text-black dark:text-zinc-50">
                        {item.MUnit}
                      </td>
                          <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm text-black dark:text-zinc-50 text-right">
                            {formatNumber(item.MValue, 2)}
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
