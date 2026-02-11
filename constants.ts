
import { EquipmentType, MotorType, TransformerData, PanelData, MotorData } from './types';

export const APP_NAME = "ElectroChat Diagnostic";

export const DEFAULT_TRANSFORMER: TransformerData = {
  nominal_voltage_kV: 33,
  primary_voltage_kV: 32.8,
  secondary_voltage_kV: 11.2,
  tap_position: 5,
  oil_temp_C: 55,
  winding_temp_C: 62,
  load_percent: 65,
  gas_h2_ppm: 15,
  moisture_ppm: 12,
  oil_level_pct: 88,
  tank_pressure_psi: 2.5,
};

export const DEFAULT_PANEL: PanelData = {
  nominal_voltage_V: 415,
  voltage_L1_V: 414,
  voltage_L2_V: 416,
  voltage_L3_V: 413,
  current_L1_A: 180,
  current_L2_A: 178,
  current_L3_A: 182,
  power_factor: 0.94,
  frequency_hz: 50.0,
  thd_v_pct: 1.8,
  busbar_temp_C: 45,
};

export const DEFAULT_MOTOR: MotorData = {
  motor_type: MotorType.SQUIRREL_CAGE,
  supply_voltage_V: 415,
  current_A: 42,
  rated_current_A: 55,
  power_factor: 0.85,
  speed_rpm: 1485,
  temp_C: 58,
  vibration_rms: 1.2,
  bearing_temp_de_C: 52,
  bearing_temp_nde_C: 48,
  torque_nm: 250,
};

export const SEED_DATA_KEY = 'electrochat_snapshots_v2';

export const EQUIPMENT_OPTIONS = Object.values(EquipmentType);
