import React, { useState } from 'react';
import { Wallet, Bell, ShieldCheck, CreditCard, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { SmartAlert } from '../types';

interface HeaderProps {
  alerts: SmartAlert[];
  onClearAlerts: () => void;
}

export default function Header({ alerts, onClearAlerts }: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const unreadCount = alerts.length;

  return (
    <header className="sticky top-0 z-40 bg-slate-900 border-b border-slate-800 text-white shadow-xl" id="app-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo Section */}
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-500 text-slate-950 p-2 rounded-xl shadow-md shadow-emerald-500/20">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <span className="font-sans font-bold text-lg tracking-tight bg-gradient-to-r from-emerald-400 to-teal-200 bg-clip-text text-transparent">
                Easiy Finance
              </span>
              <p className="text-[10px] text-slate-400 font-mono tracking-wider -mt-1">PROFESSIONAL PLATFORM</p>
            </div>
          </div>

          {/* Current Date & Alerts Center */}
          <div className="flex items-center space-x-6">
            <div className="hidden sm:block text-right">
              <span className="text-xs text-slate-400 font-mono">Status Fiscal</span>
              <div className="flex items-center space-x-1 justify-end text-emerald-400 text-xs font-medium">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Ambiente Seguro</span>
              </div>
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                id="notification-bell-btn"
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-slate-300 hover:text-emerald-400 hover:bg-slate-800 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500 relative"
                title="Avisos Inteligentes"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                  </span>
                )}
              </button>

              {/* Notification Dropdown Drawer */}
              {showNotifications && (
                <div 
                  id="notifications-dropdown-panel"
                  className="absolute right-0 mt-3 w-80 bg-slate-930 border border-slate-800 rounded-xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                >
                  <div className="p-3 bg-slate-900 border-b border-slate-800 flex justify-between items-center">
                    <h3 className="font-semibold text-sm text-slate-100 flex items-center space-x-1.5">
                      <Bell className="w-4 h-4 text-emerald-400" />
                      <span>Notificações Inteligentes</span>
                    </h3>
                    {unreadCount > 0 && (
                      <button 
                        onClick={onClearAlerts}
                        className="text-xs text-slate-400 hover:text-emerald-400 transition-colors"
                      >
                        Limpar tudo
                      </button>
                    )}
                  </div>

                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-800">
                    {alerts.length === 0 ? (
                      <div className="p-4 text-center">
                        <CheckCircle className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                        <p className="text-xs text-slate-400">Vida fiscal 100% regularizada!</p>
                        <p className="text-[10px] text-slate-500 mt-1">Nenhum limite violado ou alertas de caixa.</p>
                      </div>
                    ) : (
                      alerts.map((alert) => (
                        <div key={alert.id} className="p-3 hover:bg-slate-900/50 transition-colors">
                          <div className="flex items-start space-x-2.5">
                            <span className="mt-0.5">
                              {alert.type === 'warning' ? (
                                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                              ) : alert.type === 'success' ? (
                                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                              ) : (
                                <Info className="w-4 h-4 text-cyan-400 shrink-0" />
                              )}
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-slate-200 leading-normal">{alert.message}</p>
                              <span className="text-[9px] text-slate-500 block mt-1 font-mono">{alert.timestamp}</span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </header>
  );
}
