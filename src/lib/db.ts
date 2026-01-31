import fs from 'fs';
import path from 'path';

const LABOR_DB_PATH = path.join(process.cwd(), 'data', 'labor.json');
const MATERIAL_DB_PATH = path.join(process.cwd(), 'data', 'material.json');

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
