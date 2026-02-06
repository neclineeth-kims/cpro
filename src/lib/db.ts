import fs from 'fs';
import path from 'path';

const LABOR_DB_PATH = path.join(process.cwd(), 'data', 'labor.json');
const MATERIAL_DB_PATH = path.join(process.cwd(), 'data', 'material.json');
const EQUIPMENT_DB_PATH = path.join(process.cwd(), 'data', 'equipment.json');
const ANALYSIS_DB_PATH = path.join(process.cwd(), 'data', 'analysis.json');
const BILL_OF_QUANTITY_DB_PATH = path.join(process.cwd(), 'data', 'bill-of-quantity.json');

export interface LaborRecord {
  LCode: number;
  LName: string;
  LUnit: string;
  LValue: number;
}

export interface MaterialRecord {
  MCode: number;
  MName: string;
  MUnit: string;
  MValue: number;
}

export interface EquipmentComponent {
  code: number;
  quantity: number;
  type: 'labor' | 'material';
}

export interface EquipmentRecord {
  ECode: number;
  EName: string;
  EUnit: string;
  ETVal: number;
  EDeprT: number;
  DC: number;
  DP: number;
  components: EquipmentComponent[];
}

export interface AnalysisComponent {
  code: number;
  quantity: number;
  type: 'labor' | 'material' | 'equipment';
  DCA?: number; // Direct Cost Amount (for equipment only)
  DPA?: number; // Depreciation Amount (for equipment only)
}

export interface AnalysisRecord {
  ACode: number;
  AName: string;
  AUnit: string;
  AVal: number;
  DC: number;
  DP: number;
  components: AnalysisComponent[];
}

export interface BillOfQuantityComponent {
  code: number;
  quantity: number;
  type: 'analysis';
  DCA?: number; // Direct Cost Amount from equipment in analysis
  DPA?: number; // Depreciation Amount from equipment in analysis
}

export interface BillOfQuantityRecord {
  BCode: number;
  BName: string;
  BUnit: string;
  BVal: number;
  DC: number;
  DP: number;
  components: BillOfQuantityComponent[];
}

// Ensure data directory exists
const ensureDataDir = (filePath: string) => {
  const dataDir = path.dirname(filePath);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
};

// Load labor database
const loadLaborDatabase = (): LaborRecord[] => {
  ensureDataDir(LABOR_DB_PATH);
  
  if (!fs.existsSync(LABOR_DB_PATH)) {
    return [];
  }

  try {
    const data = fs.readFileSync(LABOR_DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading labor database:', error);
    return [];
  }
};

// Save labor database
const saveLaborDatabase = (records: LaborRecord[]) => {
  ensureDataDir(LABOR_DB_PATH);
  fs.writeFileSync(LABOR_DB_PATH, JSON.stringify(records, null, 2), 'utf-8');
};

// Load material database
const loadMaterialDatabase = (): MaterialRecord[] => {
  ensureDataDir(MATERIAL_DB_PATH);
  
  if (!fs.existsSync(MATERIAL_DB_PATH)) {
    return [];
  }

  try {
    const data = fs.readFileSync(MATERIAL_DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading material database:', error);
    return [];
  }
};

// Save material database
const saveMaterialDatabase = (records: MaterialRecord[]) => {
  ensureDataDir(MATERIAL_DB_PATH);
  fs.writeFileSync(MATERIAL_DB_PATH, JSON.stringify(records, null, 2), 'utf-8');
};

// ========== LABOR FUNCTIONS ==========

// Get labor by LCode
export const getLaborByCode = (lCode: number): LaborRecord | null => {
  const records = loadLaborDatabase();
  return records.find((r) => r.LCode === lCode) || null;
};

// Save or update labor record
export const saveLabor = (labor: LaborRecord): { success: boolean; message: string } => {
  // Validation
  if (labor.LCode < 1000 || labor.LCode > 1999) {
    return { success: false, message: 'LCode must be between 1000 and 1999' };
  }

  if (!labor.LName || labor.LName.length > 20) {
    return { success: false, message: 'LName must be provided and cannot exceed 20 characters' };
  }

  if (!labor.LUnit || labor.LUnit.length > 3) {
    return { success: false, message: 'LUnit must be provided and cannot exceed 3 characters' };
  }

  if (labor.LValue < 0 || isNaN(labor.LValue)) {
    return { success: false, message: 'LValue must be a valid non-negative number' };
  }

  const records = loadLaborDatabase();
  const index = records.findIndex((r) => r.LCode === labor.LCode);

  if (index >= 0) {
    // Update existing record
    records[index] = {
      ...labor,
      LValue: parseFloat(labor.LValue.toFixed(2)),
    };
    saveLaborDatabase(records);
    return { success: true, message: 'Labor record updated successfully' };
  } else {
    // Insert new record
    records.push({
      ...labor,
      LValue: parseFloat(labor.LValue.toFixed(2)),
    });
    saveLaborDatabase(records);
    return { success: true, message: 'Labor record created successfully' };
  }
};

// Get all labor records
export const getAllLabor = (): LaborRecord[] => {
  return loadLaborDatabase();
};

// ========== MATERIAL FUNCTIONS ==========

// Get material by MCode
export const getMaterialByCode = (mCode: number): MaterialRecord | null => {
  const records = loadMaterialDatabase();
  return records.find((r) => r.MCode === mCode) || null;
};

// Save or update material record
export const saveMaterial = (material: MaterialRecord): { success: boolean; message: string } => {
  // Validation
  if (material.MCode < 2000 || material.MCode > 2999) {
    return { success: false, message: 'MCode must be between 2000 and 2999' };
  }

  if (!material.MName || material.MName.length > 20) {
    return { success: false, message: 'MName must be provided and cannot exceed 20 characters' };
  }

  if (!material.MUnit || material.MUnit.length > 3) {
    return { success: false, message: 'MUnit must be provided and cannot exceed 3 characters' };
  }

  if (material.MValue < 0 || isNaN(material.MValue)) {
    return { success: false, message: 'MValue must be a valid non-negative number' };
  }

  const records = loadMaterialDatabase();
  const index = records.findIndex((r) => r.MCode === material.MCode);

  if (index >= 0) {
    // Update existing record
    records[index] = {
      ...material,
      MValue: parseFloat(material.MValue.toFixed(2)),
    };
    saveMaterialDatabase(records);
    return { success: true, message: 'Material record updated successfully' };
  } else {
    // Insert new record
    records.push({
      ...material,
      MValue: parseFloat(material.MValue.toFixed(2)),
    });
    saveMaterialDatabase(records);
    return { success: true, message: 'Material record created successfully' };
  }
};

// Get all material records
export const getAllMaterial = (): MaterialRecord[] => {
  return loadMaterialDatabase();
};

// ========== EQUIPMENT FUNCTIONS ==========

// Load equipment database
const loadEquipmentDatabase = (): EquipmentRecord[] => {
  ensureDataDir(EQUIPMENT_DB_PATH);
  
  if (!fs.existsSync(EQUIPMENT_DB_PATH)) {
    return [];
  }

  try {
    const data = fs.readFileSync(EQUIPMENT_DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading equipment database:', error);
    return [];
  }
};

// Save equipment database
const saveEquipmentDatabase = (records: EquipmentRecord[]) => {
  ensureDataDir(EQUIPMENT_DB_PATH);
  fs.writeFileSync(EQUIPMENT_DB_PATH, JSON.stringify(records, null, 2), 'utf-8');
};

// Get equipment by ECode
export const getEquipmentByCode = (eCode: number): EquipmentRecord | null => {
  const records = loadEquipmentDatabase();
  const record = records.find((r) => r.ECode === eCode);
  if (record) {
    // Ensure components array exists for backward compatibility
    if (!record.components) {
      record.components = [];
    }
    return record;
  }
  return null;
};

// Save or update equipment record
export const saveEquipment = (equipment: EquipmentRecord): { success: boolean; message: string } => {
  // Validation
  if (equipment.ECode < 6000 || equipment.ECode > 6999) {
    return { success: false, message: 'ECode must be between 6000 and 6999' };
  }

  if (!equipment.EName || equipment.EName.length > 20) {
    return { success: false, message: 'EName must be provided and cannot exceed 20 characters' };
  }

  if (!equipment.EUnit || equipment.EUnit.length > 3) {
    return { success: false, message: 'EUnit must be provided and cannot exceed 3 characters' };
  }

  if (equipment.ETVal < 0 || isNaN(equipment.ETVal)) {
    return { success: false, message: 'ETVal must be a valid non-negative number' };
  }

  if (equipment.EDeprT <= 0 || isNaN(equipment.EDeprT)) {
    return { success: false, message: 'EDeprT must be a valid positive number' };
  }

  if (equipment.DC < 0 || isNaN(equipment.DC)) {
    return { success: false, message: 'DC must be a valid non-negative number' };
  }

  if (equipment.DP < 0 || isNaN(equipment.DP)) {
    return { success: false, message: 'DP must be a valid non-negative number' };
  }

  // Validate components
  if (!equipment.components || !Array.isArray(equipment.components)) {
    return { success: false, message: 'Components must be an array' };
  }

  // Validate each component (allow empty array)
  for (const component of equipment.components) {
    if (component.type === 'labor' && (component.code < 1000 || component.code > 1999)) {
      return { success: false, message: 'Labor code must be between 1000 and 1999' };
    }
    if (component.type === 'material' && (component.code < 2000 || component.code > 2999)) {
      return { success: false, message: 'Material code must be between 2000 and 2999' };
    }
    if (component.quantity <= 0 || isNaN(component.quantity)) {
      return { success: false, message: 'Component quantity must be a positive number' };
    }
  }

  const records = loadEquipmentDatabase();
  const index = records.findIndex((r) => r.ECode === equipment.ECode);

  // Process components to ensure proper formatting
  const processedComponents: EquipmentComponent[] = equipment.components.map((comp) => ({
    code: parseInt(comp.code.toString(), 10),
    quantity: parseFloat(comp.quantity.toFixed(2)),
    type: comp.type,
  }));

  if (index >= 0) {
    // Update existing record
    records[index] = {
      ...equipment,
      ETVal: parseFloat(equipment.ETVal.toFixed(2)),
      EDeprT: parseFloat(equipment.EDeprT.toFixed(2)),
      DC: parseFloat(equipment.DC.toFixed(2)),
      DP: parseFloat(equipment.DP.toFixed(2)),
      components: processedComponents,
    };
    saveEquipmentDatabase(records);
    return { success: true, message: 'Equipment record updated successfully' };
  } else {
    // Insert new record
    records.push({
      ...equipment,
      ETVal: parseFloat(equipment.ETVal.toFixed(2)),
      EDeprT: parseFloat(equipment.EDeprT.toFixed(2)),
      DC: parseFloat(equipment.DC.toFixed(2)),
      DP: parseFloat(equipment.DP.toFixed(2)),
      components: processedComponents,
    });
    saveEquipmentDatabase(records);
    return { success: true, message: 'Equipment record created successfully' };
  }
};

// Get all equipment records
export const getAllEquipment = (): EquipmentRecord[] => {
  const records = loadEquipmentDatabase();
  // Ensure components array exists for backward compatibility
  return records.map((record) => ({
    ...record,
    components: record.components || [],
  }));
};

// ========== ANALYSIS FUNCTIONS ==========

// Load analysis database
const loadAnalysisDatabase = (): AnalysisRecord[] => {
  ensureDataDir(ANALYSIS_DB_PATH);
  
  if (!fs.existsSync(ANALYSIS_DB_PATH)) {
    return [];
  }

  try {
    const data = fs.readFileSync(ANALYSIS_DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading analysis database:', error);
    return [];
  }
};

// Save analysis database
const saveAnalysisDatabase = (records: AnalysisRecord[]) => {
  ensureDataDir(ANALYSIS_DB_PATH);
  fs.writeFileSync(ANALYSIS_DB_PATH, JSON.stringify(records, null, 2), 'utf-8');
};

// Get analysis by ACode
export const getAnalysisByCode = (aCode: number): AnalysisRecord | null => {
  const records = loadAnalysisDatabase();
  const record = records.find((r) => r.ACode === aCode);
  if (record) {
    // Ensure components array exists for backward compatibility
    if (!record.components) {
      record.components = [];
    }
    return record;
  }
  return null;
};

// Save or update analysis record
export const saveAnalysis = (analysis: AnalysisRecord): { success: boolean; message: string } => {
  // Validation
  if (analysis.ACode < 7000 || analysis.ACode > 7999) {
    return { success: false, message: 'ACode must be between 7000 and 7999' };
  }

  if (!analysis.AName || analysis.AName.length > 20) {
    return { success: false, message: 'AName must be provided and cannot exceed 20 characters' };
  }

  if (!analysis.AUnit || analysis.AUnit.length > 3) {
    return { success: false, message: 'AUnit must be provided and cannot exceed 3 characters' };
  }

  if (analysis.AVal < 0 || isNaN(analysis.AVal)) {
    return { success: false, message: 'AVal must be a valid non-negative number' };
  }

  if (analysis.DC < 0 || isNaN(analysis.DC)) {
    return { success: false, message: 'DC must be a valid non-negative number' };
  }

  if (analysis.DP < 0 || isNaN(analysis.DP)) {
    return { success: false, message: 'DP must be a valid non-negative number' };
  }

  // Validate components
  if (!analysis.components || !Array.isArray(analysis.components)) {
    return { success: false, message: 'Components must be an array' };
  }

  // Validate each component
  for (const component of analysis.components) {
    if (component.type === 'labor' && (component.code < 1000 || component.code > 1999)) {
      return { success: false, message: 'Labor code must be between 1000 and 1999' };
    }
    if (component.type === 'material' && (component.code < 2000 || component.code > 2999)) {
      return { success: false, message: 'Material code must be between 2000 and 2999' };
    }
    if (component.type === 'equipment' && (component.code < 6000 || component.code > 6999)) {
      return { success: false, message: 'Equipment code must be between 6000 and 6999' };
    }
    if (component.quantity <= 0 || isNaN(component.quantity)) {
      return { success: false, message: 'Component quantity must be a positive number' };
    }
  }

  const records = loadAnalysisDatabase();
  const index = records.findIndex((r) => r.ACode === analysis.ACode);

  // Process components to ensure proper formatting
  const processedComponents: AnalysisComponent[] = analysis.components.map((comp) => ({
    code: parseInt(comp.code.toString(), 10),
    quantity: parseFloat(comp.quantity.toFixed(2)),
    type: comp.type,
    DCA: comp.DCA !== undefined ? parseFloat(comp.DCA.toFixed(2)) : undefined,
    DPA: comp.DPA !== undefined ? parseFloat(comp.DPA.toFixed(2)) : undefined,
  }));

  if (index >= 0) {
    // Update existing record
    records[index] = {
      ...analysis,
      AVal: parseFloat(analysis.AVal.toFixed(2)),
      DC: parseFloat(analysis.DC.toFixed(2)),
      DP: parseFloat(analysis.DP.toFixed(2)),
      components: processedComponents,
    };
    saveAnalysisDatabase(records);
    return { success: true, message: 'Analysis record updated successfully' };
  } else {
    // Insert new record
    records.push({
      ...analysis,
      AVal: parseFloat(analysis.AVal.toFixed(2)),
      DC: parseFloat(analysis.DC.toFixed(2)),
      DP: parseFloat(analysis.DP.toFixed(2)),
      components: processedComponents,
    });
    saveAnalysisDatabase(records);
    return { success: true, message: 'Analysis record created successfully' };
  }
};

// Get all analysis records
export const getAllAnalysis = (): AnalysisRecord[] => {
  const records = loadAnalysisDatabase();
  // Ensure components array exists for backward compatibility
  return records.map((record) => ({
    ...record,
    components: record.components || [],
  }));
};

// ========== BILL OF QUANTITY FUNCTIONS ==========

// Load bill of quantity database
const loadBillOfQuantityDatabase = (): BillOfQuantityRecord[] => {
  ensureDataDir(BILL_OF_QUANTITY_DB_PATH);
  
  if (!fs.existsSync(BILL_OF_QUANTITY_DB_PATH)) {
    return [];
  }

  try {
    const data = fs.readFileSync(BILL_OF_QUANTITY_DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading bill of quantity database:', error);
    return [];
  }
};

// Save bill of quantity database
const saveBillOfQuantityDatabase = (records: BillOfQuantityRecord[]) => {
  ensureDataDir(BILL_OF_QUANTITY_DB_PATH);
  fs.writeFileSync(BILL_OF_QUANTITY_DB_PATH, JSON.stringify(records, null, 2), 'utf-8');
};

// Get bill of quantity by BCode
export const getBillOfQuantityByCode = (bCode: number): BillOfQuantityRecord | null => {
  const records = loadBillOfQuantityDatabase();
  const record = records.find((r) => r.BCode === bCode);
  if (record) {
    // Ensure components array exists for backward compatibility
    if (!record.components) {
      record.components = [];
    }
    return record;
  }
  return null;
};

// Save or update bill of quantity record
export const saveBillOfQuantity = (billOfQuantity: BillOfQuantityRecord): { success: boolean; message: string } => {
  // Validation
  if (billOfQuantity.BCode < 9000 || billOfQuantity.BCode > 9999) {
    return { success: false, message: 'BCode must be between 9000 and 9999' };
  }

  if (!billOfQuantity.BName || billOfQuantity.BName.length > 30) {
    return { success: false, message: 'BName must be provided and cannot exceed 30 characters' };
  }

  if (!billOfQuantity.BUnit || billOfQuantity.BUnit.length > 3) {
    return { success: false, message: 'BUnit must be provided and cannot exceed 3 characters' };
  }

  if (billOfQuantity.BVal < 0 || isNaN(billOfQuantity.BVal)) {
    return { success: false, message: 'BVal must be a valid non-negative number' };
  }

  if (billOfQuantity.DC < 0 || isNaN(billOfQuantity.DC)) {
    return { success: false, message: 'DC must be a valid non-negative number' };
  }

  if (billOfQuantity.DP < 0 || isNaN(billOfQuantity.DP)) {
    return { success: false, message: 'DP must be a valid non-negative number' };
  }

  // Validate components
  if (!billOfQuantity.components || !Array.isArray(billOfQuantity.components)) {
    return { success: false, message: 'Components must be an array' };
  }

  // Validate each component
  for (const component of billOfQuantity.components) {
    if (component.type !== 'analysis' || component.code < 7000 || component.code > 7999) {
      return { success: false, message: 'Component code must be an analysis code between 7000 and 7999' };
    }
    if (component.quantity <= 0 || isNaN(component.quantity)) {
      return { success: false, message: 'Component quantity must be a positive number' };
    }
  }

  const records = loadBillOfQuantityDatabase();
  const index = records.findIndex((r) => r.BCode === billOfQuantity.BCode);

  // Process components to ensure proper formatting
  const processedComponents: BillOfQuantityComponent[] = billOfQuantity.components.map((comp) => ({
    code: parseInt(comp.code.toString(), 10),
    quantity: parseFloat(comp.quantity.toFixed(2)),
    type: comp.type,
    DCA: comp.DCA !== undefined ? parseFloat(comp.DCA.toFixed(2)) : undefined,
    DPA: comp.DPA !== undefined ? parseFloat(comp.DPA.toFixed(2)) : undefined,
  }));

  if (index >= 0) {
    // Update existing record
    records[index] = {
      ...billOfQuantity,
      BVal: parseFloat(billOfQuantity.BVal.toFixed(2)),
      DC: parseFloat(billOfQuantity.DC.toFixed(2)),
      DP: parseFloat(billOfQuantity.DP.toFixed(2)),
      components: processedComponents,
    };
    saveBillOfQuantityDatabase(records);
    return { success: true, message: 'Bill of Quantity record updated successfully' };
  } else {
    // Insert new record
    records.push({
      ...billOfQuantity,
      BVal: parseFloat(billOfQuantity.BVal.toFixed(2)),
      DC: parseFloat(billOfQuantity.DC.toFixed(2)),
      DP: parseFloat(billOfQuantity.DP.toFixed(2)),
      components: processedComponents,
    });
    saveBillOfQuantityDatabase(records);
    return { success: true, message: 'Bill of Quantity record created successfully' };
  }
};

// Get all bill of quantity records
export const getAllBillOfQuantity = (): BillOfQuantityRecord[] => {
  const records = loadBillOfQuantityDatabase();
  // Ensure components array exists for backward compatibility
  return records.map((record) => ({
    ...record,
    components: record.components || [],
  }));
};
