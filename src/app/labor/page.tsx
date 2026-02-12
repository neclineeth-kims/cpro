'use client';

import { useState, FormEvent, ChangeEvent, useEffect } from 'react';

interface LaborData {
  LCode: string;
  LName: string;
  LUnit: string;
  LValue: string;
  LCur: number;
}

interface CurrencyOption {
  ValNo: number;
  CurName: string;
  MultFact: number;
}

export default function LaborInputPage() {
  const [formData, setFormData] = useState<LaborData>({
    LCode: '',
    LName: '',
    LUnit: '',
    LValue: '',
    LCur: 1,
  });
  const [currencies, setCurrencies] = useState<CurrencyOption[]>([]);
  const [AStuVal, setAStuVal] = useState(1);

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
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isLoadingExisting, setIsLoadingExisting] = useState(false);

  // Handle LCode input and check if it exists
  const handleLCodeChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, LCode: value }));

    // Check if LCode is valid and complete (4 digits, 1000-1999)
    if (value.length === 4 && /^\d{4}$/.test(value)) {
      const code = parseInt(value, 10);
      if (code >= 1000 && code <= 1999) {
        setIsLoadingExisting(true);
        setMessage(null);

        try {
          const response = await fetch(`/api/labor?lCode=${code}`);
          const result = await response.json();

          if (result.data) {
            const lCur = result.data.LCur >= 1 && result.data.LCur <= 5 ? result.data.LCur : 1;
            setFormData({
              LCode: result.data.LCode.toString(),
              LName: result.data.LName,
              LUnit: result.data.LUnit,
              LValue: result.data.LValue.toString(),
              LCur: lCur,
            });
            setMessage({ type: 'success', text: 'Existing labor record loaded' });
          } else {
            setFormData((prev) => ({ ...prev, LName: '', LUnit: '', LValue: '', LCur: 1 }));
            setMessage({ type: 'success', text: 'New labor code - ready for input' });
          }
        } catch (error) {
          console.error('Error checking labor code:', error);
          setMessage({ type: 'error', text: 'Error checking labor code' });
        } finally {
          setIsLoadingExisting(false);
        }
      } else {
        setMessage({ type: 'error', text: 'LCode must be between 1000 and 1999' });
      }
    } else if (value.length > 0) {
      setMessage({ type: 'error', text: 'LCode must be 4 digits' });
    } else {
      setMessage(null);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    // Validation for specific fields
    if (name === 'LName' && value.length > 20) {
      setMessage({
        type: 'error',
        text: 'LName cannot exceed 20 characters',
      });
      return;
    }
    
    if (name === 'LUnit' && value.length > 3) {
      setMessage({
        type: 'error',
        text: 'LUnit cannot exceed 3 characters',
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
    const lCode = parseInt(formData.LCode, 10);
    if (isNaN(lCode) || lCode < 1000 || lCode > 1999) {
      setMessage({
        type: 'error',
        text: 'LCode must be between 1000 and 1999',
      });
      setLoading(false);
      return;
    }

    if (!formData.LName || formData.LName.length > 20) {
      setMessage({
        type: 'error',
        text: 'LName is required and must be 20 characters or less',
      });
      setLoading(false);
      return;
    }

    if (!formData.LUnit || formData.LUnit.length > 3) {
      setMessage({
        type: 'error',
        text: 'LUnit is required and must be 3 characters or less',
      });
      setLoading(false);
      return;
    }

    if (!formData.LValue || isNaN(Number(formData.LValue)) || Number(formData.LValue) < 0) {
      setMessage({
        type: 'error',
        text: 'LValue must be a valid non-negative number',
      });
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/labor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          LCode: lCode,
          LName: formData.LName.trim(),
          LUnit: formData.LUnit.trim(),
          LValue: parseFloat(formData.LValue),
          LCur: formData.LCur,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage({
          type: 'success',
          text: result.message || 'Labor record saved successfully!',
        });
        // Optionally clear form or keep data
      } else {
        setMessage({
          type: 'error',
          text: result.error || 'Failed to save labor record',
        });
      }
    } catch (error) {
      console.error('Error saving labor:', error);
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
      LCode: '',
      LName: '',
      LUnit: '',
      LValue: '',
      LCur: 1,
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
            Labor Rate Input
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 mb-8">
            Enter labor information. LCode must be between 1000-1999.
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
                htmlFor="LCode"
                className="block text-sm font-medium text-black dark:text-zinc-50 mb-2"
              >
                Labor Code (LCode) <span className="text-red-500">*</span>
                <span className="text-xs text-zinc-500 ml-2">(1000-1999)</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  id="LCode"
                  name="LCode"
                  value={formData.LCode}
                  onChange={handleLCodeChange}
                  maxLength={4}
                  pattern="[0-9]{4}"
                  required
                  className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., 1001"
                />
                {isLoadingExisting && (
                  <div className="absolute right-3 top-2.5">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="LName"
                className="block text-sm font-medium text-black dark:text-zinc-50 mb-2"
              >
                Labor Name (LName) <span className="text-red-500">*</span>
                <span className="text-xs text-zinc-500 ml-2">(max 20 chars)</span>
              </label>
              <input
                type="text"
                id="LName"
                name="LName"
                value={formData.LName}
                onChange={handleInputChange}
                maxLength={20}
                required
                className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Skilled Worker"
              />
              <p className="text-xs text-zinc-500 mt-1">
                {formData.LName.length}/20 characters
              </p>
            </div>

            <div>
              <label
                htmlFor="LUnit"
                className="block text-sm font-medium text-black dark:text-zinc-50 mb-2"
              >
                Unit (LUnit) <span className="text-red-500">*</span>
                <span className="text-xs text-zinc-500 ml-2">(max 3 chars)</span>
              </label>
              <input
                type="text"
                id="LUnit"
                name="LUnit"
                value={formData.LUnit}
                onChange={handleInputChange}
                maxLength={3}
                required
                className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., hr, mon, yr"
              />
              <p className="text-xs text-zinc-500 mt-1">
                {formData.LUnit.length}/3 characters
              </p>
            </div>

            <div>
              <label
                htmlFor="LCur"
                className="block text-sm font-medium text-black dark:text-zinc-50 mb-2"
              >
                Currency (LCur)
                <span className="text-xs text-zinc-500 ml-2">
                  — LValue is entered in this currency. Study currency (AStuVal) is used for calculations.
                </span>
              </label>
              <select
                id="LCur"
                name="LCur"
                value={formData.LCur}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setFormData((prev) => ({ ...prev, LCur: parseInt(e.target.value, 10) }))
                }
                className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                htmlFor="LValue"
                className="block text-sm font-medium text-black dark:text-zinc-50 mb-2"
              >
                Value (LValue) <span className="text-red-500">*</span>
                <span className="text-xs text-zinc-500 ml-2">
                  in selected currency (2 decimal places)
                </span>
              </label>
              <input
                type="number"
                id="LValue"
                name="LValue"
                value={formData.LValue}
                onChange={handleInputChange}
                step="0.01"
                min="0"
                required
                className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., 25.50"
              />
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-3 px-6 rounded-lg transition-colors"
              >
                {loading ? 'Saving...' : 'Save Labor Record'}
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
