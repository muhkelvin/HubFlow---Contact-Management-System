'use client';

import React, { useState, useEffect } from 'react';
import { X, Building, Globe, MapPin, FileText } from 'lucide-react';
import { db, Company } from '@/lib/db';
import { useToast } from './Toast';

interface CompanyFormSlideOverProps {
  isOpen: boolean;
  onClose: () => void;
  companyId?: string | null; // If provided, edit mode
  onSuccess: (company: Company) => void;
}

export const CompanyFormSlideOver: React.FC<CompanyFormSlideOverProps> = ({
  isOpen,
  onClose,
  companyId = null,
  onSuccess
}) => {
  const { toast } = useToast();
  const [isSubmitLoading, setIsSubmitLoading] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [website, setWebsite] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  // Load company details if editing
  useEffect(() => {
    const loadCompanyDetails = async () => {
      if (!companyId || !isOpen) return;
      try {
        const company = await db.getCompany(companyId);
        if (company) {
          setName(company.name);
          setIndustry(company.industry || '');
          setWebsite(company.website || '');
          setAddress(company.address || '');
          setNotes(company.notes || '');
        }
      } catch (err) {
        console.error('Failed to load company info', err);
        toast('error', 'Failed to load company data');
        onClose();
      }
    };
    loadCompanyDetails();
  }, [companyId, isOpen, onClose, toast]);

  // Reset states on opening new
  useEffect(() => {
    if (!isOpen) return;
    if (!companyId) {
      setName('');
      setIndustry('');
      setWebsite('');
      setAddress('');
      setNotes('');
    }
  }, [isOpen, companyId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast('error', 'Company name is required');
      return;
    }

    setIsSubmitLoading(true);
    try {
      const companyPayload = {
        name: name.trim(),
        industry: industry.trim(),
        website: website.trim(),
        address: address.trim(),
        notes: notes.trim()
      };

      let result: Company;
      if (companyId) {
        result = await db.updateCompany(companyId, companyPayload);
        toast('success', 'Company updated successfully', `${result.name} has been updated.`);
      } else {
        result = await db.createCompany(companyPayload);
        toast('success', 'Company created successfully', `${result.name} has been added.`);
      }
      onSuccess(result);
      onClose();
    } catch (err) {
      console.error(err);
      toast('error', 'An error occurred while saving company');
    } finally {
      setIsSubmitLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/10 backdrop-blur-[1px] transition-opacity" 
        onClick={onClose}
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl border-l border-slate-200 animate-slide-in flex flex-col">
          {/* Header */}
          <div className="px-6 py-5 border-b border-slate-150 flex items-center justify-between bg-slate-50/50">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 font-display">
                {companyId ? 'Edit Company' : 'Add New Company'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {companyId ? 'Modify profile and contact routing' : 'Create a new corporate account record'}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
            {/* Company Name */}
            <div>
              <label htmlFor="companyName" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Company Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Building className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  id="companyName"
                  type="text"
                  required
                  placeholder="e.g. Acme Corporation"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm transition-all focus:outline-hidden focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 placeholder:text-slate-400 font-medium text-slate-800"
                />
              </div>
            </div>

            {/* Industry */}
            <div>
              <label htmlFor="industry" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Industry Sector
              </label>
              <div className="relative">
                <Building className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  id="industry"
                  type="text"
                  placeholder="e.g. Fintech, Healthcare, SaaS"
                  value={industry}
                  onChange={e => setIndustry(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm transition-all focus:outline-hidden focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 placeholder:text-slate-400 font-medium text-slate-800"
                />
              </div>
            </div>

            {/* Website URL */}
            <div>
              <label htmlFor="website" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Website URL
              </label>
              <div className="relative">
                <Globe className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  id="website"
                  type="url"
                  placeholder="https://example.com"
                  value={website}
                  onChange={e => setWebsite(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm transition-all focus:outline-hidden focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 placeholder:text-slate-400 font-medium text-slate-800"
                />
              </div>
            </div>

            {/* Office Address */}
            <div>
              <label htmlFor="address" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Office Address
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  id="address"
                  type="text"
                  placeholder="Street address, City, HQ Location"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm transition-all focus:outline-hidden focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 placeholder:text-slate-400 font-medium text-slate-800"
                />
              </div>
            </div>

            {/* Description Notes */}
            <div>
              <label htmlFor="notes" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Company Profile & Notes
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <textarea
                  id="notes"
                  placeholder="Add notes, partnership details, or contract size..."
                  rows={5}
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm transition-all focus:outline-hidden focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 placeholder:text-slate-400 font-medium text-slate-800"
                />
              </div>
            </div>
          </form>

          {/* Footer Actions */}
          <div className="px-6 py-4 border-t border-slate-150 flex justify-end gap-3 bg-slate-50/50">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitLoading}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              onClick={handleSubmit}
              disabled={isSubmitLoading}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl shadow-md shadow-indigo-100 transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
            >
              {isSubmitLoading ? 'Saving...' : 'Save Company'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
