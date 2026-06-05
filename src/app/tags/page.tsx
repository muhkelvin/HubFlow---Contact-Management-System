'use client';

import React, { useState, useEffect } from 'react';
import { Tag as TagIcon, Plus, Edit3, Trash2, Users, Check, RefreshCw } from 'lucide-react';
import { db, Tag, Contact } from '@/lib/db';
import { ConfirmModal } from '@/components/ConfirmModal';
import { useToast } from '@/components/Toast';

export default function TagsPage() {
  const { toast } = useToast();

  // Data states
  const [tags, setTags] = useState<Tag[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [tagName, setTagName] = useState('');
  const [tagColor, setTagColor] = useState('indigo');
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [isSubmitLoading, setIsSubmitLoading] = useState(false);

  // Delete modal states
  const [deletingTag, setDeletingTag] = useState<Tag | null>(null);
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);

  const colorsList = [
    { name: 'indigo', label: 'Indigo', bgClass: 'bg-indigo-500', ringClass: 'ring-indigo-300' },
    { name: 'sky', label: 'Sky Blue', bgClass: 'bg-sky-500', ringClass: 'ring-sky-300' },
    { name: 'emerald', label: 'Emerald', bgClass: 'bg-emerald-500', ringClass: 'ring-emerald-300' },
    { name: 'amber', label: 'Amber', bgClass: 'bg-amber-500', ringClass: 'ring-amber-300' },
    { name: 'rose', label: 'Rose', bgClass: 'bg-rose-500', ringClass: 'ring-rose-300' },
    { name: 'purple', label: 'Purple', bgClass: 'bg-purple-500', ringClass: 'ring-purple-300' },
  ];

  const loadData = async () => {
    try {
      const [allTags, allContacts] = await Promise.all([
        db.getTags(),
        db.getContacts()
      ]);
      setTags(allTags);
      setContacts(allContacts);
    } catch (err) {
      console.error(err);
      toast('error', 'Failed to load tags data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tagName.trim()) {
      toast('error', 'Tag name is required');
      return;
    }

    setIsSubmitLoading(true);
    try {
      if (editingTag) {
        // Edit tag
        await db.updateTag(editingTag.id, tagName.trim(), tagColor);
        toast('success', 'Tag updated', `Tag has been renamed to ${tagName.trim()}.`);
        setEditingTag(null);
      } else {
        // Create tag
        const exists = tags.some(t => t.name.toLowerCase() === tagName.trim().toLowerCase());
        if (exists) {
          toast('error', 'Tag already exists', 'Please choose a unique tag name.');
          setIsSubmitLoading(false);
          return;
        }
        const newTag = await db.createTag({ name: tagName.trim(), color: tagColor });
        toast('success', 'Tag created', `Tag "${newTag.name}" has been created.`);
      }
      setTagName('');
      setTagColor('indigo');
      loadData();
    } catch (err) {
      console.error(err);
      toast('error', 'Failed to save tag');
    } finally {
      setIsSubmitLoading(false);
    }
  };

  const handleEditClick = (tag: Tag) => {
    setEditingTag(tag);
    setTagName(tag.name);
    setTagColor(tag.color);
  };

  const handleCancelEdit = () => {
    setEditingTag(null);
    setTagName('');
    setTagColor('indigo');
  };

  const handleDeleteConfirm = async () => {
    if (!deletingTag) return;
    setIsDeleteLoading(true);
    try {
      await db.deleteTag(deletingTag.id);
      toast('success', 'Tag deleted', `Tag "${deletingTag.name}" has been removed and disassociated from all contacts.`);
      setDeletingTag(null);
      loadData();
    } catch (err) {
      console.error(err);
      toast('error', 'Failed to delete tag');
    } finally {
      setIsDeleteLoading(false);
    }
  };

  // Count contacts carrying a tag
  const getTaggedContactsCount = (tagId: string) => {
    return contacts.filter(c => c.tags?.some(t => t.id === tagId)).length;
  };

  const getTagColorClass = (color: string) => {
    const colors: Record<string, string> = {
      indigo: 'bg-indigo-50 text-indigo-700 border-indigo-250/50',
      sky: 'bg-sky-50 text-sky-700 border-sky-250/50',
      emerald: 'bg-emerald-50 text-emerald-700 border-emerald-250/50',
      purple: 'bg-purple-50 text-purple-700 border-purple-250/50',
      amber: 'bg-amber-50 text-amber-700 border-amber-250/50',
      rose: 'bg-rose-50 text-rose-700 border-rose-250/50',
    };
    return colors[color] || 'bg-slate-50 text-slate-700 border-slate-250/50';
  };

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in space-y-6">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight font-display">Tags</h1>
        <p className="text-slate-500 text-xs mt-0.5">Manage classification badges and categorized search filters</p>
      </div>

      {/* Main Grid: Form on left, List on right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Side: Create / Edit Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
          <h2 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-1.5">
            <TagIcon className="w-4 h-4 text-slate-450" />
            {editingTag ? 'Modify Tag Details' : 'Create Classification Tag'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Tag Name Input */}
            <div>
              <label htmlFor="tagName" className="block text-[10px] font-bold text-slate-550 uppercase tracking-wider mb-1.5">
                Tag Name
              </label>
              <input
                id="tagName"
                type="text"
                required
                maxLength={20}
                placeholder="e.g. Lead, Partner, Hot"
                value={tagName}
                onChange={e => setTagName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm transition-all focus:outline-hidden focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 placeholder:text-slate-400 font-medium text-slate-700"
              />
            </div>

            {/* Visual Color Picker */}
            <div>
              <label className="block text-[10px] font-bold text-slate-550 uppercase tracking-wider mb-2">
                Badge Color Accent
              </label>
              <div className="flex flex-wrap gap-2.5">
                {colorsList.map(c => {
                  const isSelected = tagColor === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setTagColor(c.name)}
                      className={`w-7.5 h-7.5 rounded-full ${c.bgClass} cursor-pointer transition-all flex items-center justify-center text-white ${
                        isSelected 
                          ? 'ring-4 ring-offset-2 ring-indigo-500 scale-110' 
                          : 'opacity-85 hover:opacity-100 hover:scale-105'
                      }`}
                      title={c.label}
                    >
                      {isSelected && <Check className="w-4.5 h-4.5 stroke-[3px]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={isSubmitLoading}
                className="flex-1 py-2 px-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-50"
              >
                {isSubmitLoading ? 'Saving...' : editingTag ? 'Save Rename' : 'Add Tag'}
              </button>
              
              {editingTag && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="py-2 px-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-750 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Right Side: Tags Table list */}
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs lg:col-span-2 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-800">Available CRM Tags</h3>
          </div>

          <div className="divide-y divide-slate-100">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="p-4 flex justify-between items-center animate-pulse">
                  <div className="w-20 h-5 bg-slate-100 rounded-full" />
                  <div className="w-24 h-4 bg-slate-50 rounded" />
                </div>
              ))
            ) : tags.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs italic">
                No tags created yet. Create some using the form on the left.
              </div>
            ) : (
              tags.map(tag => {
                const count = getTaggedContactsCount(tag.id);
                return (
                  <div key={tag.id} className="p-4 flex items-center justify-between hover:bg-slate-50/20 transition-smooth group">
                    {/* Visual Badge Display */}
                    <div>
                      <span className={`text-xs font-bold px-3 py-1 rounded-full border ${getTagColorClass(tag.color)}`}>
                        {tag.name}
                      </span>
                    </div>

                    {/* Metadata & Actions */}
                    <div className="flex items-center gap-6 text-xs text-slate-500 font-semibold shrink-0">
                      <div className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        <span>{count} {count === 1 ? 'contact' : 'contacts'}</span>
                      </div>

                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEditClick(tag)}
                          className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                          title="Rename Tag"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingTag(tag)}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Delete Tag"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deletingTag !== null}
        onClose={() => setDeletingTag(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Tag Badge?"
        message={`Are you sure you want to delete the "${deletingTag?.name}" tag? This will remove this classification badge from all ${deletingTag ? getTaggedContactsCount(deletingTag.id) : 0} contacts that are currently using it.`}
        isLoading={isDeleteLoading}
      />
    </div>
  );
}
