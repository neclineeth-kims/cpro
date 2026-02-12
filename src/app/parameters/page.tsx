'use client';

import { useState, useEffect, FormEvent, ChangeEvent } from 'react';

interface CurrencyRow {
  ValNo: number;
  CurName: string;
  MultFact: number;
}

interface ParametersData {
  currencies: CurrencyRow[];
  AStuVal: number;
}

const DESCRIPTION = `This unit rate analysis application works and calculate with the currencies provided by the user. Please give the exchange rate based on the date of analysis. As an example, if you want to make the analysis with USD but you want to include local currency, or take the result in EUR – follow the below logic.

1 USD = 43 TL
1 EUR = 1.10 USD

The database will be`;

export default function ParametersPage() {
  const [currencies, setCurrencies] = useState<CurrencyRow[]>(
    Array.from({ length: 5 }, (_, i) => ({ ValNo: i + 1, CurName: '', MultFact: 0 }))
  );
  const [AStuVal, setAStuVal] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetch('/api/parameters')
      .then((res) => res.json())
      .then((result) => {
        if (result.data) {
          const d = result.data as ParametersData;
          if (d.currencies && d.currencies.length === 5) {
            setCurrencies(d.currencies);
          }
          if (d.AStuVal >= 1 && d.AStuVal <= 5) {
            setAStuVal(d.AStuVal);
          }
        }
      })
      .catch(() => setMessage({ type: 'error', text: 'Failed to load parameters' }))
      .finally(() => setLoading(false));
  }, []);

  const handleCurNameChange = (index: number, value: string) => {
    setCurrencies((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], CurName: value.slice(0, 4) };
      return next;
    });
  };

  const handleMultFactChange = (index: number, value: string) => {
    const num = value === '' ? 0 : parseFloat(value);
    if (value !== '' && isNaN(num)) return;
    setCurrencies((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], MultFact: num };
      return next;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api/parameters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currencies: currencies.map((c) => ({
            ValNo: c.ValNo,
            CurName: c.CurName,
            MultFact: Number(c.MultFact.toFixed(2)),
          })),
          AStuVal,
        }),
      });
      const result = await res.json();
      if (result.success) {
        setMessage({ type: 'success', text: result.message });
      } else {
        setMessage({ type: 'error', text: result.error || 'Save failed' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to save parameters' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black flex items-center justify-center">
        <p className="text-zinc-600 dark:text-zinc-400">Loading parameters…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black font-sans">
      <main className="w-full max-w-3xl mx-auto py-10 px-6 bg-white dark:bg-zinc-900 shadow-sm min-h-screen">
        <div className="mb-6">
          <a
            href="/"
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 text-sm font-medium"
          >
            ← Back to Home
          </a>
        </div>

        <h1 className="text-2xl font-semibold text-black dark:text-zinc-50 mb-6">
          Parameters
        </h1>

        <div className="prose prose-zinc dark:prose-invert max-w-none mb-8">
          <p className="text-zinc-700 dark:text-zinc-300 whitespace-pre-line text-sm leading-relaxed">
            {DESCRIPTION}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="overflow-x-auto">
            <table className="w-full border border-zinc-300 dark:border-zinc-600 text-left">
              <thead>
                <tr className="bg-zinc-100 dark:bg-zinc-800">
                  <th className="p-3 border-b border-zinc-300 dark:border-zinc-600 font-semibold text-black dark:text-zinc-50">
                    ValNo
                  </th>
                  <th className="p-3 border-b border-zinc-300 dark:border-zinc-600 font-semibold text-black dark:text-zinc-50">
                    CurName
                  </th>
                  <th className="p-3 border-b border-zinc-300 dark:border-zinc-600 font-semibold text-black dark:text-zinc-50">
                    MultFact
                  </th>
                </tr>
              </thead>
              <tbody>
                {currencies.map((row, index) => (
                  <tr key={row.ValNo} className="border-b border-zinc-200 dark:border-zinc-700">
                    <td className="p-3 text-zinc-800 dark:text-zinc-200">{row.ValNo}</td>
                    <td className="p-2">
                      <input
                        type="text"
                        maxLength={4}
                        value={row.CurName}
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                          handleCurNameChange(index, e.target.value)
                        }
                        className="w-full max-w-[6rem] border border-zinc-300 dark:border-zinc-600 rounded px-2 py-1.5 bg-white dark:bg-zinc-800 text-black dark:text-zinc-100"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={row.MultFact === 0 ? '' : row.MultFact}
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                          handleMultFactChange(index, e.target.value)
                        }
                        placeholder="0.00"
                        className="w-full max-w-[8rem] border border-zinc-300 dark:border-zinc-600 rounded px-2 py-1.5 bg-white dark:bg-zinc-800 text-black dark:text-zinc-100"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-zinc-200 dark:border-zinc-700">
            <label htmlFor="astuval" className="font-medium text-black dark:text-zinc-50">
              Value of the study (AStuVal)
            </label>
            <select
              id="astuval"
              value={AStuVal}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                setAStuVal(parseInt(e.target.value, 10))
              }
              className="border border-zinc-300 dark:border-zinc-600 rounded px-3 py-2 bg-white dark:bg-zinc-800 text-black dark:text-zinc-100"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}
                  {currencies[n - 1]?.CurName ? ` (${currencies[n - 1].CurName})` : ''}
                </option>
              ))}
            </select>
            <span className="text-sm text-zinc-600 dark:text-zinc-400">
              Selects which currency (CurName) and MultFact is used for calculations.
            </span>
          </div>

          {message && (
            <p
              className={
                message.type === 'success'
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-red-600 dark:text-red-400'
              }
            >
              {message.text}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-slate-700 px-6 py-2.5 text-white font-medium hover:bg-slate-800 disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save parameters'}
          </button>
        </form>
      </main>
    </div>
  );
}
