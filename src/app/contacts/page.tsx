'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Search, 
  Filter, 
  Grid, 
  List, 
  ChevronDown, 
  UserPlus, 
  Building, 
  Tag as TagIcon, 
  MoreVertical, 
  Edit3, 
  Trash2, 
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Plus
} from 'lucide-react';
import { db, Contact, Company, Tag } from '@/lib/db';
import { ContactFormSlideOver } from '@/components/ContactFormSlideOver';
import { ConfirmModal } from '@/components/ConfirmModal';
import { useToast } from '@/components/Toast';

export default function ContactsPage() {
  const { toast } = useToast();
  
  // Data loading states
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);

  // Layout states
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [isSlideOverOpen, setIsSlideOverOpen] = useState(false);
  const [editingContactId, setEditingContactId] = useState<string | null>(null);
  
  // Delete modal states
  const [deletingContact, setDeletingContact] = useState<Contact | null>(null);
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);

  // Search & Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [selectedTagId, setSelectedTagId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  
  // Sorting states
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'company'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Active action dropdown
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [allContacts, allCompanies, allTags] = await Promise.all([
        db.getContacts(),
        db.getCompanies(),
        db.getTags()
      ]);
      setContacts(allContacts);
      setCompanies(allCompanies);
      setTags(allTags);
    } catch (err) {
      console.error(err);
      toast('error', 'Error loading contact data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeleteConfirm = async () => {
    if (!deletingContact) return;
    setIsDeleteLoading(true);
    try {
      await db.deleteContact(deletingContact.id);
      toast('success', 'Contact deleted', `${deletingContact.full_name} has been removed.`);
      setDeletingContact(null);
      loadData();
    } catch (err) {
      console.error(err);
      toast('error', 'Failed to delete contact');
    } finally {
      setIsDeleteLoading(false);
    }
  };

  // Filter contacts
  const filteredContacts = contacts.filter(c => {
    // Search query match
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = query === '' || 
      c.full_name.toLowerCase().includes(query) ||
      (c.email && c.email.toLowerCase().includes(query)) ||
      (c.phone && c.phone.includes(query)) ||
      (c.job_title && c.job_title.toLowerCase().includes(query)) ||
      (c.company && c.company.name.toLowerCase().includes(query));

    // Company filter
    const matchesCompany = selectedCompanyId === '' || c.company_id === selectedCompanyId;

    // Tag filter
    const matchesTag = selectedTagId === '' || (c.tags && c.tags.some(t => t.id === selectedTagId));

    // Status filter
    const matchesStatus = selectedStatus === 'all' || c.status === selectedStatus;

    return matchesSearch && matchesCompany && matchesTag && matchesStatus;
  });

  // Sort contacts
  const sortedContacts = [...filteredContacts].sort((a, b) => {
    let factor = sortOrder === 'asc' ? 1 : -1;
    
    if (sortBy === 'name') {
      return a.full_name.localeCompare(b.full_name) * factor;
    }
    if (sortBy === 'date') {
      return (new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) * factor;
    }
    if (sortBy === 'company') {
      const compA = a.company?.name || '';
      const compB = b.company?.name || '';
      return compA.localeCompare(compB) * factor;
    }
    return 0;
  });

  // Pagination calculation
  const totalPages = Math.ceil(sortedContacts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedContacts = sortedContacts.slice(startIndex, startIndex + itemsPerPage);

  // Reset page when search or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCompanyId, selectedTagId, selectedStatus, sortBy, sortOrder]);

  const handleEditClick = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    setActiveMenuId(null);
    setEditingContactId(id);
    setIsSlideOverOpen(true);
  };

  const handleDeleteClick = (contact: Contact, e: React.MouseEvent) => {
    e.preventDefault();
    setActiveMenuId(null);
    setDeletingContact(contact);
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

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in space-y-6">
      
      {/* Title Bar */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight font-display">Contacts</h1>
          <p className="text-slate-500 text-xs mt-0.5">Manage customer relations and account tags</p>
        </div>
        <button
          onClick={() => {
            setEditingContactId(null);
            setIsSlideOverOpen(true);
          }}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-semibold rounded-xl transition-all shadow-sm hover:shadow-md cursor-pointer select-none"
        >
          <Plus className="w-4 h-4" />
          Add Contact
        </button>
      </div>

      {/* Search, Filter and Sort Panel */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs space-y-3.5">
        
        {/* Search Bar & View Toggle */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search contacts by name, email, company, role..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm transition-all focus:outline-hidden focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 placeholder:text-slate-400 font-medium text-slate-700"
            />
          </div>
          
          <div className="flex items-center gap-2 self-end sm:self-auto">
            {/* View Mode Toggle */}
            <div className="border border-slate-200 rounded-xl p-0.5 flex bg-slate-50/50">
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === 'table' 
                    ? 'bg-white shadow-xs text-indigo-600 border border-slate-200/30' 
                    : 'text-slate-400 hover:text-slate-600'
                }`}
                title="Table view"
              >
                <List className="w-4.5 h-4.5" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === 'grid' 
                    ? 'bg-white shadow-xs text-indigo-600 border border-slate-200/30' 
                    : 'text-slate-400 hover:text-slate-600'
                }`}
                title="Grid view"
              >
                <Grid className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Filters and Sort */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100 text-xs">
          
          {/* Company Filter Dropdown */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-400 uppercase tracking-wider">Company:</span>
            <select
              value={selectedCompanyId}
              onChange={e => setSelectedCompanyId(e.target.value)}
              className="py-1 px-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-700 font-medium transition-colors focus:outline-hidden focus:border-indigo-500"
            >
              <option value="">All Companies</option>
              {companies.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Tag Filter Dropdown */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-400 uppercase tracking-wider">Tag:</span>
            <select
              value={selectedTagId}
              onChange={e => setSelectedTagId(e.target.value)}
              className="py-1 px-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-700 font-medium transition-colors focus:outline-hidden focus:border-indigo-500"
            >
              <option value="">All Tags</option>
              {tags.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>

          {/* Status Filter Dropdown */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-400 uppercase tracking-wider">Status:</span>
            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value)}
              className="py-1 px-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-700 font-medium transition-colors focus:outline-hidden focus:border-indigo-500"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Sort Menu */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-400 uppercase tracking-wider">Sort:</span>
            <div className="flex border border-slate-200 rounded-xl overflow-hidden">
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
                className="py-1 pl-2.5 pr-1.5 bg-slate-50 border-r border-slate-200 rounded-l-xl text-slate-700 font-medium focus:outline-hidden"
              >
                <option value="name">Name</option>
                <option value="date">Date Added</option>
                <option value="company">Company</option>
              </select>
              <button
                onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                className="py-1 px-2 bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold font-sans transition-colors cursor-pointer"
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main contacts display */}
      {loading ? (
        // Loading skeletons
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-6 space-y-4">
          <div className="h-10 bg-slate-50 rounded-xl animate-pulse w-full" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex justify-between items-center py-2.5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-100 rounded-full animate-pulse" />
                <div className="space-y-1.5">
                  <div className="h-4 bg-slate-100 rounded animate-pulse w-32" />
                  <div className="h-3 bg-slate-50 rounded animate-pulse w-24" />
                </div>
              </div>
              <div className="h-4 bg-slate-50 rounded animate-pulse w-40" />
              <div className="h-5 bg-slate-100 rounded-full animate-pulse w-14" />
            </div>
          ))}
        </div>
      ) : paginatedContacts.length === 0 ? (
        // Empty State
        <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center shadow-xs flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 mb-4">
            <Search className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-slate-900 font-display">No contacts found</h3>
          <p className="text-xs text-slate-500 max-w-sm mt-1 mb-6">
            Try adjusting your search query, clearing filters, or add a brand new contact.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCompanyId('');
              setSelectedTagId('');
              setSelectedStatus('all');
            }}
            className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-250 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            Clear Search & Filters
          </button>
        </div>
      ) : (
        <>
          {viewMode === 'table' ? (
            /* TABLE VIEW */
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-150 text-slate-400 text-[10px] font-bold tracking-wider uppercase">
                      <th className="py-3 px-5">Contact Details</th>
                      <th className="py-3 px-4">Role & Company</th>
                      <th className="py-3 px-4">Tags</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {paginatedContacts.map(contact => (
                      <tr key={contact.id} className="hover:bg-slate-50/20 transition-smooth group/row">
                        {/* Name & Avatar */}
                        <td className="py-3.5 px-5">
                          <Link href={`/contacts/${contact.id}`} className="flex items-center gap-3.5 min-w-0 group/link">
                            <div className={`w-9.5 h-9.5 rounded-xl ${contact.avatar_color} text-white flex items-center justify-center font-bold text-sm shrink-0`}>
                              {contact.full_name.split(' ').map((n, i) => i < 2 ? n[0] : '').join('').toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <span className="block font-semibold text-slate-800 group-hover/link:text-indigo-600 transition-colors truncate">
                                {contact.full_name}
                              </span>
                              <span className="block text-xs text-slate-400 mt-0.5 truncate max-w-xs">
                                {contact.email || 'No email address'}
                              </span>
                            </div>
                          </Link>
                        </td>
                        
                        {/* Company & Job */}
                        <td className="py-3.5 px-4 text-slate-600">
                          {contact.job_title && (
                            <span className="block font-medium text-slate-700 truncate max-w-xs">{contact.job_title}</span>
                          )}
                          {contact.company ? (
                            <Link 
                              href="/companies"
                              className="text-xs font-semibold text-slate-400 hover:text-slate-600 inline-flex items-center gap-0.5 mt-0.5"
                            >
                              <Building className="w-3.5 h-3.5 shrink-0" />
                              {contact.company.name}
                            </Link>
                          ) : (
                            <span className="text-xs text-slate-400 italic">Individual</span>
                          )}
                        </td>

                        {/* Associated Tags */}
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {contact.tags && contact.tags.length > 0 ? (
                              contact.tags.map(t => (
                                <span
                                  key={t.id}
                                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getTagColorClass(t.color)}`}
                                >
                                  {t.name}
                                </span>
                              ))
                            ) : (
                              <span className="text-[10px] text-slate-350 italic">None</span>
                            )}
                          </div>
                        </td>

                        {/* Status */}
                        <td className="py-3.5 px-4">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${
                            contact.status === 'active' 
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                              : 'bg-slate-50 text-slate-500 border-slate-200/60'
                          }`}>
                            {contact.status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-5 text-right relative">
                          <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover/row:opacity-100 transition-opacity">
                            <Link
                              href={`/contacts/${contact.id}`}
                              className="p-1 rounded-lg text-slate-400 hover:text-slate-650 hover:bg-slate-100 transition-colors"
                              title="View details"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Link>
                            <button
                              onClick={(e) => handleEditClick(contact.id, e)}
                              className="p-1 rounded-lg text-slate-400 hover:text-slate-650 hover:bg-slate-100 transition-colors cursor-pointer"
                              title="Edit contact"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={(e) => handleDeleteClick(contact, e)}
                              className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              title="Delete contact"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          
                          {/* Fallback menu trigger on small hover or mobile */}
                          <div className="group-hover/row:hidden">
                            <button className="p-1 rounded-lg text-slate-350">
                              <MoreVertical className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* GRID VIEW */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {paginatedContacts.map(contact => (
                <div key={contact.id} className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between relative group/card">
                  {/* Actions Float */}
                  <div className="absolute right-4 top-4 opacity-0 group-hover/card:opacity-100 transition-opacity flex gap-1 bg-white/80 backdrop-blur-xs p-1 rounded-lg border border-slate-100">
                    <button
                      onClick={(e) => handleEditClick(contact.id, e)}
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => handleDeleteClick(contact, e)}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    {/* Header */}
                    <Link href={`/contacts/${contact.id}`} className="flex items-center gap-3">
                      <div className={`w-11 h-11 rounded-xl ${contact.avatar_color} text-white flex items-center justify-center font-bold text-base shadow-sm shrink-0`}>
                        {contact.full_name.split(' ').map((n, i) => i < 2 ? n[0] : '').join('').toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-slate-900 group-hover/card:text-indigo-600 transition-colors truncate">
                          {contact.full_name}
                        </h4>
                        <span className="text-xs text-slate-450 block truncate">{contact.job_title || 'No Title'}</span>
                      </div>
                    </Link>

                    {/* Metadata */}
                    <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                      {contact.company && (
                        <div className="flex items-center gap-2">
                          <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="font-medium text-slate-700">{contact.company.name}</span>
                        </div>
                      )}
                      
                      {contact.email && (
                        <div className="flex items-center gap-2 truncate">
                          <span className="w-3.5 text-slate-450">@</span>
                          <span className="truncate">{contact.email}</span>
                        </div>
                      )}
                      
                      {contact.phone && (
                        <div className="flex items-center gap-2">
                          <span className="w-3.5 text-slate-450">#</span>
                          <span>{contact.phone}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Badges Footer */}
                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex flex-wrap gap-1 max-w-[70%]">
                      {contact.tags?.slice(0, 2).map(t => (
                        <span
                          key={t.id}
                          className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${getTagColorClass(t.color)}`}
                        >
                          {t.name}
                        </span>
                      ))}
                      {(contact.tags?.length || 0) > 2 && (
                        <span className="text-[9px] font-medium text-slate-450 px-1 rounded bg-slate-50 border border-slate-200/50">
                          +{contact.tags!.length - 2}
                        </span>
                      )}
                    </div>

                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider shrink-0 ${
                      contact.status === 'active' 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                        : 'bg-slate-50 text-slate-500 border-slate-200/60'
                    }`}>
                      {contact.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200/80 pt-4 text-xs font-semibold text-slate-500">
              <p>
                Showing <span className="text-slate-800">{startIndex + 1}</span> to{' '}
                <span className="text-slate-800">
                  {Math.min(startIndex + itemsPerPage, sortedContacts.length)}
                </span>{' '}
                of <span className="text-slate-800">{sortedContacts.length}</span> contacts
              </p>
              
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-4.5 h-4.5" />
                </button>
                
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                      currentPage === i + 1
                        ? 'bg-indigo-650 border-indigo-600 text-white shadow-xs'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-650'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}

                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Slide Over Form */}
      <ContactFormSlideOver
        isOpen={isSlideOverOpen}
        onClose={() => {
          setIsSlideOverOpen(false);
          setEditingContactId(null);
        }}
        contactId={editingContactId}
        onSuccess={loadData}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deletingContact !== null}
        onClose={() => setDeletingContact(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Contact Record?"
        message={`Are you sure you want to permanently delete the contact for ${deletingContact?.full_name}? This operation cannot be undone.`}
        isLoading={isDeleteLoading}
      />
    </div>
  );
}
