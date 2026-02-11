import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EquipmentType } from '../types';
import { EQUIPMENT_OPTIONS, DEFAULT_TRANSFORMER, DEFAULT_PANEL, DEFAULT_MOTOR } from '../constants';
import { createSnapshot } from '../services/storageService';

export const NewSnapshot: React.FC = () => {
  const navigate = useNavigate();
  const [type, setType] = useState<EquipmentType>(EquipmentType.TRANSFORMER);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let initialData;
    switch(type) {
        case EquipmentType.TRANSFORMER: initialData = DEFAULT_TRANSFORMER; break;
        case EquipmentType.INDUCTION_MOTOR: initialData = DEFAULT_MOTOR; break;
        default: initialData = DEFAULT_PANEL; break;
    }
    const id = createSnapshot(type, initialData);
    navigate(`/snapshots/${id}`);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-0">
      <h1 className="text-2xl font-bold text-white mb-6">Initialize New Snapshot</h1>
      <div className="bg-industrial-800 p-6 rounded-lg border border-industrial-700 shadow-lg">
        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">Equipment Type</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {EQUIPMENT_OPTIONS.map((opt) => (
                <div 
                  key={opt}
                  onClick={() => setType(opt)}
                  className={`cursor-pointer border rounded-md p-4 flex items-center justify-center text-center transition-all ${
                    type === opt 
                    ? 'border-industrial-accent bg-industrial-accent/10 text-white' 
                    : 'border-industrial-600 hover:border-industrial-500 text-gray-400'
                  }`}
                >
                  <span className="font-semibold">{opt}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-industrial-900/50 p-4 rounded border border-industrial-700 mb-6 text-sm text-gray-400">
            <p><strong>Note:</strong> You will be able to edit parameters and simulate faults on the next screen after initialization.</p>
          </div>

          <button 
            type="submit" 
            className="w-full bg-industrial-accent hover:bg-cyan-400 text-black font-bold py-3 px-4 rounded shadow-lg transition-colors"
          >
            Create & Configure
          </button>
        </form>
      </div>
    </div>
  );
};