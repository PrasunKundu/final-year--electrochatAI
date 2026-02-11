import React from 'react';
import { SnapshotStatus } from '../types';

interface Props {
  status: SnapshotStatus;
}

export const StatusBadge: React.FC<Props> = ({ status }) => {
  let colorClass = 'bg-gray-700 text-gray-300';
  
  switch (status) {
    case SnapshotStatus.NORMAL:
      colorClass = 'bg-green-900/30 text-green-400 border border-green-800';
      break;
    case SnapshotStatus.WARNING:
      colorClass = 'bg-yellow-900/30 text-yellow-400 border border-yellow-800';
      break;
    case SnapshotStatus.FAULT:
      colorClass = 'bg-red-900/30 text-red-400 border border-red-800';
      break;
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass}`}>
      {status.toUpperCase()}
    </span>
  );
};