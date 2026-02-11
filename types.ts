
export enum EquipmentType {
  TRANSFORMER = 'Transformer',
  PCC = 'PCC',
  MCC = 'MCC',
  INDUCTION_MOTOR = 'Induction Motor'
}

export enum MotorType {
  SQUIRREL_CAGE = 'Squirrel Cage',
  SLIP_RING = 'Slip Ring',
  VERTICAL_HOLLOW_SHAFT = 'VHS'
}

export enum SnapshotStatus {
  NORMAL = 'Normal',
  WARNING = 'Warning',
  FAULT = 'Fault'
}

export interface BaseSnapshotData {
  notes?: string;
}

export interface TransformerData extends BaseSnapshotData {
  nominal_voltage_kV: number;
  primary_voltage_kV: number;
  secondary_voltage_kV: number;
  tap_position: number;
  oil_temp_C: number;
  winding_temp_C: number;
  load_percent: number;
  gas_h2_ppm: number;
  moisture_ppm: number;
  oil_level_pct: number;
  tank_pressure_psi: number;
}

export interface PanelData extends BaseSnapshotData {
  nominal_voltage_V: number;
  voltage_L1_V: number;
  voltage_L2_V: number;
  voltage_L3_V: number;
  current_L1_A: number;
  current_L2_A: number;
  current_L3_A: number;
  power_factor: number;
  frequency_hz: number;
  thd_v_pct: number;
  busbar_temp_C: number;
}

export interface MotorData extends BaseSnapshotData {
  motor_type: MotorType;
  supply_voltage_V: number;
  current_A: number;
  rated_current_A: number;
  power_factor: number;
  speed_rpm: number;
  temp_C: number;
  vibration_rms: number;
  bearing_temp_de_C: number;
  bearing_temp_nde_C: number;
  torque_nm: number;
}

export type EquipmentData = TransformerData | PanelData | MotorData;

export interface RuleMatch {
  ruleCode: string;
  title: string;
  severity: 'WARNING' | 'CRITICAL';
  message: string;
  recommendedActions: string[];
}

export interface AuditLog {
  timestamp: string;
  action: string;
  note: string;
}

export interface Snapshot {
  id: string;
  equipmentType: EquipmentType;
  timestamp: string;
  data: EquipmentData;
  derivedStatus: SnapshotStatus;
  ruleMatches: RuleMatch[];
  history: AuditLog[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  timestamp: number;
  isDiagnosing?: boolean;
}

export interface RangeThreshold {
  min?: number;
  max?: number;
  unit?: string;
}

export interface ParameterThresholds {
  warning?: RangeThreshold;
  critical?: RangeThreshold;
}

export type EquipmentThresholdConfig = Record<string, ParameterThresholds>;

export interface GlobalRuleSettings {
  overcurrent_factor: number;
  undervoltage_factor: number;
  phase_imbalance_factor: number;
  phase_loss_factor: number;
  min_power_factor: number;
  unbalanced_current_factor: number;
}
