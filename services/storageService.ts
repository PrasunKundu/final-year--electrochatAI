import { Snapshot, EquipmentType, SnapshotStatus } from '../types';
import { SEED_DATA_KEY, DEFAULT_MOTOR, DEFAULT_TRANSFORMER } from '../constants';
import { evaluateRules } from './ruleEngine';
import { v4 as uuidv4 } from 'uuid';

// Fallback UUID if package not present in environment (simple random)
const generateId = () => Math.random().toString(36).substring(2, 15);

export const getSnapshots = (): Snapshot[] => {
  const data = localStorage.getItem(SEED_DATA_KEY);
  if (!data) return seedData();
  return JSON.parse(data);
};

export const getSnapshotById = (id: string): Snapshot | undefined => {
  const snapshots = getSnapshots();
  return snapshots.find(s => s.id === id);
};

export const saveSnapshot = (snapshot: Snapshot): void => {
  const snapshots = getSnapshots();
  const index = snapshots.findIndex(s => s.id === snapshot.id);
  
  // Re-evaluate rules before saving to ensure consistency
  const rules = evaluateRules(snapshot.equipmentType, snapshot.data);
  const status = rules.some(r => r.severity === 'CRITICAL') 
    ? SnapshotStatus.FAULT 
    : rules.length > 0 
      ? SnapshotStatus.WARNING 
      : SnapshotStatus.NORMAL;

  const updatedSnapshot = {
    ...snapshot,
    ruleMatches: rules,
    derivedStatus: status
  };

  if (index >= 0) {
    snapshots[index] = updatedSnapshot;
  } else {
    snapshots.push(updatedSnapshot);
  }
  
  localStorage.setItem(SEED_DATA_KEY, JSON.stringify(snapshots));
};

export const createSnapshot = (type: EquipmentType, data: any): string => {
  const id = generateId();
  const now = new Date().toISOString();
  
  const rules = evaluateRules(type, data);
  const status = rules.some(r => r.severity === 'CRITICAL') 
    ? SnapshotStatus.FAULT 
    : rules.length > 0 
      ? SnapshotStatus.WARNING 
      : SnapshotStatus.NORMAL;

  const newSnapshot: Snapshot = {
    id,
    equipmentType: type,
    timestamp: now,
    data,
    derivedStatus: status,
    ruleMatches: rules,
    history: [{ timestamp: now, action: 'CREATED', note: 'Initial snapshot created' }]
  };

  const snapshots = getSnapshots();
  snapshots.unshift(newSnapshot);
  localStorage.setItem(SEED_DATA_KEY, JSON.stringify(snapshots));
  return id;
};

const seedData = (): Snapshot[] => {
  const snapshots: Snapshot[] = [];
  
  // 1. Healthy Transformer
  snapshots.push({
    id: 'seed-1',
    equipmentType: EquipmentType.TRANSFORMER,
    timestamp: new Date().toISOString(),
    data: { ...DEFAULT_TRANSFORMER },
    derivedStatus: SnapshotStatus.NORMAL,
    ruleMatches: [],
    history: []
  });

  // 2. Faulty Motor
  const faultyMotorData = { ...DEFAULT_MOTOR, current_A: 75, temp_C: 95 }; // Overcurrent + Overheat
  snapshots.push({
    id: 'seed-2',
    equipmentType: EquipmentType.INDUCTION_MOTOR,
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    data: faultyMotorData,
    derivedStatus: SnapshotStatus.FAULT,
    ruleMatches: evaluateRules(EquipmentType.INDUCTION_MOTOR, faultyMotorData),
    history: []
  });

  localStorage.setItem(SEED_DATA_KEY, JSON.stringify(snapshots));
  return snapshots;
};