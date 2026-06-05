'use client';

import React, { useState, useEffect } from 'react';
import { X, Building2, User, Mail, Phone, Briefcase, MapPin, FileText, Check } from 'lucide-react';
import { db, Contact, Company, Tag } from '@/lib/db';
import { useToast } from './Toast';

interface ContactFormSlideOverProps {
  isOpen: boolean;
  onClose: () => void;
  contactId?: string | null; // If provided, edit mode
  onSuccess: (contact: Contact) => void;
}

export const ContactFormSlideOver: React.FC<ContactFormSlideOverProps> = ({
  isOpen,
  onClose,
  contactId = null,
  onSuccess
}) => {
  const { toast } = useToast();
  const [isSubmitLoading, setIsSubmitLoading] = useState(false);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);

  // Form states
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyId, setCompanyId] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  // Load companies and tags
  useEffect(() => {
    const loadFormData = async () => {
      try {
        const [comps, tg] = await Promise.all([db.getCompanies(), db.getTags()]);
        setCompanies(comps);
        setTags(tg);
      } catch (err) {
        console.error('Failed to load companies or tags', err);
      }
    };
    if (isOpen) {
      loadFormData();
    }
  }, [isOpen]);

  // Load contact details if editing
  useEffect(() => {
    const loadContactDetails = async () => {
      if (!contactId || !isOpen) return;
      try {
        const contact = await db.getContact(contactId);
        if (contact) {
          setFullName(contact.full_name);
          setEmail(contact.email || '');
          setPhone(contact.phone || '');
          setCompanyId(contact.company_id || '');
          setJobTitle(contact.job_title || '');
          setStatus(contact.status);
          setAddress(contact.address || '');
          setNotes(contact.notes || '');
          setSelectedTagIds(contact.tags?.map(t => t.id) || []);
        }
      } catch (err) {
        console.error('Failed to load contact info', err);
        toast('error', 'Failed to load contact data');
        onClose();
      }
    };
    loadContactDetails();
  }, [contactId, isOpen, onClose, toast]);

  // Reset states on opening new or closing
  useEffect(() => {
    if (!isOpen) return;
    if (!contactId) {
      setFullName('');
      setEmail('');
      setPhone('');
      setCompanyId('');
      setJobTitle('');
      setSelectedTagIds([]);
      setStatus('active');
      setAddress('');
      setNotes('');
    }
  }, [isOpen, contactId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      toast('error', 'Full name is required');
      return;
    }

    setIsSubmitLoading(true);
    try {
      const contactPayload = {
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        company_id: companyId ? companyId : null,
        job_title: jobTitle.trim(),
        status,
        address: address.trim(),
        notes: notes.trim()
      };

      let result: Contact;
      if (contactId) {
        result = await db.updateContact(contactId, contactPayload, selectedTagIds);
        toast('success', 'Contact updated successfully', `${result.full_name} has been updated.`);
      } else {
        result = await db.createContact(contactPayload, selectedTagIds);
        toast('success', 'Contact created successfully', `${result.full_name} has been added.`);
      }
      onSuccess(result);
      onClose();
    } catch (err) {
      console.error(err);
      toast('error', 'An error occurred while saving contact');
    } finally {
      setIsSubmitLoading(false);
    }
  };

  const handleTagToggle = (id: string) => {
    setSelectedTagIds(prev => 
      prev.includes(id) ? prev.filter(tId => tId !== id) : [...prev, id]
    );
  };

  if (!isOpen) return null;

  const getTagColorClasses = (color: string, isSelected: boolean) => {
    const colors: Record<string, string> = {
      indigo: isSelected ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100/70',
      sky: isSelected ? 'bg-sky-600 text-white' : 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100/70',
      emerald: isSelected ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/70',
      purple: isSelected ? 'bg-purple-600 text-white' : 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100/70',
      amber: isSelected ? 'bg-amber-600 text-white' : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100/70',
      rose: isSelected ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100/70',
    };
    return colors[color] || (isSelected ? 'bg-slate-600 text-white' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100');
  };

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
                {contactId ? 'Edit Contact' : 'Add New Contact'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {contactId ? 'Update details and tag information' : 'Create a new CRM contact record'}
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
            {/* Full Name */}
            <div>
              <label htmlFor="fullName" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  id="fullName"
                  type="text"
                  required
                  placeholder="e.g. Sarah Jenkins"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm transition-all focus:outline-hidden focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 placeholder:text-slate-400 font-medium text-slate-800"
                />
              </div>
            </div>

            {/* Email & Phone */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="email" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    id="email"
                    type="email"
                    placeholder="sarah@company.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm transition-all focus:outline-hidden focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 placeholder:text-slate-400 font-medium text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="phone" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    id="phone"
                    type="text"
                    placeholder="+1 (555) 012-3456"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm transition-all focus:outline-hidden focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 placeholder:text-slate-400 font-medium text-slate-800"
                  />
                </div>
              </div>
            </div>

            {/* Company & Job Title */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="company" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Company
                </label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
                  <select
                    id="company"
                    value={companyId}
                    onChange={e => setCompanyId(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm transition-all focus:outline-hidden focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 bg-white font-medium text-slate-800 appearance-none"
                  >
                    <option value="">None (Individual)</option>
                    {companies.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="jobTitle" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Job Title
                </label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    id="jobTitle"
                    type="text"
                    placeholder="e.g. Sales Director"
                    value={jobTitle}
                    onChange={e => setJobTitle(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm transition-all focus:outline-hidden focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 placeholder:text-slate-400 font-medium text-slate-800"
                  />
                </div>
              </div>
            </div>

            {/* Status (Active / Inactive Toggle) */}
            <div className="flex items-center justify-between py-2 border-y border-slate-100">
              <div>
                <span className="block text-sm font-semibold text-slate-800">Contact Status</span>
                <span className="block text-xs text-slate-400 mt-0.5">Determine if contact is currently active</span>
              </div>
              <button
                type="button"
                onClick={() => setStatus(prev => prev === 'active' ? 'inactive' : 'active')}
                className={`w-12 h-6.5 rounded-full p-1 cursor-pointer transition-smooth flex items-center ${
                  status === 'active' ? 'bg-indigo-600 justify-end' : 'bg-slate-200 justify-start'
                }`}
              >
                <span className="w-4.5 h-4.5 rounded-full bg-white shadow-sm" />
              </button>
            </div>

            {/* Tags Board */}
            <div>
              <span className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                Associate Tags
              </span>
              {tags.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No tags created yet. Create some in the tags section.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {tags.map(t => {
                    const isSelected = selectedTagIds.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleTagToggle(t.id)}
                        className={`text-xs font-medium px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 cursor-pointer transition-smooth ${
                          getTagColorClasses(t.color, isSelected)
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                        {t.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Address */}
            <div>
              <label htmlFor="address" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Physical Address
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  id="address"
                  type="text"
                  placeholder="Street, City, Country"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm transition-all focus:outline-hidden focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 placeholder:text-slate-400 font-medium text-slate-800"
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="notes" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Internal Notes
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <textarea
                  id="notes"
                  placeholder="Add details, follow-up timelines, or project information..."
                  rows={4}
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
              {isSubmitLoading ? 'Saving...' : 'Save Contact'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
