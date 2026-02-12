'use client';

import { useState, FormEvent, ChangeEvent, useEffect } from 'react';

interface MaterialData {
  MCode: string;
  MName: string;
  MUnit: string;
  MValue: string;
  MCur: number;
}

interface CurrencyOption {
  ValNo: number;
  CurName: string;
  MultFact: number;
}

export default function MaterialInputPage() {
  const [formData, setFormData] = useState<MaterialData>({
    MCode: '',
    MName: '',
    MUnit: '',
    MValue: '',
    MCur: 1,
  });
  const [currencies, setCurrencies] = useState<CurrencyOption[]>([]);
  const [AStuVal, setAStuVal] = useState(1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isLoadingExisting, setIsLoadingExisting] = useState(false);

  useEffect(() => {
    fetch('/api/parameters')
      .then((res) => res.json())
      .then((result) => {
        if (result.data?.currencies?.length) {
          setCurrencies(result.data.currencies);
        }
        if (result.data?.AStuVal >= 1 && result.data?.AStuVal <= 5) {
          setAStuVal(result.data.AStuVal);
        }
      })
      .catch(() => {});
  }, []);

  // Handle MCode input and check if it exists
  const handleMCodeChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, MCode: value }));

    // Check if MCode is valid and complete (4 digits, 2000-2999)
    if (value.length === 4 && /^\d{4}$/.test(value)) {
      const code = parseInt(value, 10);
      if (code >= 2000 && code <= 2999) {
        setIsLoadingExisting(true);
        setMessage(null);

        try {
          const response = await fetch(`/api/material?mCode=${code}`);
          const result = await response.json();

          if (result.data) {
            const mCur = result.data.MCur >= 1 && result.data.MCur <= 5 ? result.data.MCur : 1;
            setFormData({
              MCode: result.data.MCode.toString(),
              MName: result.data.MName,
              MUnit: result.data.MUnit,
              MValue: result.data.MValue.toString(),
              MCur: mCur,
            });
            setMessage({ type: 'success', text: 'Existing material record loaded' });
          } else {
            setFormData((prev) => ({ ...prev, MName: '', MUnit: '', MValue: '', MCur: 1 }));
            setMessage({ type: 'success', text: 'New material code - ready for input' });
          }
        } catch (error) {
          console.error('Error checking material code:', error);
          setMessage({ type: 'error', text: 'Error checking material code' });
        } finally {
          setIsLoadingExisting(false);
        }
      } else {
        setMessage({ type: 'error', text: 'MCode must be between 2000 and 2999' });
      }
    } else if (value.length > 0) {
      setMessage({ type: 'error', text: 'MCode must be 4 digits' });
    } else {
      setMessage(null);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    // Validation for specific fields
    if (name === 'MName' && value.length > 20) {
      setMessage({
        type: 'error',
        text: 'MName cannot exceed 20 characters',
      });
      return;
    }
    
    if (name === 'MUnit' && value.length > 3) {
      setMessage({
        type: 'error',
        text: 'MUnit cannot exceed 3 characters',
      });
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
    setMessage(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    // Validation
    const mCode = parseInt(formData.MCode, 10);
    if (isNaN(mCode) || mCode < 2000 || mCode > 2999) {
      setMessage({
        type: 'error',
        text: 'MCode must be between 2000 and 2999',
      });
      setLoading(false);
      return;
    }

    if (!formData.MName || formData.MName.length > 20) {
      setMessage({
        type: 'error',
        text: 'MName is required and must be 20 characters or less',
      });
      setLoading(false);
      return;
    }

    if (!formData.MUnit || formData.MUnit.length > 3) {
      setMessage({
        type: 'error',
        text: 'MUnit is required and must be 3 characters or less',
      });
      setLoading(false);
      return;
    }

    if (!formData.MValue || isNaN(Number(formData.MValue)) || Number(formData.MValue) < 0) {
      setMessage({
        type: 'error',
        text: 'MValue must be a valid non-negative number',
      });
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/material', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          MCode: mCode,
          MName: formData.MName.trim(),
          MUnit: formData.MUnit.trim(),
          MValue: parseFloat(formData.MValue),
          MCur: formData.MCur,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage({
          type: 'success',
          text: result.message || 'Material record saved successfully!',
        });
        // Optionally clear form or keep data
      } else {
        setMessage({
          type: 'error',
          text: result.error || 'Failed to save material record',
        });
      }
    } catch (error) {
      console.error('Error saving material:', error);
      setMessage({
        type: 'error',
        text: 'An error occurred while saving the record',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      MCode: '',
      MName: '',
      MUnit: '',
      MValue: '',
      MCur: 1,
    });
    setMessage(null);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white dark:bg-zinc-900 shadow-lg rounded-lg p-8">
          <div className="mb-6">
            <a
              href="/"
              className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium"
            >
              ← Back to Home
            </a>
          </div>
          <h1 className="text-3xl font-bold text-black dark:text-zinc-50 mb-2">
            Material Rate Input
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 mb-8">
            Enter material information. MCode must be between 2000-2999.
          </p>

          {message && (
            <div
              className={`mb-6 p-4 rounded-lg ${
                message.type === 'success'
                  ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200'
                  : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200'
              }`}
            >
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="MCode"
                className="block text-sm font-medium text-black dark:text-zinc-50 mb-2"
              >
                Material Code (MCode) <span className="text-red-500">*</span>
                <span className="text-xs text-zinc-500 ml-2">(2000-2999)</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  id="MCode"
                  name="MCode"
                  value={formData.MCode}
                  onChange={handleMCodeChange}
                  maxLength={4}
                  pattern="[0-9]{4}"
                  required
                  className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="e.g., 2001"
                />
                {isLoadingExisting && (
                  <div className="absolute right-3 top-2.5">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-green-500"></div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="MName"
                className="block text-sm font-medium text-black dark:text-zinc-50 mb-2"
              >
                Material Name (MName) <span className="text-red-500">*</span>
                <span className="text-xs text-zinc-500 ml-2">(max 20 chars)</span>
              </label>
              <input
                type="text"
                id="MName"
                name="MName"
                value={formData.MName}
                onChange={handleInputChange}
                maxLength={20}
                required
                className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="e.g., Cement, Steel, Sand"
              />
              <p className="text-xs text-zinc-500 mt-1">
                {formData.MName.length}/20 characters
              </p>
            </div>

            <div>
              <label
                htmlFor="MUnit"
                className="block text-sm font-medium text-black dark:text-zinc-50 mb-2"
              >
                Unit (MUnit) <span className="text-red-500">*</span>
                <span className="text-xs text-zinc-500 ml-2">(max 3 chars)</span>
              </label>
              <input
                type="text"
                id="MUnit"
                name="MUnit"
                value={formData.MUnit}
                onChange={handleInputChange}
                maxLength={3}
                required
                className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="e.g., m3, ton, kg"
              />
              <p className="text-xs text-zinc-500 mt-1">
                {formData.MUnit.length}/3 characters
              </p>
            </div>

            <div>
              <label
                htmlFor="MCur"
                className="block text-sm font-medium text-black dark:text-zinc-50 mb-2"
              >
                Currency (MCur)
                <span className="text-xs text-zinc-500 ml-2">
                  — MValue is entered in this currency. Study currency (AStuVal) is used for calculations.
                </span>
              </label>
              <select
                id="MCur"
                name="MCur"
                value={formData.MCur}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setFormData((prev) => ({ ...prev, MCur: parseInt(e.target.value, 10) }))
                }
                className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} — {currencies[n - 1]?.CurName || `Currency ${n}`}
                    {n === AStuVal ? ' (study)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="MValue"
                className="block text-sm font-medium text-black dark:text-zinc-50 mb-2"
              >
                Value (MValue) <span className="text-red-500">*</span>
                <span className="text-xs text-zinc-500 ml-2">
                  in selected currency (2 decimal places)
                </span>
              </label>
              <input
                type="number"
                id="MValue"
                name="MValue"
                value={formData.MValue}
                onChange={handleInputChange}
                step="0.01"
                min="0"
                required
                className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="e.g., 150.75"
              />
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-medium py-3 px-6 rounded-lg transition-colors"
              >
                {loading ? 'Saving...' : 'Save Material Record'}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-6 py-3 border border-zinc-300 dark:border-zinc-700 text-black dark:text-zinc-50 font-medium rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Reset
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
