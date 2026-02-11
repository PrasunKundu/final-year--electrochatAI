
import { EquipmentType, EquipmentData, RuleMatch, TransformerData, PanelData, MotorData } from '../types';
import { getGlobalRuleSettings, getEquipmentThresholds } from './thresholdService';

export const evaluateRules = (type: EquipmentType, data: EquipmentData): RuleMatch[] => {
  const matches: RuleMatch[] = [];
  const settings = getGlobalRuleSettings();
  const thresholds = getEquipmentThresholds(type);

  // 1. TRANSFORMER ANALYTICS
  if (type === EquipmentType.TRANSFORMER) {
    const d = data as TransformerData;
    
    // Buchholz/DGA Simulation
    if (d.gas_h2_ppm > (thresholds.gas_h2_ppm?.warning?.max || 100)) {
      matches.push({
        ruleCode: 'DGA_FAULT_H2',
        title: 'Dissolved Gas Warning',
        severity: d.gas_h2_ppm > (thresholds.gas_h2_ppm?.critical?.max || 200) ? 'CRITICAL' : 'WARNING',
        message: `High Hydrogen (${d.gas_h2_ppm}ppm) detected. Potential arcing or internal fault.`,
        recommendedActions: ['Perform full DGA test', 'Check Buchholz relay gas collection', 'Reduce load']
      });
    }

    // Overfluxing (V/f) simulation approximated by voltage deviation
    if (d.primary_voltage_kV > d.nominal_voltage_kV * 1.1) {
      matches.push({
        ruleCode: 'OVERFLUXING',
        title: 'Transformer Overfluxing',
        severity: 'CRITICAL',
        message: 'Primary voltage exceeds 110% of nominal. Risk of core saturation.',
        recommendedActions: ['Adjust Tap Changer', 'Check system voltage regulation']
      });
    }

    // Insulation Health
    if (d.moisture_ppm > (thresholds.moisture_ppm?.warning?.max || 30)) {
      matches.push({
        ruleCode: 'INSULATION_WET',
        title: 'High Moisture in Oil',
        severity: 'WARNING',
        message: `Oil moisture at ${d.moisture_ppm}ppm. Dielectric strength compromised.`,
        recommendedActions: ['Schedule oil filtration', 'Replace breather silica gel']
      });
    }
  }

  // 2. PCC / MCC PANEL ANALYTICS
  if (type === EquipmentType.PCC || type === EquipmentType.MCC) {
    const d = data as PanelData;
    
    // Phase Unbalance
    const voltages = [d.voltage_L1_V, d.voltage_L2_V, d.voltage_L3_V];
    const avgV = voltages.reduce((a, b) => a + b) / 3;
    const maxDev = Math.max(...voltages.map(v => Math.abs(v - avgV)));
    const unbalance = (maxDev / avgV) * 100;

    if (unbalance > 3) {
      matches.push({
        ruleCode: 'V_UNBALANCE',
        title: 'Voltage Unbalance Detected',
        severity: unbalance > 5 ? 'CRITICAL' : 'WARNING',
        message: `Voltage unbalance is ${unbalance.toFixed(2)}%. High risk to rotating loads.`,
        recommendedActions: ['Balance single-phase loads', 'Check for loose connections', 'Verify incoming supply']
      });
    }

    // Power Quality
    if (d.thd_v_pct > (thresholds.thd_v_pct?.warning?.max || 5)) {
      matches.push({
        ruleCode: 'PQ_THD_HIGH',
        title: 'Power Quality Alert',
        severity: 'WARNING',
        message: `THD is ${d.thd_v_pct}%. IEEE 519 standard exceeded.`,
        recommendedActions: ['Inspect VFD filters', 'Check Capacitor bank health']
      });
    }

    // Thermal Hotspots
    if (d.busbar_temp_C > (thresholds.busbar_temp_C?.warning?.max || 75)) {
      matches.push({
        ruleCode: 'BUSBAR_HOT',
        title: 'Busbar Overheating',
        severity: 'CRITICAL',
        message: `Busbar temperature at ${d.busbar_temp_C}°C. Risk of insulation melt or arc-flash.`,
        recommendedActions: ['Perform Thermal Imaging', 'Retighten busbar joints', 'Inspect ventilation']
      });
    }
  }

  // 3. INDUCTION MOTOR ANALYTICS
  if (type === EquipmentType.INDUCTION_MOTOR) {
    const d = data as MotorData;

    // Overload Protection (Service Factor 1.15)
    if (d.current_A > d.rated_current_A * 1.15) {
      matches.push({
        ruleCode: 'MOTOR_OVERLOAD',
        title: 'Stator Overload',
        severity: 'CRITICAL',
        message: `Motor drawing ${d.current_A}A (FLA: ${d.rated_current_A}A). Thermal trip imminent.`,
        recommendedActions: ['Check mechanical load/jamming', 'Verify pump/fan obstruction']
      });
    }

    // Bearing Health
    if (d.vibration_rms > (thresholds.vibration_rms?.warning?.max || 2.8)) {
      matches.push({
        ruleCode: 'VIBRATION_FAULT',
        title: 'Mechanical Vibration High',
        severity: d.vibration_rms > 4.5 ? 'CRITICAL' : 'WARNING',
        message: `RMS Vibration at ${d.vibration_rms}mm/s. Potential bearing failure or misalignment.`,
        recommendedActions: ['Perform Laser Alignment', 'Check foundation bolts', 'Analyze vibration spectrum']
      });
    }

    // Negative Phase Sequence simulation (simplified by Temp difference)
    const bearingDiff = Math.abs(d.bearing_temp_de_C - d.bearing_temp_nde_C);
    if (bearingDiff > 12) {
      matches.push({
        ruleCode: 'ASYMMETRIC_LOAD',
        title: 'Bearing Thermal Asymmetry',
        severity: 'WARNING',
        message: `Drive-end and Non-drive-end temp difference is ${bearingDiff}°C. Possible shaft misalignment.`,
        recommendedActions: ['Inspect coupling', 'Verify lubrication level']
      });
    }
  }

  return matches;
};
