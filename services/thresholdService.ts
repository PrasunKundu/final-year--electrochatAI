
import { EquipmentType, GlobalRuleSettings, EquipmentThresholdConfig, SnapshotStatus } from '../types';

const GLOBAL_SETTINGS: GlobalRuleSettings = {
  overcurrent_factor: 1.25,
  undervoltage_factor: 0.90,
  phase_imbalance_factor: 0.05, // 5% standard
  phase_loss_factor: 0.60,
  min_power_factor: 0.80,
  unbalanced_current_factor: 0.15
};

const EQUIPMENT_THRESHOLDS: Record<EquipmentType, EquipmentThresholdConfig> = {
  [EquipmentType.TRANSFORMER]: {
    oil_temp_C: { warning: { max: 80 }, critical: { max: 90 } },
    winding_temp_C: { warning: { max: 85 }, critical: { max: 100 } },
    gas_h2_ppm: { 
      warning: { max: 100, unit: 'ppm' }, 
      critical: { max: 200, unit: 'ppm' } 
    },
    moisture_ppm: { warning: { max: 25 }, critical: { max: 35 } },
    oil_level_pct: { warning: { min: 40 }, critical: { min: 20 } },
    load_percent: { warning: { max: 95 }, critical: { max: 110 } }
  },
  [EquipmentType.INDUCTION_MOTOR]: {
    temp_C: { warning: { max: 75 }, critical: { max: 85 } },
    vibration_rms: { 
      warning: { max: 2.8, unit: 'mm/s' }, 
      critical: { max: 4.5, unit: 'mm/s' } 
    },
    bearing_temp_de_C: { warning: { max: 70 }, critical: { max: 80 } },
    bearing_temp_nde_C: { warning: { max: 70 }, critical: { max: 80 } }
  },
  [EquipmentType.PCC]: {
    thd_v_pct: { warning: { max: 5 }, critical: { max: 8 } },
    frequency_hz: { 
      warning: { min: 49.5, max: 50.5 }, 
      critical: { min: 49.0, max: 51.0 } 
    },
    busbar_temp_C: { warning: { max: 75 }, critical: { max: 90 } }
  },
  [EquipmentType.MCC]: {
    thd_v_pct: { warning: { max: 5 }, critical: { max: 8 } },
    frequency_hz: { 
      warning: { min: 49.5, max: 50.5 }, 
      critical: { min: 49.0, max: 51.0 } 
    },
    busbar_temp_C: { warning: { max: 75 }, critical: { max: 90 } }
  }
};

export const getGlobalRuleSettings = (): GlobalRuleSettings => GLOBAL_SETTINGS;
export const getEquipmentThresholds = (type: EquipmentType): EquipmentThresholdConfig => EQUIPMENT_THRESHOLDS[type] || {};

export const checkParameterStatus = (
  type: EquipmentType, 
  paramKey: string, 
  value: number
): { status: SnapshotStatus, message?: string } => {
  const config = EQUIPMENT_THRESHOLDS[type]?.[paramKey];
  if (!config) return { status: SnapshotStatus.NORMAL };

  if (config.critical?.max !== undefined && value > config.critical.max) {
    return { status: SnapshotStatus.FAULT, message: `High Crit` };
  }
  if (config.critical?.min !== undefined && value < config.critical.min) {
    return { status: SnapshotStatus.FAULT, message: `Low Crit` };
  }
  if (config.warning?.max !== undefined && value > config.warning.max) {
    return { status: SnapshotStatus.WARNING, message: `High Warn` };
  }
  if (config.warning?.min !== undefined && value < config.warning.min) {
    return { status: SnapshotStatus.WARNING, message: `Low Warn` };
  }

  return { status: SnapshotStatus.NORMAL };
};
