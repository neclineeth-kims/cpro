'use client';

import { useState, FormEvent, ChangeEvent, useEffect } from 'react';
import { formatNumber } from '@/lib/format';

interface EquipmentData {
  ECode: string;
  EName: string;
  EUnit: string;
  ETVal: string;
  EDeprT: string;
}

interface ComponentItem {
  code: string;
  quantity: string;
  type: 'labor' | 'material';
}

interface LaborRecord {
  LCode: number;
  LName: string;
  LUnit: string;
  LValue: number;
}

interface MaterialRecord {
  MCode: number;
  MName: string;
  MUnit: string;
  MValue: number;
}

export default function EquipmentInputPage() {
  const [formData, setFormData] = useState<EquipmentData>({
    ECode: '',
    EName: '',
    EUnit: '',
    ETVal: '',
    EDeprT: '',
  });
  const [components, setComponents] = useState<ComponentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isLoadingExisting, setIsLoadingExisting] = useState(false);
  const [directCost, setDirectCost] = useState(0);
  const [depreciation, setDepreciation] = useState(0);
  const [equipmentPrice, setEquipmentPrice] = useState(0);

  // Calculate values whenever components, ETVal, or EDeprT change
  useEffect(() => {
    const calculateValues = async () => {
      let dc = 0;

      // Calculate Direct Cost from components - batch API calls
      const componentPromises = components
        .filter((comp) => comp.code && comp.quantity)
        .map(async (component) => {
          const code = parseInt(component.code, 10);
          const quantity = parseFloat(component.quantity);

          if (isNaN(code) || isNaN(quantity) || quantity <= 0) {
            return 0;
          }

          try {
            if (component.type === 'labor' && code >= 1000 && code <= 1999) {
              const response = await fetch(`/api/labor?lCode=${code}`);
              const result = await response.json();
              if (result.data) {
                return result.data.LValue * quantity;
              }
            } else if (component.type === 'material' && code >= 2000 && code <= 2999) {
              const response = await fetch(`/api/material?mCode=${code}`);
              const result = await response.json();
              if (result.data) {
                return result.data.MValue * quantity;
              }
            }
          } catch (error) {
            console.error('Error fetching component value:', error);
          }
          return 0;
        });

      const componentValues = await Promise.all(componentPromises);
      dc = componentValues.reduce((sum, value) => sum + value, 0);

      setDirectCost(parseFloat(dc.toFixed(2)));

      // Calculate Depreciation
      const etVal = parseFloat(formData.ETVal);
      const eDeprT = parseFloat(formData.EDeprT);
      let dp = 0;
      if (!isNaN(etVal) && !isNaN(eDeprT) && eDeprT > 0) {
        dp = etVal / eDeprT;
        setDepreciation(parseFloat(dp.toFixed(2)));
      } else {
        setDepreciation(0);
      }

      // Calculate Equipment Price
      const total = dc + dp;
      setEquipmentPrice(parseFloat(total.toFixed(2)));
    };

    calculateValues();
  }, [components, formData.ETVal, formData.EDeprT]);

  // Handle ECode input and check if it exists
  const handleECodeChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, ECode: value }));

    // Check if ECode is valid and complete (4 digits)
    if (value.length === 4 && /^\d{4}$/.test(value)) {
      const code = parseInt(value, 10);
      if (code >= 6000 && code <= 6999) {
        setIsLoadingExisting(true);
        setMessage(null);

        try {
          const response = await fetch(`/api/equipment?eCode=${code}`);
          const result = await response.json();

          if (result.data) {
            // Load existing data
            setFormData({
              ECode: result.data.ECode.toString(),
              EName: result.data.EName,
              EUnit: result.data.EUnit,
              ETVal: result.data.ETVal.toString(),
              EDeprT: result.data.EDeprT.toString(),
            });
            // Load components if they exist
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
            setMessage({
              type: 'success',
              text: 'Existing equipment record loaded',
            });
          } else {
            // Clear other fields for new record
            setFormData((prev) => ({
              ...prev,
              EName: '',
              EUnit: '',
              ETVal: '',
              EDeprT: '',
            }));
            setMessage({
              type: 'success',
              text: 'New equipment code - ready for input',
            });
          }
        } catch (error) {
          console.error('Error checking equipment code:', error);
          setMessage({
            type: 'error',
            text: 'Error checking equipment code',
          });
        } finally {
          setIsLoadingExisting(false);
        }
      } else {
        setMessage({
          type: 'error',
          text: 'ECode must be between 6000 and 6999',
        });
      }
    } else if (value.length > 0) {
      setMessage({
        type: 'error',
        text: 'ECode must be 4 digits',
      });
    } else {
      setMessage(null);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    // Validation for specific fields
    if (name === 'EName' && value.length > 20) {
      setMessage({
        type: 'error',
        text: 'EName cannot exceed 20 characters',
      });
      return;
    }
    
    if (name === 'EUnit' && value.length > 3) {
      setMessage({
        type: 'error',
        text: 'EUnit cannot exceed 3 characters',
      });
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
    setComponents([...components, { code: '', quantity: '', type: 'labor' }]);
  };

  const removeComponent = (index: number) => {
    setComponents(components.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    // Validation
    if (!formData.ECode || parseInt(formData.ECode, 10) < 6000 || parseInt(formData.ECode, 10) > 6999) {
      setMessage({
        type: 'error',
        text: 'ECode must be between 6000 and 6999',
      });
      setLoading(false);
      return;
    }

    if (!formData.EName || formData.EName.length > 20) {
      setMessage({
        type: 'error',
        text: 'EName is required and must be 20 characters or less',
      });
      setLoading(false);
      return;
    }

    if (!formData.EUnit || formData.EUnit.length > 3) {
      setMessage({
        type: 'error',
        text: 'EUnit is required and must be 3 characters or less',
      });
      setLoading(false);
      return;
    }

    if (!formData.ETVal || isNaN(Number(formData.ETVal)) || Number(formData.ETVal) < 0) {
      setMessage({
        type: 'error',
        text: 'ETVal must be a valid non-negative number',
      });
      setLoading(false);
      return;
    }

    if (!formData.EDeprT || isNaN(Number(formData.EDeprT)) || Number(formData.EDeprT) <= 0) {
      setMessage({
        type: 'error',
        text: 'EDeprT must be a valid positive number',
      });
      setLoading(false);
      return;
    }

    try {
      // Prepare components for submission
      const componentsToSave = components
        .filter((comp) => comp.code && comp.quantity)
        .map((comp) => ({
          code: parseInt(comp.code, 10),
          quantity: parseFloat(comp.quantity),
          type: comp.type,
        }));

      const response = await fetch('/api/equipment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ECode: parseInt(formData.ECode, 10),
          EName: formData.EName.trim(),
          EUnit: formData.EUnit.trim(),
          ETVal: parseFloat(formData.ETVal),
          EDeprT: parseFloat(formData.EDeprT),
          DC: directCost,
          DP: depreciation,
          components: componentsToSave,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage({
          type: 'success',
          text: result.message || 'Equipment record saved successfully!',
        });
      } else {
        setMessage({
          type: 'error',
          text: result.error || 'Failed to save equipment record',
        });
      }
    } catch (error) {
      console.error('Error saving equipment:', error);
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
      ECode: '',
      EName: '',
      EUnit: '',
      ETVal: '',
      EDeprT: '',
    });
    setComponents([]);
    setMessage(null);
    setDirectCost(0);
    setDepreciation(0);
    setEquipmentPrice(0);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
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
            Equipment Rate Input
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 mb-8">
            Enter equipment information. ECode must be between 6000-6999.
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
            {/* Equipment Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="ECode"
                  className="block text-sm font-medium text-black dark:text-zinc-50 mb-2"
                >
                  Equipment Code (ECode) <span className="text-red-500">*</span>
                  <span className="text-xs text-zinc-500 ml-2">(6000-6999)</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    id="ECode"
                    name="ECode"
                    value={formData.ECode}
                    onChange={handleECodeChange}
                    maxLength={4}
                    pattern="[0-9]{4}"
                    required
                    className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="e.g., 6001"
                  />
                  {isLoadingExisting && (
                    <div className="absolute right-3 top-2.5">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-purple-500"></div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="EName"
                  className="block text-sm font-medium text-black dark:text-zinc-50 mb-2"
                >
                  Equipment Name (EName) <span className="text-red-500">*</span>
                  <span className="text-xs text-zinc-500 ml-2">(max 20 chars)</span>
                </label>
                <input
                  type="text"
                  id="EName"
                  name="EName"
                  value={formData.EName}
                  onChange={handleInputChange}
                  maxLength={20}
                  required
                  className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="e.g., Bulldozer"
                />
                <p className="text-xs text-zinc-500 mt-1">
                  {formData.EName.length}/20 characters
                </p>
              </div>

              <div>
                <label
                  htmlFor="EUnit"
                  className="block text-sm font-medium text-black dark:text-zinc-50 mb-2"
                >
                  Unit (EUnit) <span className="text-red-500">*</span>
                  <span className="text-xs text-zinc-500 ml-2">(max 3 chars)</span>
                </label>
                <input
                  type="text"
                  id="EUnit"
                  name="EUnit"
                  value={formData.EUnit}
                  onChange={handleInputChange}
                  maxLength={3}
                  required
                  className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="e.g., hr, mon, yr"
                />
                <p className="text-xs text-zinc-500 mt-1">
                  {formData.EUnit.length}/3 characters
                </p>
              </div>

              <div>
                <label
                  htmlFor="ETVal"
                  className="block text-sm font-medium text-black dark:text-zinc-50 mb-2"
                >
                  Total Value (ETVal) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  id="ETVal"
                  name="ETVal"
                  value={formData.ETVal}
                  onChange={handleInputChange}
                  step="0.01"
                  min="0"
                  required
                  className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="e.g., 600000"
                />
              </div>

              <div>
                <label
                  htmlFor="EDeprT"
                  className="block text-sm font-medium text-black dark:text-zinc-50 mb-2"
                >
                  Depreciation Hours (EDeprT) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  id="EDeprT"
                  name="EDeprT"
                  value={formData.EDeprT}
                  onChange={handleInputChange}
                  step="0.01"
                  min="0.01"
                  required
                  className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="e.g., 20000"
                />
              </div>
            </div>

            {/* Components Table */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-black dark:text-zinc-50">
                  Labor & Material Components
                </h3>
                <button
                  type="button"
                  onClick={addComponent}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  + Add Component
                </button>
              </div>

              {components.length > 0 && (
                <div className="overflow-x-auto mb-4">
                  <table className="w-full border-collapse border border-zinc-300 dark:border-zinc-700">
                    <thead>
                      <tr className="bg-purple-50 dark:bg-purple-900/20">
                        <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-left text-sm font-semibold text-black dark:text-zinc-50">
                          Type
                        </th>
                        <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-left text-sm font-semibold text-black dark:text-zinc-50">
                          Code
                        </th>
                        <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-left text-sm font-semibold text-black dark:text-zinc-50">
                          Quantity
                        </th>
                        <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-left text-sm font-semibold text-black dark:text-zinc-50">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {components.map((component, index) => (
                        <tr key={index} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                          <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2">
                            <select
                              value={component.type}
                              onChange={(e) => handleComponentChange(index, 'type', e.target.value)}
                              className="w-full px-2 py-1 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 text-sm"
                            >
                              <option value="labor">Labor (1000-1999)</option>
                              <option value="material">Material (2000-2999)</option>
                            </select>
                          </td>
                          <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2">
                            <input
                              type="text"
                              value={component.code}
                              onChange={(e) => handleComponentChange(index, 'code', e.target.value)}
                              maxLength={4}
                              pattern="[0-9]{4}"
                              className="w-full px-2 py-1 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 text-sm"
                              placeholder={component.type === 'labor' ? '1001' : '2002'}
                            />
                          </td>
                          <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2">
                            <input
                              type="number"
                              value={component.quantity}
                              onChange={(e) => handleComponentChange(index, 'quantity', e.target.value)}
                              step="0.01"
                              min="0"
                              className="w-full px-2 py-1 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 text-sm"
                              placeholder="1.5"
                            />
                          </td>
                          <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2">
                            <button
                              type="button"
                              onClick={() => removeComponent(index)}
                              className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm transition-colors"
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {components.length === 0 && (
                <div className="text-center py-8 text-zinc-600 dark:text-zinc-400 border border-zinc-300 dark:border-zinc-700 rounded-lg">
                  No components added. Click "Add Component" to add labor or material codes.
                </div>
              )}
            </div>

            {/* Calculation Results */}
            <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-6 space-y-3">
              <h3 className="text-lg font-semibold text-black dark:text-zinc-50 mb-4">
                Calculation Results
              </h3>
              <div className="flex justify-between items-center py-2 border-b border-zinc-300 dark:border-zinc-700">
                <span className="text-black dark:text-zinc-50 font-medium">Direct Cost (DC):</span>
                <span className="text-black dark:text-zinc-50 font-semibold text-right">{formatNumber(directCost, 2)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-zinc-300 dark:border-zinc-700">
                <span className="text-black dark:text-zinc-50 font-medium">Depreciation (DP):</span>
                <span className="text-black dark:text-zinc-50 font-semibold text-right">{formatNumber(depreciation, 2)}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-black dark:text-zinc-50 font-bold text-lg">Equipment Price:</span>
                <span className="text-purple-600 dark:text-purple-400 font-bold text-lg text-right">{formatNumber(equipmentPrice, 2)}</span>
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-medium py-3 px-6 rounded-lg transition-colors"
              >
                {loading ? 'Saving...' : 'Save Equipment Record'}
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
