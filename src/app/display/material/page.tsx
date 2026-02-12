'use client';

import { useState, useEffect } from 'react';
import { formatNumber } from '@/lib/format';

interface MaterialRecord {
  MCode: number;
  MName: string;
  MUnit: string;
  MValue: number;
  MCur?: number;
}

interface CurrencyRecord {
  ValNo: number;
  CurName: string;
  MultFact: number;
}

export default function MaterialDisplayPage() {
  const [materialData, setMaterialData] = useState<MaterialRecord[]>([]);
  const [currencies, setCurrencies] = useState<CurrencyRecord[]>([]);
  const [AStuVal, setAStuVal] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetch('/api/material'), fetch('/api/parameters')])
      .then(async ([materialRes, paramsRes]) => {
        const materialJson = await materialRes.json();
        const paramsJson = await paramsRes.json();
        setMaterialData(materialJson.data || []);
        if (paramsJson.data?.currencies?.length) {
          setCurrencies(paramsJson.data.currencies);
        }
        if (paramsJson.data?.AStuVal >= 1 && paramsJson.data?.AStuVal <= 5) {
          setAStuVal(paramsJson.data.AStuVal);
        }
      })
      .catch((error) => {
        console.error('Error fetching data:', error);
      })
      .finally(() => setLoading(false));
  }, []);

  // Value in study currency: MValue (in MCur) * MultFact[MCur] / MultFact[AStuVal]
  const studyValue = (item: MaterialRecord): number => {
    const mCur = item.MCur && item.MCur >= 1 && item.MCur <= 5 ? item.MCur : 1;
    const multCur = currencies[mCur - 1]?.MultFact ?? 1;
    const multStudy = currencies[AStuVal - 1]?.MultFact ?? 1;
    if (multStudy === 0) return 0;
    return (item.MValue * multCur) / multStudy;
  };

  const curName = (item: MaterialRecord): string => {
    const mCur = item.MCur && item.MCur >= 1 && item.MCur <= 5 ? item.MCur : 1;
    return currencies[mCur - 1]?.CurName ?? '';
  };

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
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-left text-sm font-semibold text-black dark:text-zinc-50">
                      CurName
                    </th>
                    <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-right text-sm font-semibold text-black dark:text-zinc-50">
                      MValue / MultFact (study)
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
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm text-black dark:text-zinc-50 text-right tabular-nums">
                        {formatNumber(item.MValue)}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm text-black dark:text-zinc-50">
                        {curName(item)}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm text-black dark:text-zinc-50 text-right tabular-nums">
                        {formatNumber(studyValue(item))}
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
