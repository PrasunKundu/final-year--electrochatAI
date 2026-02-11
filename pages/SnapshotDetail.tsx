
import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getSnapshotById, saveSnapshot } from '../services/storageService';
import { getDiagnosis, sendChatResponse } from '../services/geminiService';
import { checkParameterStatus, getEquipmentThresholds } from '../services/thresholdService';
import { Snapshot, SnapshotStatus, ChatMessage, EquipmentType, MotorType } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import ReactMarkdown from 'react-markdown';

const SectorMonitor: React.FC<{
  label: string;
  fieldKey: string;
  value: any;
  onChange: (val: any) => void;
  equipmentType: EquipmentType;
}> = ({ label, fieldKey, value, onChange, equipmentType }) => {
  if (typeof value === 'string' && fieldKey === 'motor_type') {
      return (
        <div className="bg-industrial-900/40 border border-industrial-700 p-3 rounded-lg flex flex-col justify-between">
           <span className="text-[9px] uppercase font-black text-gray-500 tracking-[0.1em] font-mono mb-2">{label.replace(/_/g, ' ')}</span>
           <select 
             value={value} 
             onChange={(e) => onChange(e.target.value)}
             className="bg-industrial-800 text-xs font-mono text-industrial-accent outline-none border border-industrial-700 rounded p-1 cursor-pointer"
           >
             {Object.values(MotorType).map(t => <option key={t} value={t}>{t}</option>)}
           </select>
        </div>
      );
  }

  const validation = typeof value === 'number' ? checkParameterStatus(equipmentType, fieldKey, value) : { status: SnapshotStatus.NORMAL };
  const thresholds = getEquipmentThresholds(equipmentType)[fieldKey];
  
  let glowColor = 'border-industrial-700';
  let dotColor = 'bg-industrial-600';
  
  if (validation.status === SnapshotStatus.FAULT) {
    glowColor = 'border-red-900 shadow-[0_0_10px_rgba(239,68,68,0.2)]';
    dotColor = 'bg-red-500 shadow-[0_0_5px_rgba(239,68,68,0.8)]';
  } else if (validation.status === SnapshotStatus.WARNING) {
    glowColor = 'border-yellow-900 shadow-[0_0_10px_rgba(234,179,8,0.2)]';
    dotColor = 'bg-yellow-500 shadow-[0_0_5px_rgba(234,179,8,0.8)]';
  } else if (typeof value === 'number') {
    dotColor = 'bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.8)]';
  }

  return (
    <div className={`bg-industrial-900/40 border ${glowColor} p-3 rounded-lg hover:border-industrial-500 transition-all flex flex-col justify-between h-24`}>
      <div className="flex justify-between items-start">
        <div className="flex flex-col">
          <span className="text-[9px] uppercase font-black text-gray-500 tracking-[0.1em] font-mono leading-none">{label.replace(/_/g, ' ')}</span>
          <span className="text-lg font-black font-mono text-white mt-1 leading-none tabular-nums">
            {value}
            <span className="text-[10px] text-gray-600 ml-1 font-normal">{thresholds?.warning?.unit || ''}</span>
          </span>
        </div>
        <div className={`w-1.5 h-1.5 rounded-full ${dotColor}`}></div>
      </div>
      
      <div className="w-full mt-auto">
        <input 
          type="range"
          min={thresholds?.warning?.min ? thresholds.warning.min * 0.5 : 0}
          max={thresholds?.critical?.max ? thresholds.critical.max * 1.3 : (value || 100) * 1.5}
          step="0.1"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="w-full h-1 bg-industrial-800 rounded-lg appearance-none cursor-pointer accent-industrial-accent"
        />
      </div>
    </div>
  );
};

export const SnapshotDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [formData, setFormData] = useState<any>({});
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (id) {
      const data = getSnapshotById(id);
      if (data) { 
        setSnapshot(data); 
        setFormData(data.data); 
      } else navigate('/');
    }
  }, [id, navigate]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isAiLoading]);

  const handleCommit = () => {
    if (!snapshot) return;
    const updated = { ...snapshot, data: formData, timestamp: new Date().toISOString() };
    saveSnapshot(updated);
    const reloaded = getSnapshotById(id!);
    if (reloaded) setSnapshot(reloaded);
  };

  const handleAnalyze = async () => {
    if (!snapshot) return;
    setIsAiLoading(true);
    const diagnosis = await getDiagnosis(snapshot, snapshot.ruleMatches);
    setChatMessages(prev => [...prev, { 
      id: Date.now().toString(), 
      role: 'model', 
      content: diagnosis, 
      timestamp: Date.now(), 
      isDiagnosing: true 
    }]);
    setIsAiLoading(false);
  };

  const renderSection = (title: string, fields: string[]) => (
    <div className="mb-8">
      <div className="flex items-center gap-4 mb-4">
        <h3 className="text-[10px] font-black text-industrial-500 uppercase tracking-[0.3em] whitespace-nowrap">{title}</h3>
        <div className="h-[1px] w-full bg-industrial-700/50"></div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {fields.map(f => (
          formData[f] !== undefined && (
            <SectorMonitor 
              key={f} 
              label={f} 
              fieldKey={f} 
              value={formData[f]} 
              equipmentType={snapshot!.equipmentType} 
              onChange={(val) => setFormData({...formData, [f]: val})} 
            />
          )
        ))}
      </div>
    </div>
  );

  if (!snapshot) return null;

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] gap-4 px-2 lg:px-0">
      
      {/* HUD BAR */}
      <div className="flex flex-wrap gap-4 items-stretch shrink-0">
        <div className="flex-1 bg-industrial-800 border border-industrial-700 p-4 rounded shadow-2xl flex flex-col justify-center">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-xl font-black text-white uppercase italic tracking-tighter">
                {snapshot.equipmentType} <span className="text-industrial-accent">Control Room</span>
              </h1>
              <p className="text-[9px] text-industrial-500 font-mono">ASSET ID: {snapshot.id.toUpperCase()}</p>
            </div>
            <StatusBadge status={snapshot.derivedStatus} />
          </div>
        </div>

        <div className="bg-industrial-800 border border-industrial-700 p-4 rounded flex gap-8 items-center min-w-[300px]">
           <div className="flex flex-col">
              <span className="text-[8px] font-bold text-gray-500 uppercase">System Frequency</span>
              <span className="text-xl font-mono text-white">{(formData.frequency_hz || 50.0).toFixed(2)}Hz</span>
           </div>
           <div className="flex flex-col">
              <span className="text-[8px] font-bold text-gray-500 uppercase">Power Factor</span>
              <span className="text-xl font-mono text-white">{(formData.power_factor || 0.00).toFixed(2)}</span>
           </div>
           <div className="flex flex-col">
              <span className="text-[8px] font-bold text-gray-500 uppercase">Core Temperature</span>
              <span className="text-xl font-mono text-red-400">{(formData.temp_C || formData.winding_temp_C || 0).toFixed(0)}°C</span>
           </div>
        </div>

        <button 
          onClick={handleCommit}
          className="bg-industrial-accent hover:bg-cyan-400 text-black text-xs font-black px-8 rounded transition-all uppercase tracking-tighter shadow-[0_0_15px_rgba(0,212,255,0.2)]"
        >
          Commit Update
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 flex-1 min-h-0">
        
        {/* TELEMETRY MATRIX */}
        <div className="flex-[3] bg-industrial-800 rounded-lg border border-industrial-700 overflow-y-auto custom-scrollbar p-6 shadow-2xl relative">
          
          {snapshot.ruleMatches.length > 0 && (
            <div className="mb-8 border-l-4 border-red-600 bg-red-900/10 p-4 flex flex-col gap-2 rounded-r">
               <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">CRITICAL ANOMALIES DETECTED ({snapshot.ruleMatches.length})</span>
               <div className="flex flex-wrap gap-2">
                 {snapshot.ruleMatches.map((r, i) => (
                   <span key={i} className="bg-red-950/50 border border-red-800/50 px-2 py-1 text-[9px] font-mono text-red-300 rounded uppercase">
                     {r.ruleCode}: {r.title}
                   </span>
                 ))}
               </div>
            </div>
          )}

          {/* DYNAMIC DASHBOARD SECTIONS */}
          {snapshot.equipmentType === EquipmentType.TRANSFORMER && (
            <>
              {renderSection("Primary Distribution Hub", ['primary_voltage_kV', 'secondary_voltage_kV', 'nominal_voltage_kV', 'tap_position'])}
              {renderSection("Asset Load & Fluid Health", ['load_percent', 'oil_level_pct', 'tank_pressure_psi'])}
              {renderSection("Insulation Gas Matrix (DGA)", ['gas_h2_ppm', 'moisture_ppm', 'oil_temp_C', 'winding_temp_C'])}
            </>
          )}

          {snapshot.equipmentType === EquipmentType.INDUCTION_MOTOR && (
            <>
              {renderSection("Supply & Performance", ['motor_type', 'supply_voltage_V', 'current_A', 'rated_current_A'])}
              {renderSection("Electromechanical Load", ['power_factor', 'speed_rpm', 'torque_nm'])}
              {renderSection("Vibration & Thermal Analytics", ['vibration_rms', 'temp_C', 'bearing_temp_de_C', 'bearing_temp_nde_C'])}
            </>
          )}

          {(snapshot.equipmentType === EquipmentType.PCC || snapshot.equipmentType === EquipmentType.MCC) && (
            <>
              {renderSection("Busbar Voltage Phase Profile", ['voltage_L1_V', 'voltage_L2_V', 'voltage_L3_V', 'nominal_voltage_V'])}
              {renderSection("Outgoing Load Phase Profile", ['current_L1_A', 'current_L2_A', 'current_L3_A', 'power_factor'])}
              {renderSection("Power Quality & Thermal Monitoring", ['frequency_hz', 'thd_v_pct', 'busbar_temp_C'])}
            </>
          )}

          <div className="absolute bottom-2 right-2 opacity-10 pointer-events-none uppercase text-[60px] font-black text-industrial-accent italic select-none">
            {snapshot.equipmentType}
          </div>
        </div>

        {/* AI INTELLIGENCE CONSOLE (FULL HEIGHT EXPANDED) */}
        <div className="flex-[2] flex flex-col min-h-0 lg:max-w-[500px]">
          <div className="bg-industrial-800 flex-1 rounded-lg border border-industrial-700 flex flex-col overflow-hidden shadow-2xl relative">
            
            {/* Console Header */}
            <div className="p-4 border-b border-industrial-700 bg-industrial-900 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <div className={`w-2.5 h-2.5 rounded-full ${isAiLoading ? 'bg-purple-500 animate-pulse' : 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]'}`}></div>
                <div>
                  <h3 className="text-[11px] font-black text-white uppercase tracking-[0.2em]">Asset Intelligent Consultant</h3>
                  <p className="text-[8px] text-industrial-500 font-mono">PROTOCOL: GEMINI-3-PRO-HIGH-FIDELITY</p>
                </div>
              </div>
              <button 
                onClick={handleAnalyze}
                disabled={isAiLoading}
                className="text-[10px] bg-industrial-700 border border-industrial-600 hover:border-purple-500 px-4 py-1.5 rounded-md text-gray-300 font-black transition-all disabled:opacity-50 uppercase tracking-tighter"
              >
                {isAiLoading ? 'Scanning...' : 'Run Diagnostics'}
              </button>
            </div>
            
            {/* Messages Area - EXPANDED VIEWPORT */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar bg-[#111418]">
              {chatMessages.length === 0 && !isAiLoading && (
                <div className="flex flex-col items-center justify-center h-full text-center opacity-20">
                  <div className="w-16 h-16 mb-4 border-2 border-industrial-500 rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8 text-industrial-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.989-2.386l-.548-.547z" /></svg>
                  </div>
                  <p className="text-[10px] uppercase font-bold text-industrial-500 font-mono tracking-widest">Cognitive Core Standby</p>
                  <p className="text-[9px] text-gray-700 mt-2 italic">Awaiting telemetry ingest for fault correlation</p>
                </div>
              )}
              
              {chatMessages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[92%] p-4 rounded-xl text-[11px] font-mono leading-relaxed shadow-xl border ${
                    msg.role === 'user' 
                    ? 'bg-industrial-700 border-industrial-600 text-white rounded-br-none' 
                    : 'bg-industrial-900 border-industrial-700 text-gray-300 rounded-bl-none'
                  }`}>
                    {/* Role Icon */}
                    <div className="flex items-center gap-2 mb-2 pb-2 border-b border-white/5 opacity-50">
                        <span className="text-[9px] font-black uppercase tracking-widest">
                            {msg.role === 'user' ? 'Engineering Lead' : 'Diagnostic AI'}
                        </span>
                    </div>
                    <ReactMarkdown className="prose prose-invert prose-xs max-w-none">
                        {msg.content}
                    </ReactMarkdown>
                  </div>
                </div>
              ))}
              
              {isAiLoading && (
                <div className="flex justify-start">
                   <div className="bg-industrial-900 border border-industrial-700 p-4 rounded-xl rounded-bl-none max-w-[92%] w-full">
                      <div className="flex gap-1">
                        <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce"></div>
                        <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                        <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                      </div>
                      <p className="text-[9px] text-industrial-500 font-mono mt-2 uppercase animate-pulse">Correlating Engineering parameters...</p>
                   </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-industrial-900 border-t border-industrial-700 shrink-0">
              <form onSubmit={async (e) => {
                e.preventDefault();
                if (!chatInput.trim() || isAiLoading) return;
                const userText = chatInput;
                setChatInput("");
                setChatMessages(prev => [...prev, {id: Date.now().toString(), role:'user', content: userText, timestamp: Date.now()}]);
                setIsAiLoading(true);
                const resp = await sendChatResponse(formData, chatMessages, userText, snapshot.equipmentType);
                setChatMessages(prev => [...prev, {id: Date.now().toString(), role:'model', content: resp, timestamp: Date.now()}]);
                setIsAiLoading(false);
              }}>
                <div className="relative">
                  <input 
                    type="text" 
                    value={chatInput}
                    disabled={isAiLoading}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="ENTER QUERY (e.g. 'Propose testing plan')"
                    className="w-full bg-industrial-800 border border-industrial-600 rounded-lg p-3.5 text-[10px] text-white font-mono outline-none focus:border-industrial-accent focus:ring-1 focus:ring-industrial-accent transition-all pr-12 disabled:opacity-50"
                  />
                  <button 
                    type="submit" 
                    disabled={isAiLoading}
                    className="absolute right-3 top-2.5 p-1.5 text-industrial-500 hover:text-industrial-accent transition-colors disabled:opacity-0"
                  >
                    <svg className="w-5 h-5 transform rotate-90" fill="currentColor" viewBox="0 0 20 20"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
