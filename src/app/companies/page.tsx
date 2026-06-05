'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Building2, 
  Globe, 
  MapPin, 
  Users, 
  Plus, 
  Edit3, 
  Trash2, 
  ChevronRight,
  ExternalLink,
  Search,
  ArrowRight,
  X,
  FileText
} from 'lucide-react';
import { db, Company, Contact } from '@/lib/db';
import { CompanyFormSlideOver } from '@/components/CompanyFormSlideOver';
import { ConfirmModal } from '@/components/ConfirmModal';
import { useToast } from '@/components/Toast';

export default function CompaniesPage() {
  const { toast } = useToast();

  // Data states
  const [companies, setCompanies] = useState<Company[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);

  // Search
  const [searchQuery, setSearchQuery] = useState('');

  // Form slide-over states
  const [isSlideOverOpen, setIsSlideOverOpen] = useState(false);
  const [editingCompanyId, setEditingCompanyId] = useState<string | null>(null);

  // Delete states
  const [deletingCompany, setDeletingCompany] = useState<Company | null>(null);
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);

  // Selected company drawer (for showing linked contacts)
  const [viewingContactsCompany, setViewingContactsCompany] = useState<Company | null>(null);

  const loadData = async () => {
    try {
      const [allCompanies, allContacts] = await Promise.all([
        db.getCompanies(),
        db.getContacts()
      ]);
      setCompanies(allCompanies);
      setContacts(allContacts);
    } catch (err) {
      console.error(err);
      toast('error', 'Failed to load companies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeleteConfirm = async () => {
    if (!deletingCompany) return;
    setIsDeleteLoading(true);
    try {
      await db.deleteCompany(deletingCompany.id);
      toast('success', 'Company Deleted', `${deletingCompany.name} has been removed. Associated contacts are now marked as Individual.`);
      setDeletingCompany(null);
      loadData();
    } catch (err) {
      console.error(err);
      toast('error', 'Failed to delete company');
    } finally {
      setIsDeleteLoading(false);
    }
  };

  const handleEditClick = (company: Company, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent opening contacts drawer
    setEditingCompanyId(company.id);
    setIsSlideOverOpen(true);
  };

  const handleDeleteClick = (company: Company, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent opening contacts drawer
    setDeletingCompany(company);
  };

  // Filter companies
  const filteredCompanies = companies.filter(c => {
    const query = searchQuery.toLowerCase().trim();
    return query === '' || 
      c.name.toLowerCase().includes(query) ||
      (c.industry && c.industry.toLowerCase().includes(query)) ||
      (c.website && c.website.toLowerCase().includes(query));
  });

  // Get count of contacts under a company
  const getLinkedContactsCount = (companyId: string) => {
    return contacts.filter(c => c.company_id === companyId).length;
  };

  // Get list of contacts under a company
  const getLinkedContacts = (companyId: string) => {
    return contacts.filter(c => c.company_id === companyId);
  };

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in space-y-6">
      
      {/* Title Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight font-display">Companies</h1>
          <p className="text-slate-500 text-xs mt-0.5">Manage business accounts and organizational groupings</p>
        </div>
        <button
          onClick={() => {
            setEditingCompanyId(null);
            setIsSlideOverOpen(true);
          }}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-semibold rounded-xl transition-all shadow-sm hover:shadow-md cursor-pointer select-none"
        >
          <Plus className="w-4 h-4" />
          Add Company
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search companies by name, industry, website..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm transition-all focus:outline-hidden focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 placeholder:text-slate-400 font-medium text-slate-700 bg-white"
        />
      </div>

      {/* Main Companies Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4 animate-pulse h-48" />
          ))}
        </div>
      ) : filteredCompanies.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center shadow-xs flex flex-col items-center justify-center">
          <Building2 className="w-10 h-10 text-slate-350 mb-3" />
          <h3 className="text-base font-bold text-slate-900 font-display">No companies found</h3>
          <p className="text-xs text-slate-500 max-w-xs mt-1">
            Try adjusting your search criteria or create a corporate profile.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCompanies.map(company => {
            const count = getLinkedContactsCount(company.id);
            return (
              <div
                key={company.id}
                onClick={() => setViewingContactsCompany(company)}
                className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-slate-350 transition-smooth flex flex-col justify-between cursor-pointer group relative"
              >
                {/* Actions Float */}
                <div className="absolute right-4 top-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 bg-white/80 backdrop-blur-xs p-1 rounded-lg border border-slate-100">
                  <button
                    onClick={(e) => handleEditClick(company, e)}
                    className="p-1 rounded-lg text-slate-450 hover:text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                    title="Edit company"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => handleDeleteClick(company, e)}
                    className="p-1 rounded-lg text-slate-450 hover:text-rose-650 hover:bg-rose-50 transition-colors cursor-pointer"
                    title="Delete company"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  {/* Company Logo Icon Badge */}
                  <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/50 flex items-center justify-center text-slate-500 shrink-0">
                    <Building2 className="w-5 h-5 text-slate-500" />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900 group-hover:text-indigo-650 transition-colors font-display text-base leading-6">
                      {company.name}
                    </h3>
                    <span className="text-xs text-indigo-700 font-semibold px-2 py-0.5 bg-indigo-50 border border-indigo-100/30 rounded-full inline-block mt-1">
                      {company.industry || 'General Business'}
                    </span>
                  </div>

                  {/* Info lines */}
                  <div className="space-y-1.5 pt-2 text-xs text-slate-550">
                    {company.website && (
                      <div className="flex items-center gap-1.5 truncate">
                        <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <a 
                          href={company.website}
                          target="_blank" 
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()} // Prevent drawer click
                          className="hover:underline hover:text-indigo-650 truncate inline-flex items-center gap-0.5"
                        >
                          {company.website.replace(/^https?:\/\//, '')}
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                    )}
                    {company.address && (
                      <div className="flex items-center gap-1.5 truncate">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{company.address}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer linked count badge */}
                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-450 group-hover:text-slate-700 transition-colors">
                  <div className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-slate-400" />
                    <span>{count} {count === 1 ? 'contact' : 'contacts'} linked</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-350 group-hover:translate-x-0.5 transition-transform" />
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Company Form Slide-over */}
      <CompanyFormSlideOver
        isOpen={isSlideOverOpen}
        onClose={() => {
          setIsSlideOverOpen(false);
          setEditingCompanyId(null);
        }}
        companyId={editingCompanyId}
        onSuccess={loadData}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deletingCompany !== null}
        onClose={() => setDeletingCompany(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Company Account?"
        message={`Are you sure you want to delete ${deletingCompany?.name}? Any contacts associated with this company will remain intact but will be marked as Individual.`}
        isLoading={isDeleteLoading}
      />

      {/* Drawer: Viewing Linked Contacts under Company */}
      {viewingContactsCompany && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-slate-900/15 backdrop-blur-[1.5px]" 
            onClick={() => setViewingContactsCompany(null)}
          />

          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white shadow-2xl border-l border-slate-200 animate-slide-in flex flex-col">
              
              {/* Header */}
              <div className="px-6 py-5 border-b border-slate-150 bg-slate-50/50 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 font-display">
                    {viewingContactsCompany.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {viewingContactsCompany.industry || 'No Industry Specifics'} • {getLinkedContactsCount(viewingContactsCompany.id)} Contacts
                  </p>
                </div>
                <button
                  onClick={() => setViewingContactsCompany(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Company Profile Brief */}
              {viewingContactsCompany.notes && (
                <div className="p-6 bg-slate-50/30 border-b border-slate-100 text-xs">
                  <span className="block font-semibold text-slate-400 uppercase tracking-wider mb-1">Company Notes</span>
                  <p className="text-slate-600 leading-relaxed italic">{viewingContactsCompany.notes}</p>
                </div>
              )}

              {/* Contacts List */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Linked Team Members
                </span>
                
                {getLinkedContacts(viewingContactsCompany.id).length === 0 ? (
                  <div className="py-8 text-center text-slate-400 text-xs italic">
                    No contacts are currently associated with this company.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {getLinkedContacts(viewingContactsCompany.id).map(contact => (
                      <Link
                        key={contact.id}
                        href={`/contacts/${contact.id}`}
                        onClick={() => setViewingContactsCompany(null)} // Close drawer
                        className="flex items-center justify-between p-3 border border-slate-200/60 hover:border-slate-300 rounded-xl hover:bg-slate-50/40 transition-smooth group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-8 h-8 rounded-lg ${contact.avatar_color} text-white flex items-center justify-center font-bold text-xs shrink-0`}>
                            {contact.full_name.split(' ').map((n, i) => i < 2 ? n[0] : '').join('').toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <span className="block text-xs font-bold text-slate-800 truncate group-hover:text-indigo-650 transition-colors">
                              {contact.full_name}
                            </span>
                            <span className="block text-[10px] text-slate-450 truncate mt-0.5">
                              {contact.job_title || 'No Job Title'}
                            </span>
                          </div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-350 group-hover:text-slate-550 group-hover:translate-x-0.5 transition-all" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions Footer */}
              <div className="p-4 border-t border-slate-150 bg-slate-50/50 flex justify-end">
                <button
                  onClick={() => setViewingContactsCompany(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all cursor-pointer"
                >
                  Close Drawer
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
