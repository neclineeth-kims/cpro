'use client';

import { useState, FormEvent, ChangeEvent, useEffect } from 'react';

interface BOQData {
  BCode: string;
  BDef: string;
  BUnit: string;
  BQty: string;
}

interface ComponentItem {
  code: string;
  quantity: string;
  type: 'analysis' | 'labor' | 'material' | 'equipment';
}

export default function BOQInputPage() {
  const [formData, setFormData] = useState<BOQData>({
    BCode: '',
    BDef: '',
    BUnit: '',
    BQty: '',
  });
  const [components, setComponents] = useState<ComponentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isLoadingExisting, setIsLoadingExisting] = useState(false);
  const [estimatedCost, setEstimatedCost] = useState(0);

  // Estimate cost whenever components or BQty change
  useEffect(() => {
    const calculateEstimate = async () => {
      let unitCost = 0;

      const promises = components
        .filter((comp) => comp.code && comp.quantity)
        .map(async (component) => {
          const code = parseInt(component.code, 10);
          const quantity = parseFloat(component.quantity);
          if (isNaN(code) || isNaN(quantity) || quantity <= 0) return 0;

          try {
            if (component.type === 'labor' && code >= 1000 && code <= 1999) {
              const res = await fetch(`/api/labor?lCode=${code}`);
              const result = await res.json();
              if (result.data) return result.data.LValue * quantity;
            } else if (component.type === 'material' && code >= 2000 && code <= 2999) {
              const res = await fetch(`/api/material?mCode=${code}`);
              const result = await res.json();
              if (result.data) return result.data.MValue * quantity;
            } else if (component.type === 'equipment' && code >= 6000 && code <= 6999) {
              const res = await fetch(`/api/equipment?eCode=${code}`);
              const result = await res.json();
              if (result.data) return (result.data.DC + result.data.DP) * quantity;
            } else if (component.type === 'analysis' && code >= 7000 && code <= 7999) {
              const res = await fetch(`/api/analysis?aCode=${code}`);
              const result = await res.json();
              if (result.data) return (result.data.DC + result.data.DP) * quantity;
            }
          } catch (error) {
            console.error('Error fetching component value:', error);
          }
          return 0;
        });

      const values = await Promise.all(promises);
      unitCost = values.reduce((sum, v) => sum + v, 0);
      const bQty = parseFloat(formData.BQty) || 0;
      setEstimatedCost(parseFloat((unitCost * bQty).toFixed(2)));
    };

    calculateEstimate();
  }, [components, formData.BQty]);

  const handleBCodeChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, BCode: value }));

    if (value.length === 4 && /^\d{4}$/.test(value)) {
      const code = parseInt(value, 10);
      if (code >= 9000 && code <= 9999) {
        setIsLoadingExisting(true);
        setMessage(null);
        try {
          const response = await fetch(`/api/boq?bCode=${code}`);
          const result = await response.json();
          if (result.data) {
            setFormData({
              BCode: result.data.BCode.toString(),
              BDef: result.data.BDef,
              BUnit: result.data.BUnit,
              BQty: result.data.BQty.toString(),
            });
            if (result.data.components && Array.isArray(result.data.components)) {
              setComponents(
                result.data.components.map((comp: any) => ({
                  code: comp.code.toString(),
                  quantity: comp.quantity.toString(),
                  type: comp.type,
                }))
              );
            } else {
              setComponents([]);
            }
            setMessage({ type: 'success', text: 'Existing BOQ record loaded' });
          } else {
            setFormData((prev) => ({ ...prev, BDef: '', BUnit: '', BQty: '' }));
            setComponents([]);
            setMessage({ type: 'success', text: 'New BOQ code - ready for input' });
          }
        } catch (error) {
          console.error('Error checking BOQ code:', error);
          setMessage({ type: 'error', text: 'Error checking BOQ code' });
        } finally {
          setIsLoadingExisting(false);
        }
      } else {
        setMessage({ type: 'error', text: 'BCode must be between 9000 and 9999' });
      }
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === 'BDef' && value.length > 30) {
      setMessage({ type: 'error', text: 'BDef cannot exceed 30 characters' });
      return;
    }
    if (name === 'BUnit' && value.length > 3) {
      setMessage({ type: 'error', text: 'BUnit cannot exceed 3 characters' });
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
    setMessage(null);
  };

  const handleComponentChange = (index: number, field: 'code' | 'quantity' | 'type', value: string) => {
    const updated = [...components];
    updated[index] = { ...updated[index], [field]: value };
    setComponents(updated);
  };

  const addComponent = () => {
    setComponents([...components, { code: '', quantity: '', type: 'analysis' }]);
  };

  const removeComponent = (index: number) => {
    setComponents(components.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    if (!formData.BCode || parseInt(formData.BCode, 10) < 9000 || parseInt(formData.BCode, 10) > 9999) {
      setMessage({ type: 'error', text: 'BCode must be between 9000 and 9999' });
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/boq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          BCode: parseInt(formData.BCode, 10),
          BDef: formData.BDef.trim(),
          BUnit: formData.BUnit.trim(),
          BQty: parseFloat(formData.BQty),
          components: components
            .filter((comp) => comp.code && comp.quantity)
            .map((comp) => ({
              code: parseInt(comp.code, 10),
              quantity: parseFloat(comp.quantity),
              type: comp.type,
            })),
        }),
      });

      const result = await response.json();
      if (response.ok) {
        setMessage({ type: 'success', text: result.message || 'BOQ record saved successfully!' });
      } else {
        setMessage({ type: 'error', text: result.error || 'Failed to save BOQ record' });
      }
    } catch (error) {
      console.error('Error saving BOQ:', error);
      setMessage({ type: 'error', text: 'An error occurred while saving the record' });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({ BCode: '', BDef: '', BUnit: '', BQty: '' });
    setComponents([]);
    setMessage(null);
    setEstimatedCost(0);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-zinc-900 shadow-lg rounded-lg p-8">
          <div className="mb-6">
            <a href="/" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium">
              ← Back to Home
            </a>
          </div>
          <h1 className="text-3xl font-bold text-black dark:text-zinc-50 mb-2">
            Bill of Quantity Input
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 mb-8">
            Enter BOQ information. BCode must be between 9000-9999.
          </p>

          {message && (
            <div className={`mb-6 p-4 rounded-lg ${message.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200' : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200'}`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="BCode" className="block text-sm font-medium text-black dark:text-zinc-50 mb-2">
                  BOQ Code (BCode) <span className="text-red-500">*</span>
                  <span className="text-xs text-zinc-500 ml-2">(9000-9999)</span>
                </label>
                <div className="relative">
                  <input type="text" id="BCode" name="BCode" value={formData.BCode} onChange={handleBCodeChange} maxLength={4} pattern="[0-9]{4}" required
                    className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="e.g., 9001" />
                  {isLoadingExisting && (
                    <div className="absolute right-3 top-2.5">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-teal-500"></div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="BDef" className="block text-sm font-medium text-black dark:text-zinc-50 mb-2">
                  Definition (BDef) <span className="text-red-500">*</span>
                  <span className="text-xs text-zinc-500 ml-2">(max 30 chars)</span>
                </label>
                <input type="text" id="BDef" name="BDef" value={formData.BDef} onChange={handleInputChange} maxLength={30} required
                  className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="e.g., Earthwork Excavation" />
                <p className="text-xs text-zinc-500 mt-1">{formData.BDef.length}/30 characters</p>
              </div>

              <div>
                <label htmlFor="BUnit" className="block text-sm font-medium text-black dark:text-zinc-50 mb-2">
                  Unit (BUnit) <span className="text-red-500">*</span>
                  <span className="text-xs text-zinc-500 ml-2">(max 3 chars)</span>
                </label>
                <input type="text" id="BUnit" name="BUnit" value={formData.BUnit} onChange={handleInputChange} maxLength={3} required
                  className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="e.g., cum" />
                <p className="text-xs text-zinc-500 mt-1">{formData.BUnit.length}/3 characters</p>
              </div>

              <div>
                <label htmlFor="BQty" className="block text-sm font-medium text-black dark:text-zinc-50 mb-2">
                  Tender Quantity (BQty) <span className="text-red-500">*</span>
                </label>
                <input type="number" id="BQty" name="BQty" value={formData.BQty} onChange={handleInputChange} step="0.01" min="0" required
                  className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="e.g., 500" />
              </div>
            </div>

            {/* Components Table */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-black dark:text-zinc-50">
                  Components (Analysis, Labor, Material, Equipment)
                </h3>
                <button type="button" onClick={addComponent}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-sm font-medium transition-colors">
                  + Add Component
                </button>
              </div>

              {components.length > 0 ? (
                <div className="overflow-x-auto mb-4">
                  <table className="w-full border-collapse border border-zinc-300 dark:border-zinc-700">
                    <thead>
                      <tr className="bg-teal-50 dark:bg-teal-900/20">
                        <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-left text-sm font-semibold text-black dark:text-zinc-50">Type</th>
                        <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-left text-sm font-semibold text-black dark:text-zinc-50">Code</th>
                        <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-left text-sm font-semibold text-black dark:text-zinc-50">Quantity</th>
                        <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-left text-sm font-semibold text-black dark:text-zinc-50">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {components.map((component, index) => (
                        <tr key={index} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                          <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2">
                            <select value={component.type} onChange={(e) => handleComponentChange(index, 'type', e.target.value)}
                              className="w-full px-2 py-1 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 text-sm">
                              <option value="analysis">Analysis (7000-7999)</option>
                              <option value="labor">Labor (1000-1999)</option>
                              <option value="material">Material (2000-2999)</option>
                              <option value="equipment">Equipment (6000-6999)</option>
                            </select>
                          </td>
                          <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2">
                            <input type="text" value={component.code} onChange={(e) => handleComponentChange(index, 'code', e.target.value)}
                              maxLength={4} pattern="[0-9]{4}"
                              className="w-full px-2 py-1 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 text-sm"
                              placeholder={component.type === 'analysis' ? '7001' : component.type === 'labor' ? '1001' : component.type === 'material' ? '2001' : '6001'} />
                          </td>
                          <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2">
                            <input type="number" value={component.quantity} onChange={(e) => handleComponentChange(index, 'quantity', e.target.value)}
                              step="0.01" min="0"
                              className="w-full px-2 py-1 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 text-sm"
                              placeholder="1.5" />
                          </td>
                          <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2">
                            <button type="button" onClick={() => removeComponent(index)}
                              className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm transition-colors">
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8 text-zinc-600 dark:text-zinc-400 border border-zinc-300 dark:border-zinc-700 rounded-lg">
                  No components added. Click &quot;Add Component&quot; to add analysis, labor, material, or equipment codes.
                </div>
              )}
            </div>

            {/* Estimated Cost */}
            <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-black dark:text-zinc-50 mb-4">Estimated Cost</h3>
              <div className="flex justify-between items-center py-2">
                <span className="text-black dark:text-zinc-50 font-bold text-lg">Total Estimated Cost:</span>
                <span className="text-teal-600 dark:text-teal-400 font-bold text-lg">{estimatedCost.toFixed(2)}</span>
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4 pt-4">
              <button type="submit" disabled={loading}
                className="flex-1 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white font-medium py-3 px-6 rounded-lg transition-colors">
                {loading ? 'Saving...' : 'Save BOQ Record'}
              </button>
              <button type="button" onClick={handleReset}
                className="px-6 py-3 border border-zinc-300 dark:border-zinc-700 text-black dark:text-zinc-50 font-medium rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                Reset
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
