'use client';

import { useState, useEffect } from 'react';
import { formatNumber } from '@/lib/format';

interface LaborRecord {
  LCode: number;
  LName: string;
  LUnit: string;
  LValue: number;
  LCur?: number;
}

interface CurrencyRecord {
  ValNo: number;
  CurName: string;
  MultFact: number;
}

export default function LaborDisplayPage() {
  const [laborData, setLaborData] = useState<LaborRecord[]>([]);
  const [currencies, setCurrencies] = useState<CurrencyRecord[]>([]);
  const [AStuVal, setAStuVal] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetch('/api/labor'), fetch('/api/parameters')])
      .then(async ([laborRes, paramsRes]) => {
        const laborJson = await laborRes.json();
        const paramsJson = await paramsRes.json();
        setLaborData(laborJson.data || []);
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

  // Value in study currency: LValue (in LCur) * MultFact[LCur] / MultFact[AStuVal]
  const studyValue = (item: LaborRecord): number => {
    const lCur = item.LCur && item.LCur >= 1 && item.LCur <= 5 ? item.LCur : 1;
    const multCur = currencies[lCur - 1]?.MultFact ?? 1;
    const multStudy = currencies[AStuVal - 1]?.MultFact ?? 1;
    if (multStudy === 0) return 0;
    return (item.LValue * multCur) / multStudy;
  };

  const curName = (item: LaborRecord): string => {
    const lCur = item.LCur && item.LCur >= 1 && item.LCur <= 5 ? item.LCur : 1;
    return currencies[lCur - 1]?.CurName ?? '';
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
            Labor Rates Display
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 mb-8">
            View all labor rate records in the database.
          </p>

          {loading ? (
            <div className="text-center py-8 text-zinc-600 dark:text-zinc-400">
              Loading labor data...
            </div>
          ) : laborData.length === 0 ? (
            <div className="text-center py-8 text-zinc-600 dark:text-zinc-400">
              No labor records found. Add records using the Labor Rates Input.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-blue-50 dark:bg-blue-900/20">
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
                      LValue / MultFact (study)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {laborData.map((item) => (
                    <tr
                      key={item.LCode}
                      className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                    >
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm text-black dark:text-zinc-50">
                        {item.LCode}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm text-black dark:text-zinc-50">
                        {item.LName}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm text-black dark:text-zinc-50">
                        {item.LUnit}
                      </td>
                      <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm text-black dark:text-zinc-50 text-right tabular-nums">
                        {formatNumber(item.LValue)}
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
