'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  Building2,
  Tag as TagIcon,
  UserPlus,
  Clock,
  ArrowRight,
  Building,
  ExternalLink
} from 'lucide-react';
import { db, Contact, DashboardStats } from '@/lib/db';
import { ContactFormSlideOver } from '@/components/ContactFormSlideOver';

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentContacts, setRecentContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSlideOverOpen, setIsSlideOverOpen] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const [allStats, contacts] = await Promise.all([
        db.getDashboardStats(),
        db.getContacts()
      ]);
      setStats(allStats);

      // Sort contacts by created_at descending and take first 5
      const sorted = [...contacts].sort((a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setRecentContacts(sorted.slice(0, 5));
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const getTagColorClass = (color: string) => {
    const colors: Record<string, string> = {
      indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200/60',
      sky: 'bg-sky-50 text-sky-700 border-sky-200/60',
      emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200/60',
      purple: 'bg-purple-50 text-purple-700 border-purple-200/60',
      amber: 'bg-amber-50 text-amber-700 border-amber-200/60',
      rose: 'bg-rose-50 text-rose-700 border-rose-200/60',
    };
    return colors[color] || 'bg-slate-50 text-slate-700 border-slate-200/60';
  };

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in space-y-8">

      {/* Header section with light premium gradient background */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs p-6 sm:p-8">
        <div className="absolute right-0 top-0 w-1/3 h-full bg-gradient-to-l from-indigo-50/40 via-sky-50/10 to-transparent pointer-events-none" />
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
              Welcome back to HubFlow
            </h1>
            <p className="text-slate-500 text-sm mt-1 max-w-xl">
              Track contacts, manage associated tags, and reference companies in a centralized SaaS dashboard interface.
            </p>
          </div>
          <button
            onClick={() => setIsSlideOverOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-indigo-100 hover:shadow-lg cursor-pointer select-none shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            Add Contact
          </button>
        </div>
      </div>

      {/* Summary Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {loading ? (
          // Skeletons
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs animate-pulse space-y-3">
              <div className="flex justify-between items-center">
                <div className="w-24 h-4 bg-slate-100 rounded-lg" />
                <div className="w-8 h-8 bg-slate-100 rounded-full" />
              </div>
              <div className="w-16 h-7 bg-slate-100 rounded-lg" />
            </div>
          ))
        ) : (
          <>
            {/* Total Contacts */}
            <div className="bg-white border border-slate-200/80 hover:border-slate-300 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all group">
              <div className="flex justify-between items-start">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Total Contacts
                </span>
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform duration-200">
                  <Users className="w-4.5 h-4.5" />
                </div>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 font-display">
                {stats?.totalContacts || 0}
              </p>
            </div>

            {/* Total Companies */}
            <div className="bg-white border border-slate-200/80 hover:border-slate-300 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all group">
              <div className="flex justify-between items-start">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Companies
                </span>
                <div className="w-8 h-8 rounded-lg bg-sky-50 flex items-center justify-center text-sky-600 group-hover:scale-110 transition-transform duration-200">
                  <Building2 className="w-4.5 h-4.5" />
                </div>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 font-display">
                {stats?.totalCompanies || 0}
              </p>
            </div>

            {/* Tagged Contacts */}
            <div className="bg-white border border-slate-200/80 hover:border-slate-300 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all group">
              <div className="flex justify-between items-start">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Tagged Contacts
                </span>
                <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform duration-200">
                  <TagIcon className="w-4.5 h-4.5" />
                </div>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 font-display">
                {stats?.taggedContacts || 0}
              </p>
            </div>

            {/* Recently Added (7 days) */}
            <div className="bg-white border border-slate-200/80 hover:border-slate-300 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all group">
              <div className="flex justify-between items-start">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  New (Last 7 Days)
                </span>
                <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 group-hover:scale-110 transition-transform duration-200">
                  <Clock className="w-4.5 h-4.5" />
                </div>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 font-display">
                {stats?.recentlyAdded || 0}
              </p>
            </div>
          </>
        )}
      </div>

      {/* Main Content Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

        {/* Left Side: Recent Contacts */}
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden lg:col-span-2">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Recently Added Contacts
            </h2>
            <Link
              href="/contacts"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 group"
            >
              All contacts
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {loading ? (
              // Skeletons
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="p-4 flex gap-3 items-center">
                  <div className="w-10 h-10 bg-slate-100 rounded-full animate-pulse" />
                  <div className="flex-1 space-y-2">
                    <div className="w-32 h-4 bg-slate-100 rounded-lg animate-pulse" />
                    <div className="w-20 h-3 bg-slate-100 rounded-lg animate-pulse" />
                  </div>
                  <div className="w-12 h-5 bg-slate-100 rounded-full animate-pulse" />
                </div>
              ))
            ) : recentContacts.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">
                No contacts created yet.
              </div>
            ) : (
              recentContacts.map((contact) => (
                <Link
                  key={contact.id}
                  href={`/contacts/${contact.id}`}
                  className="p-4 flex items-center justify-between hover:bg-slate-50/50 transition-smooth group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* Initials Avatar */}
                    <div className={`w-10 h-10 rounded-xl ${contact.avatar_color} text-white flex items-center justify-center font-bold text-sm tracking-wide shrink-0`}>
                      {contact.full_name.split(' ').map((n, i) => i < 2 ? n[0] : '').join('').toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors truncate">
                        {contact.full_name}
                      </h4>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400 mt-0.5">
                        {contact.job_title && <span>{contact.job_title}</span>}
                        {contact.job_title && contact.company && <span>at</span>}
                        {contact.company && (
                          <span className="font-medium text-slate-500 flex items-center gap-0.5">
                            <Building className="w-3 h-3 inline-block" />
                            {contact.company.name}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="flex items-center gap-3 shrink-0 ml-4">
                    {/* Tags */}
                    <div className="hidden sm:flex items-center gap-1">
                      {contact.tags?.slice(0, 2).map((t) => (
                        <span
                          key={t.id}
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getTagColorClass(t.color)
                            }`}
                        >
                          {t.name}
                        </span>
                      ))}
                      {(contact.tags?.length || 0) > 2 && (
                        <span className="text-[9px] font-medium text-slate-400 px-1.5 py-0.5 bg-slate-100 rounded-full border border-slate-200/30">
                          +{contact.tags!.length - 2}
                        </span>
                      )}
                    </div>

                    {/* Status badge */}
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${contact.status === 'active'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-slate-50 text-slate-500 border-slate-200/60'
                      }`}>
                      {contact.status}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Right Side: SaaS Stack Information Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Project Context
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              This portfolio dashboard manages relational records for contacts, organizations, and categorizations using database constraints.
            </p>
          </div>

          <div className="space-y-3.5 pt-2 border-t border-slate-100">
            <div className="flex gap-3">
              <div className="w-7.5 h-7.5 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                <span className="text-[10px] font-bold text-indigo-600">NJS</span>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800">Next.js App Router</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Optimized client-side rendering with pre-fetching router.</p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="w-7.5 h-7.5 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                <span className="text-[10px] font-bold text-emerald-600">DB</span>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800">Supabase & PostgreSQL</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Relational schema structure with junction tables for tags.</p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="w-7.5 h-7.5 rounded-lg bg-sky-50 border border-sky-100 flex items-center justify-center shrink-0">
                <span className="text-[10px] font-bold text-sky-600">CSS</span>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800">Tailwind CSS v4</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Custom light design system, Outfit headings, and transitions.</p>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Slide Over Form Portal */}
      <ContactFormSlideOver
        isOpen={isSlideOverOpen}
        onClose={() => setIsSlideOverOpen(false)}
        onSuccess={fetchDashboardData}
      />
    </div>
  );
}
