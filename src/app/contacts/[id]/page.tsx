'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  Building2, 
  Briefcase, 
  MapPin, 
  Calendar, 
  Clock, 
  Edit3, 
  Trash2, 
  FileText, 
  Tag as TagIcon,
  ChevronRight
} from 'lucide-react';
import { db, Contact } from '@/lib/db';
import { ContactFormSlideOver } from '@/components/ContactFormSlideOver';
import { ConfirmModal } from '@/components/ConfirmModal';
import { useToast } from '@/components/Toast';

interface ContactDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function ContactDetailPage({ params }: ContactDetailPageProps) {
  const router = useRouter();
  const { toast } = useToast();
  
  // Resolve params using React's use() hook
  const { id } = use(params);

  // States
  const [contact, setContact] = useState<Contact | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSlideOverOpen, setIsSlideOverOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);

  const fetchContact = async () => {
    try {
      const data = await db.getContact(id);
      if (data) {
        setContact(data);
      } else {
        toast('error', 'Contact not found');
        router.push('/contacts');
      }
    } catch (err) {
      console.error(err);
      toast('error', 'Failed to fetch contact details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContact();
  }, [id]);

  const handleDelete = async () => {
    setIsDeleteLoading(true);
    try {
      await db.deleteContact(id);
      toast('success', 'Contact Deleted', `${contact?.full_name} has been successfully deleted.`);
      router.push('/contacts');
    } catch (err) {
      console.error(err);
      toast('error', 'Failed to delete contact');
    } finally {
      setIsDeleteLoading(false);
      setIsDeleteModalOpen(false);
    }
  };

  const getTagColorClass = (color: string) => {
    const colors: Record<string, string> = {
      indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200/50',
      sky: 'bg-sky-50 text-sky-700 border-sky-200/50',
      emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200/50',
      purple: 'bg-purple-50 text-purple-700 border-purple-200/50',
      amber: 'bg-amber-50 text-amber-700 border-amber-200/50',
      rose: 'bg-rose-50 text-rose-700 border-rose-200/50',
    };
    return colors[color] || 'bg-slate-50 text-slate-700 border-slate-200/50';
  };

  if (loading) {
    return (
      <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse space-y-6">
        <div className="h-6 w-32 bg-slate-100 rounded-lg" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 h-80" />
          <div className="bg-white border border-slate-200 rounded-2xl p-6 lg:col-span-2 h-96" />
        </div>
      </div>
    );
  }

  if (!contact) return null;

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in space-y-6">
      
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
        <Link href="/contacts" className="hover:text-indigo-650 transition-colors">
          Contacts
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-slate-650">{contact.full_name}</span>
      </div>

      {/* Action Bar */}
      <div className="flex items-center justify-between">
        <Link
          href="/contacts"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Contacts
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsSlideOverOpen(true)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all shadow-xs cursor-pointer"
          >
            <Edit3 className="w-4 h-4 text-slate-400" />
            Edit Profile
          </button>
          <button
            onClick={() => setIsDeleteModalOpen(true)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-650 hover:text-rose-700 px-3.5 py-2 bg-rose-50/50 hover:bg-rose-50 border border-rose-100 rounded-xl transition-all cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Column: Avatar & Core Summary Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col items-center text-center space-y-5">
          {/* Large initials avatar */}
          <div className={`w-24 h-24 rounded-2xl ${contact.avatar_color} text-white flex items-center justify-center font-bold text-3xl tracking-wide shadow-md`}>
            {contact.full_name.split(' ').map((n, i) => i < 2 ? n[0] : '').join('').toUpperCase()}
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900 font-display leading-7">
              {contact.full_name}
            </h2>
            <p className="text-sm text-slate-400 font-medium mt-1">
              {contact.job_title || 'No Job Title'}
            </p>
          </div>

          {/* Status and Tag Badges */}
          <div className="flex flex-col items-center gap-3 w-full pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Status:</span>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${
                contact.status === 'active' 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                  : 'bg-slate-50 text-slate-500 border-slate-200/60'
              }`}>
                {contact.status}
              </span>
            </div>

            {contact.tags && contact.tags.length > 0 && (
              <div className="flex flex-wrap justify-center gap-1.5 pt-2">
                {contact.tags.map((t) => (
                  <span
                    key={t.id}
                    className={`text-[9px] font-bold px-2 py-0.75 rounded-full border ${getTagColorClass(t.color)}`}
                  >
                    {t.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Full Details Sheet */}
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs lg:col-span-2 overflow-hidden">
          
          {/* Card Section Header */}
          <div className="px-6 py-4.5 border-b border-slate-100 bg-slate-50/50">
            <h3 className="text-sm font-bold text-slate-800">
              Detailed Information
            </h3>
          </div>

          {/* Details Fields List */}
          <div className="p-6 space-y-6">
            
            {/* Primary Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Email */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/50 flex items-center justify-center text-slate-400 mt-0.5 shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Email Address</span>
                  {contact.email ? (
                    <a href={`mailto:${contact.email}`} className="text-sm font-medium text-slate-700 hover:text-indigo-650 hover:underline truncate block">
                      {contact.email}
                    </a>
                  ) : (
                    <span className="text-sm text-slate-400 italic">No email saved</span>
                  )}
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/50 flex items-center justify-center text-slate-400 mt-0.5 shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Phone Number</span>
                  {contact.phone ? (
                    <a href={`tel:${contact.phone}`} className="text-sm font-medium text-slate-700 hover:text-indigo-650 hover:underline block">
                      {contact.phone}
                    </a>
                  ) : (
                    <span className="text-sm text-slate-400 italic">No phone saved</span>
                  )}
                </div>
              </div>

              {/* Company */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/50 flex items-center justify-center text-slate-400 mt-0.5 shrink-0">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Company</span>
                  {contact.company ? (
                    <Link href="/companies" className="text-sm font-semibold text-slate-700 hover:text-indigo-605 hover:underline block">
                      {contact.company.name}
                    </Link>
                  ) : (
                    <span className="text-sm text-slate-400 italic">Individual (No company linked)</span>
                  )}
                </div>
              </div>

              {/* Job Title */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/50 flex items-center justify-center text-slate-400 mt-0.5 shrink-0">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Job Title / Role</span>
                  <span className="text-sm font-medium text-slate-700 block">
                    {contact.job_title || <span className="text-slate-400 italic">No role saved</span>}
                  </span>
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="flex items-start gap-3 pt-4 border-t border-slate-100">
              <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/50 flex items-center justify-center text-slate-400 mt-0.5 shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Location / Address</span>
                <span className="text-sm font-medium text-slate-700 block mt-0.5">
                  {contact.address || <span className="text-slate-400 italic">No physical address saved</span>}
                </span>
              </div>
            </div>

            {/* Notes Section */}
            <div className="flex items-start gap-3 pt-4 border-t border-slate-100">
              <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/50 flex items-center justify-center text-slate-400 mt-0.5 shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="flex-1 bg-slate-50/50 rounded-xl p-4 border border-slate-150">
                <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">CRM Internal Notes</span>
                {contact.notes ? (
                  <p className="text-sm text-slate-650 leading-relaxed whitespace-pre-wrap">{contact.notes}</p>
                ) : (
                  <p className="text-xs text-slate-400 italic">No notes created for this contact record yet.</p>
                )}
              </div>
            </div>

            {/* System Log / Timestamps */}
            <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-300" />
                <span>Created: {new Date(contact.created_at).toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-300" />
                <span>Last Updated: {new Date(contact.updated_at).toLocaleString()}</span>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Slide Over Form for Editing */}
      <ContactFormSlideOver
        isOpen={isSlideOverOpen}
        onClose={() => setIsSlideOverOpen(false)}
        contactId={id}
        onSuccess={fetchContact}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Contact Record?"
        message={`Are you sure you want to permanently delete the contact for ${contact.full_name}? This operation cannot be undone and will purge all relational junction tags.`}
        isLoading={isDeleteLoading}
      />
    </div>
  );
}
