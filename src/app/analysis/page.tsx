'use client';

import { useState, FormEvent, ChangeEvent, useEffect } from 'react';
import { formatNumber } from '@/lib/format';

interface AnalysisData {
  ACode: string;
  AName: string;
  AUnit: string;
  AVal: string;
}

interface ComponentItem {
  code: string;
  quantity: string;
  type: 'labor' | 'material' | 'equipment';
  DCA?: number;
  DPA?: number;
  calculatedValue?: number; // LValue × quantity for labor, MValue × quantity for material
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

interface EquipmentRecord {
  ECode: number;
  EName: string;
  EUnit: string;
  ETVal: number;
  EDeprT: number;
  DC: number;
  DP: number;
  components: any[];
}

export default function AnalysisInputPage() {
  const [formData, setFormData] = useState<AnalysisData>({
    ACode: '',
    AName: '',
    AUnit: '',
    AVal: '',
  });
  const [components, setComponents] = useState<ComponentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isLoadingExisting, setIsLoadingExisting] = useState(false);
  const [directCost, setDirectCost] = useState(0);
  const [depreciation, setDepreciation] = useState(0);
  const [analysisPrice, setAnalysisPrice] = useState(0);

  // Calculate values whenever components change
  useEffect(() => {
    const calculateValues = async () => {
      let dc = 0;
      let dp = 0;

      // Calculate Direct Cost and Depreciation from components, and update component calculated values
      const updatedComponents = await Promise.all(
        components.map(async (component) => {
          const code = parseInt(component.code, 10);
          const quantity = parseFloat(component.quantity);

          if (isNaN(code) || isNaN(quantity) || quantity <= 0) {
            return { ...component, calculatedValue: undefined };
          }

          try {
            if (component.type === 'labor' && code >= 1000 && code <= 1999) {
              const response = await fetch(`/api/labor?lCode=${code}`);
              const result = await response.json();
              if (result.data) {
                const calculatedValue = result.data.LValue * quantity;
                dc += calculatedValue;
                return { ...component, calculatedValue };
              }
            } else if (component.type === 'material' && code >= 2000 && code <= 2999) {
              const response = await fetch(`/api/material?mCode=${code}`);
              const result = await response.json();
              if (result.data) {
                const calculatedValue = result.data.MValue * quantity;
                dc += calculatedValue;
                return { ...component, calculatedValue };
              }
            } else if (component.type === 'equipment' && code >= 6000 && code <= 6999) {
              const response = await fetch(`/api/equipment?eCode=${code}`);
              const result = await response.json();
              if (result.data) {
                const equipment: EquipmentRecord = result.data;
                // Equipment Direct Cost = quantity × DC (Direct Cost from equipment record)
                const calculatedValue = equipment.DC * quantity;
                // DC includes equipment DC × quantity
                dc += calculatedValue;
                // DP comes from equipment depreciation DP × quantity
                const dpa = equipment.DP * quantity;
                dp += dpa;
                return { ...component, calculatedValue, DCA: calculatedValue, DPA: dpa };
              }
            }
          } catch (error) {
            console.error('Error fetching component value:', error);
          }
          return { ...component, calculatedValue: undefined };
        })
      );

      // Only update components if calculated values have changed
      const hasChanged = updatedComponents.some((updated, index) => {
        const current = components[index];
        if (!current) return true;
        return updated.calculatedValue !== current.calculatedValue ||
               updated.DCA !== current.DCA ||
               updated.DPA !== current.DPA;
      });

      if (hasChanged) {
        setComponents(updatedComponents);
      }

      setDirectCost(parseFloat(dc.toFixed(2)));
      setDepreciation(parseFloat(dp.toFixed(2)));
      setAnalysisPrice(parseFloat((dc + dp).toFixed(2)));
    };

    calculateValues();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [components.map(c => `${c.code}-${c.quantity}-${c.type}`).join(',')]);

  // Handle ACode input and check if it exists
  const handleACodeChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, ACode: value }));

    // Check if ACode is valid and complete (4 digits)
    if (value.length === 4 && /^\d{4}$/.test(value)) {
      const code = parseInt(value, 10);
      if (code >= 7000 && code <= 7999) {
        setIsLoadingExisting(true);
        setMessage(null);

        try {
          const response = await fetch(`/api/analysis?aCode=${code}`);
          const result = await response.json();

          if (result.data) {
            // Load existing data
            setFormData({
              ACode: result.data.ACode.toString(),
              AName: result.data.AName,
              AUnit: result.data.AUnit,
              AVal: result.data.AVal.toString(),
            });
            // Load components if they exist
            if (result.data.components && Array.isArray(result.data.components)) {
              setComponents(
                result.data.components.map((comp: any) => ({
                  code: comp.code.toString(),
                  quantity: comp.quantity.toString(),
                  type: comp.type,
                  DCA: comp.DCA,
                  DPA: comp.DPA,
                }))
              );
            } else {
              setComponents([]);
            }
            setMessage({
              type: 'success',
              text: 'Existing analysis record loaded',
            });
          } else {
            // Clear other fields for new record
            setFormData((prev) => ({
              ...prev,
              AName: '',
              AUnit: '',
              AVal: '',
            }));
            setMessage({
              type: 'success',
              text: 'New analysis code - ready for input',
            });
          }
        } catch (error) {
          console.error('Error checking analysis code:', error);
          setMessage({
            type: 'error',
            text: 'Error checking analysis code',
          });
        } finally {
          setIsLoadingExisting(false);
        }
      } else {
        setMessage({
          type: 'error',
          text: 'ACode must be between 7000 and 7999',
        });
      }
    } else if (value.length > 0) {
      setMessage({
        type: 'error',
        text: 'ACode must be 4 digits',
      });
    } else {
      setMessage(null);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    // Validation for specific fields
    if (name === 'AName' && value.length > 20) {
      setMessage({
        type: 'error',
        text: 'AName cannot exceed 20 characters',
      });
      return;
    }
    
    if (name === 'AUnit' && value.length > 3) {
      setMessage({
        type: 'error',
        text: 'AUnit cannot exceed 3 characters',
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
    if (!formData.ACode || parseInt(formData.ACode, 10) < 7000 || parseInt(formData.ACode, 10) > 7999) {
      setMessage({
        type: 'error',
        text: 'ACode must be between 7000 and 7999',
      });
      setLoading(false);
      return;
    }

    if (!formData.AName || formData.AName.length > 20) {
      setMessage({
        type: 'error',
        text: 'AName is required and must be 20 characters or less',
      });
      setLoading(false);
      return;
    }

    if (!formData.AUnit || formData.AUnit.length > 3) {
      setMessage({
        type: 'error',
        text: 'AUnit is required and must be 3 characters or less',
      });
      setLoading(false);
      return;
    }

    if (!formData.AVal || isNaN(Number(formData.AVal)) || Number(formData.AVal) < 0) {
      setMessage({
        type: 'error',
        text: 'AVal must be a valid non-negative number',
      });
      setLoading(false);
      return;
    }

    try {
      // Prepare components for submission - calculate DCA and DPA for equipment
      const componentsToSave = await Promise.all(
        components
          .filter((comp) => comp.code && comp.quantity)
          .map(async (comp) => {
            const code = parseInt(comp.code, 10);
            const quantity = parseFloat(comp.quantity);
            
            if (comp.type === 'equipment' && code >= 6000 && code <= 6999) {
              try {
                const response = await fetch(`/api/equipment?eCode=${code}`);
                const result = await response.json();
                if (result.data) {
                  const equipment: EquipmentRecord = result.data;
                  // DCA = DC × quantity (Direct Cost of equipment)
                  const dca = equipment.DC * quantity;
                  // DPA = DP × quantity (Depreciation)
                  const dpa = equipment.DP * quantity;
                  return {
                    code: parseInt(comp.code, 10),
                    quantity: parseFloat(comp.quantity),
                    type: comp.type,
                    DCA: parseFloat(dca.toFixed(2)),
                    DPA: parseFloat(dpa.toFixed(2)),
                  };
                }
              } catch (error) {
                console.error('Error fetching equipment:', error);
              }
            }
            
            return {
              code: parseInt(comp.code, 10),
              quantity: parseFloat(comp.quantity),
              type: comp.type,
              DCA: undefined,
              DPA: undefined,
            };
          })
      );

      const response = await fetch('/api/analysis', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ACode: parseInt(formData.ACode, 10),
          AName: formData.AName.trim(),
          AUnit: formData.AUnit.trim(),
          AVal: parseFloat(formData.AVal),
          DC: directCost,
          DP: depreciation,
          components: componentsToSave,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage({
          type: 'success',
          text: result.message || 'Analysis record saved successfully!',
        });
      } else {
        setMessage({
          type: 'error',
          text: result.error || 'Failed to save analysis record',
        });
      }
    } catch (error) {
      console.error('Error saving analysis:', error);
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
      ACode: '',
      AName: '',
      AUnit: '',
      AVal: '',
    });
    setComponents([]);
    setMessage(null);
    setDirectCost(0);
    setDepreciation(0);
    setAnalysisPrice(0);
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
            Analysis Rate Input
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 mb-8">
            Enter analysis information. ACode must be between 7000-7999.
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
            {/* Analysis Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="ACode"
                  className="block text-sm font-medium text-black dark:text-zinc-50 mb-2"
                >
                  Analysis Code (ACode) <span className="text-red-500">*</span>
                  <span className="text-xs text-zinc-500 ml-2">(7000-7999)</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    id="ACode"
                    name="ACode"
                    value={formData.ACode}
                    onChange={handleACodeChange}
                    maxLength={4}
                    pattern="[0-9]{4}"
                    required
                    className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="e.g., 7001"
                  />
                  {isLoadingExisting && (
                    <div className="absolute right-3 top-2.5">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-orange-500"></div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="AName"
                  className="block text-sm font-medium text-black dark:text-zinc-50 mb-2"
                >
                  Analysis Name (AName) <span className="text-red-500">*</span>
                  <span className="text-xs text-zinc-500 ml-2">(max 20 chars)</span>
                </label>
                <input
                  type="text"
                  id="AName"
                  name="AName"
                  value={formData.AName}
                  onChange={handleInputChange}
                  maxLength={20}
                  required
                  className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="e.g., Excavation"
                />
                <p className="text-xs text-zinc-500 mt-1">
                  {formData.AName.length}/20 characters
                </p>
              </div>

              <div>
                <label
                  htmlFor="AUnit"
                  className="block text-sm font-medium text-black dark:text-zinc-50 mb-2"
                >
                  Unit (AUnit) <span className="text-red-500">*</span>
                  <span className="text-xs text-zinc-500 ml-2">(max 3 chars)</span>
                </label>
                <input
                  type="text"
                  id="AUnit"
                  name="AUnit"
                  value={formData.AUnit}
                  onChange={handleInputChange}
                  maxLength={3}
                  required
                  className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="e.g., cum"
                />
                <p className="text-xs text-zinc-500 mt-1">
                  {formData.AUnit.length}/3 characters
                </p>
              </div>

              <div>
                <label
                  htmlFor="AVal"
                  className="block text-sm font-medium text-black dark:text-zinc-50 mb-2"
                >
                  Analysis Value (AVal) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  id="AVal"
                  name="AVal"
                  value={formData.AVal}
                  onChange={handleInputChange}
                  step="0.01"
                  min="0"
                  required
                  className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="e.g., 1000"
                />
              </div>
            </div>

            {/* Components Table */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-black dark:text-zinc-50">
                  Labor, Material & Equipment Components
                </h3>
                <button
                  type="button"
                  onClick={addComponent}
                  className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  + Add Component
                </button>
              </div>

              {components.length > 0 && (
                <div className="overflow-x-auto mb-4">
                  <table className="w-full border-collapse border border-zinc-300 dark:border-zinc-700">
                    <thead>
                      <tr className="bg-orange-50 dark:bg-orange-900/20">
                        <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-left text-sm font-semibold text-black dark:text-zinc-50">
                          Type
                        </th>
                        <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-left text-sm font-semibold text-black dark:text-zinc-50">
                          Code
                        </th>
                        <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-left text-sm font-semibold text-black dark:text-zinc-50">
                          Quantity
                        </th>
                        <th className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-right text-sm font-semibold text-black dark:text-zinc-50">
                          Value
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
                              <option value="equipment">Equipment (6000-6999)</option>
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
                              placeholder={
                                component.type === 'labor' ? '1001' : 
                                component.type === 'material' ? '2002' : 
                                '6001'
                              }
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
                          <td className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-right">
                            {component.calculatedValue !== undefined ? (
                              <span className="text-sm font-semibold text-black dark:text-zinc-50">
                                {formatNumber(component.calculatedValue, 2)}
                              </span>
                            ) : component.type === 'equipment' && component.DCA !== undefined ? (
                              <span className="text-sm font-semibold text-black dark:text-zinc-50">
                                {formatNumber(component.DCA, 2)}
                              </span>
                            ) : (
                              <span className="text-sm text-zinc-400">-</span>
                            )}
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
                  No components added. Click "Add Component" to add labor, material, or equipment codes.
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
                <span className="text-black dark:text-zinc-50 font-bold text-lg">Analysis Price:</span>
                <span className="text-orange-600 dark:text-orange-400 font-bold text-lg text-right">{formatNumber(analysisPrice, 2)}</span>
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 text-white font-medium py-3 px-6 rounded-lg transition-colors"
              >
                {loading ? 'Saving...' : 'Save Analysis Record'}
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
