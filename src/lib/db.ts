import fs from 'fs';
import path from 'path';

const LABOR_DB_PATH = path.join(process.cwd(), 'data', 'labor.json');
const MATERIAL_DB_PATH = path.join(process.cwd(), 'data', 'material.json');
const EQUIPMENT_DB_PATH = path.join(process.cwd(), 'data', 'equipment.json');
const ANALYSIS_DB_PATH = path.join(process.cwd(), 'data', 'analysis.json');
const PARAMETERS_DB_PATH = path.join(process.cwd(), 'data', 'parameters.json');

export interface CurrencyRecord {
  ValNo: number;   // 1 to 5
  CurName: string; // max 4 chars
  MultFact: number; // number with two decimals
}

export interface ParametersData {
  currencies: CurrencyRecord[];
  AStuVal: number; // 1 to 5 - which currency is used for calculations
}

// All codes numeric: Labor 1000-1999, Material 2000-2999, Equipment 6000-6999, Analysis 7000-7999
// Component codes (string): labor 1000-1999, material 2000-2999, equipment 6000-6999
export const isValidLaborComponentCode = (s: string) => {
  const n = parseInt(s, 10);
  return !isNaN(n) && n >= 1000 && n <= 1999;
};
export const isValidMaterialComponentCode = (s: string) => {
  const n = parseInt(s, 10);
  return !isNaN(n) && n >= 2000 && n <= 2999;
};
export const isValidEquipmentComponentCode = (s: string) => {
  const n = parseInt(s, 10);
  return !isNaN(n) && n >= 6000 && n <= 6999;
};

export interface LaborRecord {
  LCode: number; // 1000-1999
  LName: string;
  LUnit: string;
  LValue: number;
  LCur?: number;
}

export interface MaterialRecord {
  MCode: number; // 2000-2999
  MName: string;
  MUnit: string;
  MValue: number;
  MCur?: number;
}

export interface EquipmentComponent {
  code: string; // labor: "1000"-"1999", material: "2000"-"2999"
  quantity: number;
  type: 'labor' | 'material';
}

export interface EquipmentRecord {
  ECode: number; // 6000-6999
  EName: string;
  EUnit: string;
  ETVal: number;
  EDeprT: number;
  DC: number;
  DP: number;
  components: EquipmentComponent[];
}

export interface AnalysisComponent {
  code: string; // labor: "1000"-"1999", material: "2000"-"2999", equipment: "6000"-"6999"
  quantity: number;
  type: 'labor' | 'material' | 'equipment';
  DCA?: number;
  DPA?: number;
}

export interface AnalysisRecord {
  ACode: number; // 7000-7999
  AName: string;
  AUnit: string;
  AVal: number;
  DC: number;
  DP: number;
  components: AnalysisComponent[];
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

  const lCur = labor.LCur !== undefined && labor.LCur >= 1 && labor.LCur <= 5
    ? labor.LCur
    : 1;

  const records = loadLaborDatabase();
  const index = records.findIndex((r) => r.LCode === labor.LCode);

  const record = {
    ...labor,
    LValue: parseFloat(labor.LValue.toFixed(2)),
    LCur: lCur,
  };

  if (index >= 0) {
    records[index] = record;
    saveLaborDatabase(records);
    return { success: true, message: 'Labor record updated successfully' };
  } else {
    records.push(record);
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

  const mCur = material.MCur !== undefined && material.MCur >= 1 && material.MCur <= 5
    ? material.MCur
    : 1;

  const records = loadMaterialDatabase();
  const index = records.findIndex((r) => r.MCode === material.MCode);

  const record = {
    ...material,
    MValue: parseFloat(material.MValue.toFixed(2)),
    MCur: mCur,
  };

  if (index >= 0) {
    records[index] = record;
    saveMaterialDatabase(records);
    return { success: true, message: 'Material record updated successfully' };
  } else {
    records.push(record);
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
    if (component.type === 'labor' && !isValidLaborComponentCode(component.code)) {
      return { success: false, message: 'Labor code must be between 1000 and 1999' };
    }
    if (component.type === 'material' && !isValidMaterialComponentCode(component.code)) {
      return { success: false, message: 'Material code must be between 2000 and 2999' };
    }
    if (component.quantity <= 0 || isNaN(component.quantity)) {
      return { success: false, message: 'Component quantity must be a positive number' };
    }
  }

  const records = loadEquipmentDatabase();
  const index = records.findIndex((r) => r.ECode === equipment.ECode);

  const processedComponents: EquipmentComponent[] = equipment.components.map((comp) => ({
    code: String(comp.code).trim(),
    quantity: parseFloat(Number(comp.quantity).toFixed(2)),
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
    if (component.type === 'labor' && !isValidLaborComponentCode(component.code)) {
      return { success: false, message: 'Labor code must be between 1000 and 1999' };
    }
    if (component.type === 'material' && !isValidMaterialComponentCode(component.code)) {
      return { success: false, message: 'Material code must be between 2000 and 2999' };
    }
    if (component.type === 'equipment' && !isValidEquipmentComponentCode(component.code)) {
      return { success: false, message: 'Equipment code must be between 6000 and 6999' };
    }
    if (component.quantity <= 0 || isNaN(component.quantity)) {
      return { success: false, message: 'Component quantity must be a positive number' };
    }
  }

  const records = loadAnalysisDatabase();
  const index = records.findIndex((r) => r.ACode === analysis.ACode);

  const processedComponents: AnalysisComponent[] = analysis.components.map((comp) => ({
    code: String(comp.code).trim(),
    quantity: parseFloat(Number(comp.quantity).toFixed(2)),
    type: comp.type,
    DCA: comp.DCA !== undefined ? parseFloat(Number(comp.DCA).toFixed(2)) : undefined,
    DPA: comp.DPA !== undefined ? parseFloat(Number(comp.DPA).toFixed(2)) : undefined,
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

// ========== PARAMETERS (CURRENCIES + AStuVal) ==========

const defaultCurrencies: CurrencyRecord[] = [
  { ValNo: 1, CurName: 'TL', MultFact: 1.0 },
  { ValNo: 2, CurName: 'USD', MultFact: 43.0 },
  { ValNo: 3, CurName: 'EUR', MultFact: 47.3 },
  { ValNo: 4, CurName: '', MultFact: 0 },
  { ValNo: 5, CurName: '', MultFact: 0 },
];

const loadParametersDatabase = (): ParametersData => {
  ensureDataDir(PARAMETERS_DB_PATH);
  if (!fs.existsSync(PARAMETERS_DB_PATH)) {
    return { currencies: defaultCurrencies, AStuVal: 2 };
  }
  try {
    const data = fs.readFileSync(PARAMETERS_DB_PATH, 'utf-8');
    const parsed = JSON.parse(data) as ParametersData;
    if (!parsed.currencies || parsed.currencies.length !== 5) {
      return { currencies: defaultCurrencies, AStuVal: parsed.AStuVal ?? 2 };
    }
    return {
      currencies: parsed.currencies.map((c) => ({
        ValNo: c.ValNo,
        CurName: (c.CurName ?? '').slice(0, 4),
        MultFact: parseFloat(Number(c.MultFact).toFixed(2)),
      })),
      AStuVal: Math.min(5, Math.max(1, parseInt(String(parsed.AStuVal ?? 2), 10))),
    };
  } catch {
    return { currencies: defaultCurrencies, AStuVal: 2 };
  }
};

const saveParametersDatabase = (data: ParametersData) => {
  ensureDataDir(PARAMETERS_DB_PATH);
  fs.writeFileSync(PARAMETERS_DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
};

export const getParameters = (): ParametersData => loadParametersDatabase();

export const saveParameters = (data: ParametersData): { success: boolean; message: string } => {
  if (!data.currencies || data.currencies.length !== 5) {
    return { success: false, message: 'Exactly 5 currency rows are required' };
  }
  for (let i = 0; i < data.currencies.length; i++) {
    const c = data.currencies[i];
    if (c.ValNo !== i + 1) {
      return { success: false, message: `ValNo for row ${i + 1} must be ${i + 1}` };
    }
    if ((c.CurName ?? '').length > 4) {
      return { success: false, message: 'CurName cannot exceed 4 characters' };
    }
    const m = parseFloat(Number(c.MultFact).toFixed(2));
    if (isNaN(m) || m < 0) {
      return { success: false, message: 'MultFact must be a valid non-negative number' };
    }
  }
  const aStu = Math.min(5, Math.max(1, parseInt(String(data.AStuVal ?? 1), 10)));
  saveParametersDatabase({
    currencies: data.currencies.map((c) => ({
      ValNo: c.ValNo,
      CurName: (c.CurName ?? '').slice(0, 4),
      MultFact: parseFloat(Number(c.MultFact).toFixed(2)),
    })),
    AStuVal: aStu,
  });
  return { success: true, message: 'Parameters saved successfully' };
};
