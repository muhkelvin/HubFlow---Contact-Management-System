'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Users, Building2, Tag, LayoutDashboard, Database, RefreshCw, Layers } from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useToast } from './Toast';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { toast } = useToast();
  const [supabaseConnected, setSupabaseConnected] = useState(false);
  const [showStatusMenu, setShowStatusMenu] = useState(false);

  useEffect(() => {
    setSupabaseConnected(isSupabaseConfigured());
  }, []);

  const handleResetData = () => {
    if (supabaseConnected) {
      toast('error', 'Cannot reset Supabase data', 'Direct database resets are disabled in this portfolio demo client.');
      return;
    }
    
    if (typeof window !== 'undefined') {
      localStorage.removeItem('cms_companies');
      localStorage.removeItem('cms_tags');
      localStorage.removeItem('cms_contacts');
      localStorage.removeItem('cms_contact_tags');
      toast('success', 'Demo Data Reset', 'The LocalStorage seed dataset has been successfully restored.');
      // Refresh current page to re-render
      setTimeout(() => {
        window.location.reload();
      }, 500);
    }
  };

  const navItems = [
    { label: 'Dashboard', href: '/', icon: LayoutDashboard },
    { label: 'Contacts', href: '/contacts', icon: Users },
    { label: 'Companies', href: '/companies', icon: Building2 },
    { label: 'Tags', href: '/tags', icon: Tag },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white/85 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-md shadow-indigo-100 group-hover:scale-105 transition-transform duration-200">
                <Layers className="w-5 h-5 text-white" />
              </div>
              <span className="font-semibold text-lg text-slate-900 tracking-tight font-display">
                HubFlow
              </span>
            </Link>
            <span className="hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200/50">
              v1.0
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
              
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-slate-50 text-indigo-600 shadow-sm shadow-slate-100/50 border border-slate-200/30'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50/50 border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-500'}`} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Settings & Info */}
          <div className="flex items-center gap-3 relative">
            <button
              onClick={() => setShowStatusMenu(!showStatusMenu)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border shadow-sm transition-smooth cursor-pointer ${
                supabaseConnected
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-indigo-50/50 text-indigo-700 border-indigo-200/60 hover:bg-indigo-100/50'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {supabaseConnected ? 'Live Supabase DB' : 'Local Storage Demo'}
              </span>
              <span className="sm:hidden">
                {supabaseConnected ? 'Supabase' : 'Local'}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse shrink-0" />
            </button>

            {showStatusMenu && (
              <>
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setShowStatusMenu(false)}
                />
                <div className="absolute right-0 top-full mt-2 w-72 bg-white border border-slate-200/80 rounded-2xl shadow-xl p-4 z-20 animate-fade-in">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Connection Info
                  </h4>
                  <p className="text-sm text-slate-600 mb-4 leading-relaxed">
                    {supabaseConnected
                      ? 'Connected to your PostgreSQL database instance on Supabase. Changes are saved live to the cloud.'
                      : 'Running in offline preview mode. All operations utilize LocalStorage. Connect by adding Supabase credentials to .env.local.'}
                  </p>
                  
                  {!supabaseConnected && (
                    <button
                      onClick={() => {
                        setShowStatusMenu(false);
                        handleResetData();
                      }}
                      className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3 text-slate-400" />
                      Restore Original Seed Data
                    </button>
                  )}
                  
                  {supabaseConnected && (
                    <div className="text-xs text-emerald-600 bg-emerald-50/50 border border-emerald-100 rounded-lg p-2.5 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                      Active cloud synchronization
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation Bar */}
      <div className="md:hidden flex border-t border-slate-200/80 bg-white items-center justify-around h-14">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 w-full h-full text-[10px] font-medium transition-smooth ${
                isActive
                  ? 'text-indigo-600'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
};
