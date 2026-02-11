import fs from 'fs';
import path from 'path';

const LABOR_DB_PATH = path.join(process.cwd(), 'data', 'labor.json');
const MATERIAL_DB_PATH = path.join(process.cwd(), 'data', 'material.json');
const EQUIPMENT_DB_PATH = path.join(process.cwd(), 'data', 'equipment.json');
const ANALYSIS_DB_PATH = path.join(process.cwd(), 'data', 'analysis.json');
const BOQ_DB_PATH = path.join(process.cwd(), 'data', 'boq.json');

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

export interface BOQComponent {
  code: number;
  quantity: number;
  type: 'analysis' | 'labor' | 'material' | 'equipment';
}

export interface BOQRecord {
  BCode: number;
  BDef: string;
  BUnit: string;
  BQty: number;
  components: BOQComponent[];
}

export interface ProjectSummary {
  totalCost: number;
  totalDC: number;
  totalDP: number;
  laborSummary: { code: number; name: string; unit: string; totalHours: number }[];
  materialSummary: { code: number; name: string; unit: string; totalQty: number }[];
  equipmentSummary: { code: number; name: string; unit: string; totalHours: number; totalDC: number; totalDP: number; totalCost: number }[];
  boqItems: { code: number; def: string; unit: string; qty: number; unitCost: number; totalCost: number }[];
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

// ========== BOQ FUNCTIONS ==========

// Load BOQ database
const loadBOQDatabase = (): BOQRecord[] => {
  ensureDataDir(BOQ_DB_PATH);
  
  if (!fs.existsSync(BOQ_DB_PATH)) {
    return [];
  }

  try {
    const data = fs.readFileSync(BOQ_DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading BOQ database:', error);
    return [];
  }
};

// Save BOQ database
const saveBOQDatabase = (records: BOQRecord[]) => {
  ensureDataDir(BOQ_DB_PATH);
  fs.writeFileSync(BOQ_DB_PATH, JSON.stringify(records, null, 2), 'utf-8');
};

// Get BOQ by BCode
export const getBOQByCode = (bCode: number): BOQRecord | null => {
  const records = loadBOQDatabase();
  const record = records.find((r) => r.BCode === bCode);
  if (record) {
    if (!record.components) {
      record.components = [];
    }
    return record;
  }
  return null;
};

// Save or update BOQ record
export const saveBOQ = (boq: BOQRecord): { success: boolean; message: string } => {
  if (boq.BCode < 9000 || boq.BCode > 9999) {
    return { success: false, message: 'BCode must be between 9000 and 9999' };
  }

  if (!boq.BDef || boq.BDef.length > 30) {
    return { success: false, message: 'BDef must be provided and cannot exceed 30 characters' };
  }

  if (!boq.BUnit || boq.BUnit.length > 3) {
    return { success: false, message: 'BUnit must be provided and cannot exceed 3 characters' };
  }

  if (boq.BQty < 0 || isNaN(boq.BQty)) {
    return { success: false, message: 'BQty must be a valid non-negative number' };
  }

  if (!boq.components || !Array.isArray(boq.components)) {
    return { success: false, message: 'Components must be an array' };
  }

  for (const component of boq.components) {
    if (component.type === 'labor' && (component.code < 1000 || component.code > 1999)) {
      return { success: false, message: 'Labor code must be between 1000 and 1999' };
    }
    if (component.type === 'material' && (component.code < 2000 || component.code > 2999)) {
      return { success: false, message: 'Material code must be between 2000 and 2999' };
    }
    if (component.type === 'equipment' && (component.code < 6000 || component.code > 6999)) {
      return { success: false, message: 'Equipment code must be between 6000 and 6999' };
    }
    if (component.type === 'analysis' && (component.code < 7000 || component.code > 7999)) {
      return { success: false, message: 'Analysis code must be between 7000 and 7999' };
    }
    if (component.quantity <= 0 || isNaN(component.quantity)) {
      return { success: false, message: 'Component quantity must be a positive number' };
    }
  }

  const records = loadBOQDatabase();
  const index = records.findIndex((r) => r.BCode === boq.BCode);

  const processedComponents: BOQComponent[] = boq.components.map((comp) => ({
    code: parseInt(comp.code.toString(), 10),
    quantity: parseFloat(comp.quantity.toFixed(4)),
    type: comp.type,
  }));

  const processedRecord: BOQRecord = {
    BCode: boq.BCode,
    BDef: boq.BDef.trim(),
    BUnit: boq.BUnit.trim(),
    BQty: parseFloat(boq.BQty.toFixed(4)),
    components: processedComponents,
  };

  if (index >= 0) {
    records[index] = processedRecord;
    saveBOQDatabase(records);
    return { success: true, message: 'BOQ record updated successfully' };
  } else {
    records.push(processedRecord);
    saveBOQDatabase(records);
    return { success: true, message: 'BOQ record created successfully' };
  }
};

// Get all BOQ records
export const getAllBOQ = (): BOQRecord[] => {
  const records = loadBOQDatabase();
  return records.map((record) => ({
    ...record,
    components: record.components || [],
  }));
};

// ========== PROJECT SUMMARY RESOLUTION ==========

interface ResolveAccumulator {
  laborMap: Map<number, { name: string; unit: string; totalHours: number }>;
  materialMap: Map<number, { name: string; unit: string; totalQty: number }>;
  equipmentMap: Map<number, { name: string; unit: string; totalHours: number; totalDC: number; totalDP: number; totalCost: number }>;
  totalCost: number;
  totalDC: number;
  totalDP: number;
}

function resolveComponentCost(
  code: number,
  type: string,
  quantity: number,
  acc: ResolveAccumulator,
  visited: Set<string>,
  depth: number
): number {
  const MAX_DEPTH = 10;
  if (depth > MAX_DEPTH) return 0;

  const key = `${type}:${code}`;
  if (visited.has(key)) return 0;
  visited.add(key);

  let cost = 0;

  if (type === 'labor') {
    const labor = getLaborByCode(code);
    if (labor) {
      const itemCost = labor.LValue * quantity;
      cost = itemCost;
      const existing = acc.laborMap.get(code);
      if (existing) {
        existing.totalHours += quantity;
      } else {
        acc.laborMap.set(code, { name: labor.LName, unit: labor.LUnit, totalHours: quantity });
      }
      acc.totalDC += itemCost;
    }
  } else if (type === 'material') {
    const material = getMaterialByCode(code);
    if (material) {
      const itemCost = material.MValue * quantity;
      cost = itemCost;
      const existing = acc.materialMap.get(code);
      if (existing) {
        existing.totalQty += quantity;
      } else {
        acc.materialMap.set(code, { name: material.MName, unit: material.MUnit, totalQty: quantity });
      }
      acc.totalDC += itemCost;
    }
  } else if (type === 'equipment') {
    const equipment = getEquipmentByCode(code);
    if (equipment) {
      const dcAmount = equipment.DC * quantity;
      const dpAmount = equipment.DP * quantity;
      const eqCost = dcAmount + dpAmount;
      cost = eqCost;
      const existing = acc.equipmentMap.get(code);
      if (existing) {
        existing.totalHours += quantity;
        existing.totalDC += dcAmount;
        existing.totalDP += dpAmount;
        existing.totalCost += eqCost;
      } else {
        acc.equipmentMap.set(code, { name: equipment.EName, unit: equipment.EUnit, totalHours: quantity, totalDC: dcAmount, totalDP: dpAmount, totalCost: eqCost });
      }
      acc.totalDC += dcAmount;
      acc.totalDP += dpAmount;
      // Also resolve equipment's own labor/material sub-components
      if (equipment.components && equipment.components.length > 0) {
        for (const sub of equipment.components) {
          const subVisited = new Set(visited);
          resolveComponentCost(sub.code, sub.type, sub.quantity * quantity, acc, subVisited, depth + 1);
        }
      }
    }
  } else if (type === 'analysis') {
    const analysis = getAnalysisByCode(code);
    if (analysis) {
      for (const sub of analysis.components) {
        const subVisited = new Set(visited);
        cost += resolveComponentCost(sub.code, sub.type, sub.quantity * quantity, acc, subVisited, depth + 1);
      }
    }
  }

  visited.delete(key);
  return cost;
}

export const resolveProjectSummary = (): ProjectSummary => {
  const boqRecords = getAllBOQ();

  const acc: ResolveAccumulator = {
    laborMap: new Map(),
    materialMap: new Map(),
    equipmentMap: new Map(),
    totalCost: 0,
    totalDC: 0,
    totalDP: 0,
  };

  const boqItems: ProjectSummary['boqItems'] = [];

  for (const boq of boqRecords) {
    // Calculate unit cost (resolve with quantity=1 per component)
    const unitAcc: ResolveAccumulator = {
      laborMap: new Map(),
      materialMap: new Map(),
      equipmentMap: new Map(),
      totalCost: 0,
      totalDC: 0,
      totalDP: 0,
    };

    let unitCost = 0;
    for (const comp of boq.components) {
      unitCost += resolveComponentCost(comp.code, comp.type, comp.quantity, unitAcc, new Set(), 0);
    }

    const totalCost = unitCost * boq.BQty;
    boqItems.push({
      code: boq.BCode,
      def: boq.BDef,
      unit: boq.BUnit,
      qty: boq.BQty,
      unitCost: parseFloat(unitCost.toFixed(2)),
      totalCost: parseFloat(totalCost.toFixed(2)),
    });

    // Now resolve with actual BQty for accumulation
    for (const comp of boq.components) {
      resolveComponentCost(comp.code, comp.type, comp.quantity * boq.BQty, acc, new Set(), 0);
    }
  }

  // Convert maps to arrays
  const laborSummary = Array.from(acc.laborMap.entries()).map(([code, data]) => ({
    code,
    name: data.name,
    unit: data.unit,
    totalHours: parseFloat(data.totalHours.toFixed(4)),
  }));

  const materialSummary = Array.from(acc.materialMap.entries()).map(([code, data]) => ({
    code,
    name: data.name,
    unit: data.unit,
    totalQty: parseFloat(data.totalQty.toFixed(4)),
  }));

  const equipmentSummary = Array.from(acc.equipmentMap.entries()).map(([code, data]) => ({
    code,
    name: data.name,
    unit: data.unit,
    totalHours: parseFloat(data.totalHours.toFixed(4)),
    totalDC: parseFloat(data.totalDC.toFixed(2)),
    totalDP: parseFloat(data.totalDP.toFixed(2)),
    totalCost: parseFloat(data.totalCost.toFixed(2)),
  }));

  const grandTotal = boqItems.reduce((sum, item) => sum + item.totalCost, 0);

  return {
    totalCost: parseFloat(grandTotal.toFixed(2)),
    totalDC: parseFloat(acc.totalDC.toFixed(2)),
    totalDP: parseFloat(acc.totalDP.toFixed(2)),
    laborSummary,
    materialSummary,
    equipmentSummary,
    boqItems,
  };
};
