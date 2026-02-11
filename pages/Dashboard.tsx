
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSnapshots } from '../services/storageService';
import { Snapshot } from '../types';
import { StatusBadge } from '../components/StatusBadge';

export const Dashboard: React.FC = () => {
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);

  useEffect(() => {
    setSnapshots(getSnapshots());
  }, []);

  return (
    <div className="px-4 py-8 max-w-[1600px] mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tighter uppercase italic">
            Asset <span className="text-industrial-accent">Fleet Management</span>
          </h1>
          <p className="text-gray-500 font-mono text-xs mt-1">REAL-TIME TELEMETRY AGGREGATION SYSTEM</p>
        </div>
        <Link to="/snapshots/new" className="bg-industrial-accent hover:bg-cyan-400 text-black font-black py-3 px-6 rounded-md shadow-[0_0_15px_rgba(0,212,255,0.3)] transition-all uppercase text-sm tracking-wider">
          + Deploy New Monitor
        </Link>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 mb-8">
        <div className="bg-industrial-800 p-4 rounded-lg border border-industrial-700">
           <p className="text-[10px] text-gray-500 font-bold uppercase mb-1">Total Assets</p>
           <p className="text-2xl font-black text-white">{snapshots.length}</p>
        </div>
        <div className="bg-industrial-800 p-4 rounded-lg border border-industrial-700">
           <p className="text-[10px] text-gray-500 font-bold uppercase mb-1">Alarms Active</p>
           <p className="text-2xl font-black text-red-500">{snapshots.filter(s => s.derivedStatus === 'Fault').length}</p>
        </div>
        <div className="bg-industrial-800 p-4 rounded-lg border border-industrial-700">
           <p className="text-[10px] text-gray-500 font-bold uppercase mb-1">Warning State</p>
           <p className="text-2xl font-black text-yellow-500">{snapshots.filter(s => s.derivedStatus === 'Warning').length}</p>
        </div>
        <div className="bg-industrial-800 p-4 rounded-lg border border-industrial-700">
           <p className="text-[10px] text-gray-500 font-bold uppercase mb-1">Connectivity</p>
           <p className="text-2xl font-black text-green-500">100%</p>
        </div>
      </div>

      <div className="bg-industrial-800 rounded-xl border border-industrial-700 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-industrial-900 text-[10px] font-black uppercase text-gray-500 tracking-[0.2em] border-b border-industrial-700">
                <th className="px-6 py-4">Asset Identification</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Operational Status</th>
                <th className="px-6 py-4">Issue Count</th>
                <th className="px-6 py-4">Last Sync</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-industrial-700/50">
              {snapshots.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center text-gray-600 font-mono text-xs italic uppercase">
                    Zero telemetry packets in local buffer
                  </td>
                </tr>
              )}
              {snapshots.map((s) => (
                <tr key={s.id} className="hover:bg-industrial-700/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-white group-hover:text-industrial-accent transition-colors">#{s.id.substring(0, 8).toUpperCase()}</span>
                      <span className="text-[10px] text-gray-500 font-mono uppercase">Node: {s.id.substring(8, 12)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-mono text-gray-400">{s.equipmentType}</span>
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={s.derivedStatus} />
                  </td>
                  <td className="px-6 py-4">
                    {s.ruleMatches.length > 0 ? (
                      <div className="flex items-center gap-2">
                         <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                         <span className="text-xs font-bold text-red-400 font-mono">{s.ruleMatches.length} Criticals</span>
                      </div>
                    ) : (
                      <span className="text-xs font-bold text-green-600 font-mono">NOMINAL</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-mono text-gray-500 uppercase">{new Date(s.timestamp).toLocaleTimeString()}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link 
                      to={`/snapshots/${s.id}`} 
                      className="inline-flex items-center text-[10px] font-black uppercase tracking-widest text-industrial-accent hover:text-white transition-colors"
                    >
                      Enter Control Room →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
