import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();

  const navClass = (path: string) => 
    `px-4 py-2 rounded-md text-sm font-medium transition-colors ${
      location.pathname === path 
      ? 'bg-industrial-600 text-white' 
      : 'text-gray-400 hover:text-white hover:bg-industrial-700'
    }`;

  return (
    <div className="min-h-screen bg-industrial-900 text-gray-200 font-sans selection:bg-industrial-accent selection:text-black">
      <nav className="border-b border-industrial-700 bg-industrial-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="flex-shrink-0">
                <span className="text-xl font-bold tracking-tight text-white">
                  <span className="text-industrial-accent">Electro</span>Chat
                </span>
              </Link>
              <div className="hidden md:block">
                <div className="ml-10 flex items-baseline space-x-4">
                  <Link to="/" className={navClass('/')}>Dashboard</Link>
                  <Link to="/snapshots/new" className={navClass('/snapshots/new')}>New Snapshot</Link>
                </div>
              </div>
            </div>
            <div>
             <span className="text-xs text-industrial-500 font-mono">v1.0.0-simulation</span>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
};