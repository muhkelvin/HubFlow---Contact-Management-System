import { supabase } from './supabase';

// TypeScript Interfaces
export interface Company {
  id: string;
  name: string;
  industry: string;
  website: string;
  address: string;
  notes: string;
  created_at: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string; // e.g., 'indigo', 'sky', 'emerald', 'amber', 'rose', 'purple'
  created_at: string;
}

export interface Contact {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  job_title: string;
  company_id: string | null;
  status: 'active' | 'inactive';
  address: string;
  notes: string;
  avatar_color: string; // Tailwind bg color class
  created_at: string;
  updated_at: string;
  company?: Company | null;
  tags?: Tag[];
}

export interface DashboardStats {
  totalContacts: number;
  totalCompanies: number;
  taggedContacts: number;
  recentlyAdded: number; // last 7 days
}

// Preloaded Seed Data for LocalStorage Fallback
const SEED_COMPANIES: Company[] = [
  {
    id: 'c1-stripe',
    name: 'Stripe',
    industry: 'Fintech / Payments',
    website: 'https://stripe.com',
    address: '354 Oyster Point Blvd, South San Francisco, CA 94080',
    notes: 'Online payment processing for internet businesses. Key strategic integration partner.',
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'c2-vercel',
    name: 'Vercel',
    industry: 'Cloud Infrastructure',
    website: 'https://vercel.com',
    address: '340 S Lemon Ave, Walnut, CA 91789',
    notes: 'Creator of Next.js. Hosts all our frontend infrastructure.',
    created_at: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'c3-linear',
    name: 'Linear',
    industry: 'Software / Productivity',
    website: 'https://linear.app',
    address: 'San Francisco, CA',
    notes: 'Issue tracking and project management app. Popular with engineering teams.',
    created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'c4-figma',
    name: 'Figma',
    industry: 'Design Tools',
    website: 'https://figma.com',
    address: '760 Market St, San Francisco, CA 94102',
    notes: 'Collaborative interface design tool. Used by product and design teams.',
    created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'c5-supabase',
    name: 'Supabase',
    industry: 'Database / BaaS',
    website: 'https://supabase.com',
    address: 'Singapore',
    notes: 'Open-source Firebase alternative built on top of PostgreSQL.',
    created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

const SEED_TAGS: Tag[] = [
  { id: 't1-lead', name: 'Lead', color: 'indigo', created_at: new Date().toISOString() },
  { id: 't2-customer', name: 'Customer', color: 'emerald', created_at: new Date().toISOString() },
  { id: 't3-partner', name: 'Partner', color: 'sky', created_at: new Date().toISOString() },
  { id: 't4-investor', name: 'Investor', color: 'purple', created_at: new Date().toISOString() },
  { id: 't5-vip', name: 'VIP', color: 'amber', created_at: new Date().toISOString() },
  { id: 't6-vendor', name: 'Vendor', color: 'rose', created_at: new Date().toISOString() },
];

const SEED_CONTACTS: Contact[] = [
  {
    id: 'con1',
    full_name: 'Patrick Collison',
    email: 'patrick@stripe.com',
    phone: '+1 (555) 019-2834',
    job_title: 'Co-founder & CEO',
    company_id: 'c1-stripe',
    status: 'active',
    address: 'San Francisco, CA',
    notes: 'Co-founder of Stripe. Key contact for payment infrastructure partnership.',
    avatar_color: 'bg-indigo-500',
    created_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'con2',
    full_name: 'Guillermo Rauch',
    email: 'rauchg@vercel.com',
    phone: '+1 (555) 028-3948',
    job_title: 'Founder & CEO',
    company_id: 'c2-vercel',
    status: 'active',
    address: 'New York, NY',
    notes: 'Pioneer in serverless technology, JavaScript developer advocate.',
    avatar_color: 'bg-emerald-500',
    created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'con3',
    full_name: 'Lee Robinson',
    email: 'lee@vercel.com',
    phone: '+1 (555) 081-2394',
    job_title: 'VP of Product & DevRel',
    company_id: 'c2-vercel',
    status: 'active',
    address: 'Des Moines, IA',
    notes: 'Writes tutorials, runs Next.js dev relations. Connected via Twitter.',
    avatar_color: 'bg-sky-500',
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'con4',
    full_name: 'Karri Saarinen',
    email: 'karri@linear.app',
    phone: '+1 (555) 031-4159',
    job_title: 'Co-founder & CEO',
    company_id: 'c3-linear',
    status: 'active',
    address: 'San Francisco, CA',
    notes: 'Design-driven founder. Obsessed with software speed and keyboard shortcuts.',
    avatar_color: 'bg-purple-500',
    created_at: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'con5',
    full_name: 'Dylan Field',
    email: 'dylan@figma.com',
    phone: '+1 (555) 045-1200',
    job_title: 'Co-founder & CEO',
    company_id: 'c4-figma',
    status: 'active',
    address: 'San Francisco, CA',
    notes: 'Brown University dropout. Loves building design utilities and multiplayer browser experiences.',
    avatar_color: 'bg-rose-500',
    created_at: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'con6',
    full_name: 'Paul Copplestone',
    email: 'paul@supabase.io',
    phone: '+65 8123 4567',
    job_title: 'Co-founder & CEO',
    company_id: 'c5-supabase',
    status: 'active',
    address: 'Singapore',
    notes: 'Building open-source PostgreSQL platforms. Enjoys database scaling.',
    avatar_color: 'bg-amber-500',
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'con7',
    full_name: 'Janis McCarthy',
    email: 'janis@stripe.com',
    phone: '+1 (555) 091-9283',
    job_title: 'Head of Developer Relations',
    company_id: 'c1-stripe',
    status: 'inactive',
    address: 'Austin, TX',
    notes: 'Left Stripe recently. Excellent advocate, currently on gardening leave.',
    avatar_color: 'bg-teal-500',
    created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

const SEED_CONTACT_TAGS = [
  { contact_id: 'con1', tag_id: 't3-partner' },
  { contact_id: 'con1', tag_id: 't5-vip' },
  { contact_id: 'con2', tag_id: 't2-customer' },
  { contact_id: 'con2', tag_id: 't5-vip' },
  { contact_id: 'con3', tag_id: 't2-customer' },
  { contact_id: 'con4', tag_id: 't1-lead' },
  { contact_id: 'con4', tag_id: 't5-vip' },
  { contact_id: 'con5', tag_id: 't4-investor' },
  { contact_id: 'con6', tag_id: 't3-partner' },
  { contact_id: 'con7', tag_id: 't6-vendor' }
];

// Helper to generate initials-based tailwind colors
export const getAvatarColorClass = (name: string): string => {
  const colors = [
    'bg-indigo-500',
    'bg-sky-500',
    'bg-emerald-500',
    'bg-amber-500',
    'bg-rose-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-teal-500',
    'bg-blue-500',
    'bg-cyan-500'
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % colors.length;
  return colors[index];
};

export const getInitials = (name: string): string => {
  if (!name) return '';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return parts[0].substring(0, Math.min(2, parts[0].length)).toUpperCase();
};

// Delay simulator for skeleton loaders (applies to local storage calls for realism)
const delay = (ms = 400) => new Promise(resolve => setTimeout(resolve, ms));

// --- LOCAL STORAGE DATA CONTROLLER ---
class LocalDB {
  private init() {
    if (typeof window === 'undefined') return;
    
    if (!localStorage.getItem('cms_companies')) {
      localStorage.setItem('cms_companies', JSON.stringify(SEED_COMPANIES));
    }
    if (!localStorage.getItem('cms_tags')) {
      localStorage.setItem('cms_tags', JSON.stringify(SEED_TAGS));
    }
    if (!localStorage.getItem('cms_contacts')) {
      localStorage.setItem('cms_contacts', JSON.stringify(SEED_CONTACTS));
    }
    if (!localStorage.getItem('cms_contact_tags')) {
      localStorage.setItem('cms_contact_tags', JSON.stringify(SEED_CONTACT_TAGS));
    }
  }

  constructor() {
    this.init();
  }

  // Getters
  async getCompanies(): Promise<Company[]> {
    this.init();
    await delay();
    const data = localStorage.getItem('cms_companies');
    return data ? JSON.parse(data) : [];
  }

  async getCompany(id: string): Promise<Company | null> {
    this.init();
    await delay();
    const companies = await this.getCompanies();
    return companies.find(c => c.id === id) || null;
  }

  async createCompany(company: Omit<Company, 'id' | 'created_at'>): Promise<Company> {
    this.init();
    await delay();
    const companies = await this.getCompanies();
    const newCompany: Company = {
      ...company,
      id: 'company_' + Math.random().toString(36).substr(2, 9),
      created_at: new Date().toISOString()
    };
    companies.push(newCompany);
    localStorage.setItem('cms_companies', JSON.stringify(companies));
    return newCompany;
  }

  async updateCompany(id: string, updates: Partial<Company>): Promise<Company> {
    this.init();
    await delay();
    const companies = await this.getCompanies();
    const idx = companies.findIndex(c => c.id === id);
    if (idx === -1) throw new Error('Company not found');
    
    const updatedCompany = { ...companies[idx], ...updates };
    companies[idx] = updatedCompany;
    localStorage.setItem('cms_companies', JSON.stringify(companies));
    return updatedCompany;
  }

  async deleteCompany(id: string): Promise<boolean> {
    this.init();
    await delay();
    // 1. Remove company
    let companies = await this.getCompanies();
    companies = companies.filter(c => c.id !== id);
    localStorage.setItem('cms_companies', JSON.stringify(companies));

    // 2. Dissociate company from contacts (set company_id to null)
    let contacts = await this.getContactsRaw();
    contacts = contacts.map(c => c.company_id === id ? { ...c, company_id: null } : c);
    localStorage.setItem('cms_contacts', JSON.stringify(contacts));
    return true;
  }

  async getTags(): Promise<Tag[]> {
    this.init();
    await delay();
    const data = localStorage.getItem('cms_tags');
    return data ? JSON.parse(data) : [];
  }

  async createTag(tag: Omit<Tag, 'id' | 'created_at'>): Promise<Tag> {
    this.init();
    await delay();
    const tags = await this.getTags();
    const newTag: Tag = {
      ...tag,
      id: 'tag_' + Math.random().toString(36).substr(2, 9),
      created_at: new Date().toISOString()
    };
    tags.push(newTag);
    localStorage.setItem('cms_tags', JSON.stringify(tags));
    return newTag;
  }

  async updateTag(id: string, name: string, color: string): Promise<Tag> {
    this.init();
    await delay();
    const tags = await this.getTags();
    const idx = tags.findIndex(t => t.id === id);
    if (idx === -1) throw new Error('Tag not found');
    
    const updatedTag = { ...tags[idx], name, color };
    tags[idx] = updatedTag;
    localStorage.setItem('cms_tags', JSON.stringify(tags));
    return updatedTag;
  }

  async deleteTag(id: string): Promise<boolean> {
    this.init();
    await delay();
    // 1. Remove tag
    let tags = await this.getTags();
    tags = tags.filter(t => t.id !== id);
    localStorage.setItem('cms_tags', JSON.stringify(tags));

    // 2. Remove tag associations
    let associations = this.getContactTagsRaw();
    associations = associations.filter(a => a.tag_id !== id);
    localStorage.setItem('cms_contact_tags', JSON.stringify(associations));
    return true;
  }

  private getContactTagsRaw(): { contact_id: string; tag_id: string }[] {
    const data = localStorage.getItem('cms_contact_tags');
    return data ? JSON.parse(data) : [];
  }

  private async getContactsRaw(): Promise<Contact[]> {
    const data = localStorage.getItem('cms_contacts');
    return data ? JSON.parse(data) : [];
  }

  async getContacts(): Promise<Contact[]> {
    this.init();
    await delay();
    const contacts = await this.getContactsRaw();
    const companies = await this.getCompanies();
    const tags = await this.getTags();
    const contactTags = this.getContactTagsRaw();

    return contacts.map(c => {
      const company = companies.find(comp => comp.id === c.company_id) || null;
      const tagIds = contactTags.filter(ct => ct.contact_id === c.id).map(ct => ct.tag_id);
      const associatedTags = tags.filter(t => tagIds.includes(t.id));
      
      return {
        ...c,
        company,
        tags: associatedTags
      };
    });
  }

  async getContact(id: string): Promise<Contact | null> {
    this.init();
    await delay();
    const contacts = await this.getContacts();
    return contacts.find(c => c.id === id) || null;
  }

  async createContact(contact: Omit<Contact, 'id' | 'created_at' | 'updated_at' | 'avatar_color'>, tagIds: string[]): Promise<Contact> {
    this.init();
    await delay();
    const contacts = await this.getContactsRaw();
    const newContactId = 'contact_' + Math.random().toString(36).substr(2, 9);
    
    const newContact: Contact = {
      ...contact,
      id: newContactId,
      avatar_color: getAvatarColorClass(contact.full_name),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    contacts.push(newContact);
    localStorage.setItem('cms_contacts', JSON.stringify(contacts));

    // Save tags
    const contactTags = this.getContactTagsRaw();
    tagIds.forEach(tId => {
      contactTags.push({ contact_id: newContactId, tag_id: tId });
    });
    localStorage.setItem('cms_contact_tags', JSON.stringify(contactTags));

    // Resolve full contact model to return
    const companies = await this.getCompanies();
    const tags = await this.getTags();
    const company = companies.find(c => c.id === newContact.company_id) || null;
    const associatedTags = tags.filter(t => tagIds.includes(t.id));

    return {
      ...newContact,
      company,
      tags: associatedTags
    };
  }

  async updateContact(id: string, updates: Partial<Omit<Contact, 'id' | 'created_at' | 'updated_at'>>, tagIds?: string[]): Promise<Contact> {
    this.init();
    await delay();
    const contacts = await this.getContactsRaw();
    const idx = contacts.findIndex(c => c.id === id);
    if (idx === -1) throw new Error('Contact not found');

    const originalContact = contacts[idx];
    const avatar_color = updates.full_name && updates.full_name !== originalContact.full_name
      ? getAvatarColorClass(updates.full_name) 
      : originalContact.avatar_color;

    const updatedContact: Contact = {
      ...originalContact,
      ...updates,
      avatar_color,
      updated_at: new Date().toISOString()
    };

    contacts[idx] = updatedContact;
    localStorage.setItem('cms_contacts', JSON.stringify(contacts));

    if (tagIds !== undefined) {
      let contactTags = this.getContactTagsRaw();
      // Delete old associations
      contactTags = contactTags.filter(ct => ct.contact_id !== id);
      // Add new associations
      tagIds.forEach(tId => {
        contactTags.push({ contact_id: id, tag_id: tId });
      });
      localStorage.setItem('cms_contact_tags', JSON.stringify(contactTags));
    }

    // Resolve details
    const companies = await this.getCompanies();
    const tags = await this.getTags();
    const company = companies.find(c => c.id === updatedContact.company_id) || null;
    
    const currentTagIds = tagIds !== undefined 
      ? tagIds 
      : this.getContactTagsRaw().filter(ct => ct.contact_id === id).map(ct => ct.tag_id);
    const associatedTags = tags.filter(t => currentTagIds.includes(t.id));

    return {
      ...updatedContact,
      company,
      tags: associatedTags
    };
  }

  async deleteContact(id: string): Promise<boolean> {
    this.init();
    await delay();
    // 1. Remove contact
    let contacts = await this.getContactsRaw();
    contacts = contacts.filter(c => c.id !== id);
    localStorage.setItem('cms_contacts', JSON.stringify(contacts));

    // 2. Remove tag links
    let contactTags = this.getContactTagsRaw();
    contactTags = contactTags.filter(ct => ct.contact_id !== id);
    localStorage.setItem('cms_contact_tags', JSON.stringify(contactTags));
    return true;
  }

  async getDashboardStats(): Promise<DashboardStats> {
    this.init();
    await delay(200);
    const contacts = await this.getContactsRaw();
    const companies = await this.getCompanies();
    const contactTags = this.getContactTagsRaw();

    // Unique contact IDs that have at least one tag
    const taggedContactsSet = new Set(contactTags.map(ct => ct.contact_id));
    
    // Count added in last 7 days
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recentlyAdded = contacts.filter(c => new Date(c.created_at).getTime() >= sevenDaysAgo).length;

    return {
      totalContacts: contacts.length,
      totalCompanies: companies.length,
      taggedContacts: taggedContactsSet.size,
      recentlyAdded
    };
  }
}

const localDB = new LocalDB();

// --- LIVE SUPABASE CONTROLLER ---
// Note: We use dynamic mapping matching our local client scheme for simplicity of integration
const SupabaseDB = {
  async getCompanies(): Promise<Company[]> {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .order('name', { ascending: true });
    
    if (error) {
      console.error('Supabase error fetching companies:', error);
      throw error;
    }
    return data || [];
  },

  async getCompany(id: string): Promise<Company | null> {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) {
      console.error('Supabase error fetching company:', error);
      return null;
    }
    return data;
  },

  async createCompany(company: Omit<Company, 'id' | 'created_at'>): Promise<Company> {
    if (!supabase) throw new Error('Supabase client not initialized');
    const { data, error } = await supabase
      .from('companies')
      .insert([company])
      .select()
      .single();
    
    if (error) {
      console.error('Supabase error creating company:', error);
      throw error;
    }
    return data;
  },

  async updateCompany(id: string, updates: Partial<Company>): Promise<Company> {
    if (!supabase) throw new Error('Supabase client not initialized');
    const { data, error } = await supabase
      .from('companies')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) {
      console.error('Supabase error updating company:', error);
      throw error;
    }
    return data;
  },

  async deleteCompany(id: string): Promise<boolean> {
    if (!supabase) throw new Error('Supabase client not initialized');
    // Supabase will automatically handle foreign keys depending on cascade rules.
    // To be safe, we set contacts' company_id to null first (PostgreSQL default behavior or done manually if needed).
    await supabase.from('contacts').update({ company_id: null }).eq('company_id', id);
    
    const { error } = await supabase
      .from('companies')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('Supabase error deleting company:', error);
      throw error;
    }
    return true;
  },

  async getTags(): Promise<Tag[]> {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('tags')
      .select('*')
      .order('name', { ascending: true });
    
    if (error) {
      console.error('Supabase error fetching tags:', error);
      throw error;
    }
    return data || [];
  },

  async createTag(tag: Omit<Tag, 'id' | 'created_at'>): Promise<Tag> {
    if (!supabase) throw new Error('Supabase client not initialized');
    const { data, error } = await supabase
      .from('tags')
      .insert([tag])
      .select()
      .single();
    
    if (error) {
      console.error('Supabase error creating tag:', error);
      throw error;
    }
    return data;
  },

  async updateTag(id: string, name: string, color: string): Promise<Tag> {
    if (!supabase) throw new Error('Supabase client not initialized');
    const { data, error } = await supabase
      .from('tags')
      .update({ name, color })
      .eq('id', id)
      .select()
      .single();
    
    if (error) {
      console.error('Supabase error updating tag:', error);
      throw error;
    }
    return data;
  },

  async deleteTag(id: string): Promise<boolean> {
    if (!supabase) throw new Error('Supabase client not initialized');
    // Remove associations in contact_tags first (junction table)
    await supabase.from('contact_tags').delete().eq('tag_id', id);

    const { error } = await supabase
      .from('tags')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('Supabase error deleting tag:', error);
      throw error;
    }
    return true;
  },

  async getContacts(): Promise<Contact[]> {
    if (!supabase) return [];
    // Select contacts, their company, and tag mappings
    const { data: contactsData, error: contactsError } = await supabase
      .from('contacts')
      .select(`
        *,
        company:companies(*),
        contact_tags(
          tag:tags(*)
        )
      `)
      .order('full_name', { ascending: true });
    
    if (contactsError) {
      console.error('Supabase error fetching contacts:', contactsError);
      throw contactsError;
    }

    // Map nested supabase response to our cleaner typescript schema
    return (contactsData || []).map((c: any) => {
      const tags = (c.contact_tags || [])
        .map((ct: any) => ct.tag)
        .filter((t: any) => t !== null);
      
      return {
        id: c.id,
        full_name: c.full_name,
        email: c.email || '',
        phone: c.phone || '',
        job_title: c.job_title || '',
        company_id: c.company_id,
        status: c.status || 'active',
        address: c.address || '',
        notes: c.notes || '',
        avatar_color: c.avatar_color || getAvatarColorClass(c.full_name),
        created_at: c.created_at,
        updated_at: c.updated_at,
        company: c.company || null,
        tags
      };
    });
  },

  async getContact(id: string): Promise<Contact | null> {
    if (!supabase) return null;
    const { data: c, error } = await supabase
      .from('contacts')
      .select(`
        *,
        company:companies(*),
        contact_tags(
          tag:tags(*)
        )
      `)
      .eq('id', id)
      .single();
    
    if (error) {
      console.error('Supabase error fetching contact:', error);
      return null;
    }

    const tags = (c.contact_tags || [])
      .map((ct: any) => ct.tag)
      .filter((t: any) => t !== null);

    return {
      id: c.id,
      full_name: c.full_name,
      email: c.email || '',
      phone: c.phone || '',
      job_title: c.job_title || '',
      company_id: c.company_id,
      status: c.status || 'active',
      address: c.address || '',
      notes: c.notes || '',
      avatar_color: c.avatar_color || getAvatarColorClass(c.full_name),
      created_at: c.created_at,
      updated_at: c.updated_at,
      company: c.company || null,
      tags
    };
  },

  async createContact(contact: Omit<Contact, 'id' | 'created_at' | 'updated_at' | 'avatar_color'>, tagIds: string[]): Promise<Contact> {
    if (!supabase) throw new Error('Supabase client not initialized');
    
    const avatar_color = getAvatarColorClass(contact.full_name);
    const contactData = {
      ...contact,
      avatar_color,
      updated_at: new Date().toISOString()
    };

    const { data: newContact, error: contactError } = await supabase
      .from('contacts')
      .insert([contactData])
      .select()
      .single();

    if (contactError) {
      console.error('Supabase error creating contact:', contactError);
      throw contactError;
    }

    // Link tags
    if (tagIds.length > 0) {
      const junctionData = tagIds.map(tId => ({
        contact_id: newContact.id,
        tag_id: tId
      }));
      const { error: junctionError } = await supabase
        .from('contact_tags')
        .insert(junctionData);
      
      if (junctionError) {
        console.error('Supabase error linking tags:', junctionError);
      }
    }

    // Fetch full updated contact
    return (await this.getContact(newContact.id))!;
  },

  async updateContact(id: string, updates: Partial<Omit<Contact, 'id' | 'created_at' | 'updated_at'>>, tagIds?: string[]): Promise<Contact> {
    if (!supabase) throw new Error('Supabase client not initialized');

    const updateData: any = { ...updates };
    if (updates.full_name) {
      updateData.avatar_color = getAvatarColorClass(updates.full_name);
    }
    updateData.updated_at = new Date().toISOString();

    const { error: contactError } = await supabase
      .from('contacts')
      .update(updateData)
      .eq('id', id);

    if (contactError) {
      console.error('Supabase error updating contact:', contactError);
      throw contactError;
    }

    if (tagIds !== undefined) {
      // Remove old tag links
      await supabase.from('contact_tags').delete().eq('contact_id', id);
      
      // Insert new tag links
      if (tagIds.length > 0) {
        const junctionData = tagIds.map(tId => ({
          contact_id: id,
          tag_id: tId
        }));
        await supabase.from('contact_tags').insert(junctionData);
      }
    }

    return (await this.getContact(id))!;
  },

  async deleteContact(id: string): Promise<boolean> {
    if (!supabase) throw new Error('Supabase client not initialized');
    // Clear tags junction link first
    await supabase.from('contact_tags').delete().eq('contact_id', id);

    const { error } = await supabase
      .from('contacts')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Supabase error deleting contact:', error);
      throw error;
    }
    return true;
  },

  async getDashboardStats(): Promise<DashboardStats> {
    if (!supabase) {
      return { totalContacts: 0, totalCompanies: 0, taggedContacts: 0, recentlyAdded: 0 };
    }
    
    // Total contacts count
    const { count: contactsCount, error: cErr } = await supabase
      .from('contacts')
      .select('*', { count: 'exact', head: true });

    // Total companies count
    const { count: companiesCount, error: compErr } = await supabase
      .from('companies')
      .select('*', { count: 'exact', head: true });

    // Tagged contacts count (unique contact_ids in contact_tags)
    const { data: ctData, error: ctErr } = await supabase
      .from('contact_tags')
      .select('contact_id');
      
    const taggedContactsCount = ctData 
      ? new Set(ctData.map(ct => ct.contact_id)).size 
      : 0;

    // Recently added last 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const { count: recentCount, error: rErr } = await supabase
      .from('contacts')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', sevenDaysAgo);

    if (cErr || compErr || ctErr || rErr) {
      console.error('Supabase error getting dashboard stats:', { cErr, compErr, ctErr, rErr });
    }

    return {
      totalContacts: contactsCount || 0,
      totalCompanies: companiesCount || 0,
      taggedContacts: taggedContactsCount,
      recentlyAdded: recentCount || 0
    };
  }
};

// Unified DB Driver
export const db = {
  // Config state
  isSupabase: () => !!supabase,

  // Companies
  getCompanies: () => db.isSupabase() ? SupabaseDB.getCompanies() : localDB.getCompanies(),
  getCompany: (id: string) => db.isSupabase() ? SupabaseDB.getCompany(id) : localDB.getCompany(id),
  createCompany: (company: Omit<Company, 'id' | 'created_at'>) => db.isSupabase() ? SupabaseDB.createCompany(company) : localDB.createCompany(company),
  updateCompany: (id: string, updates: Partial<Company>) => db.isSupabase() ? SupabaseDB.updateCompany(id, updates) : localDB.updateCompany(id, updates),
  deleteCompany: (id: string) => db.isSupabase() ? SupabaseDB.deleteCompany(id) : localDB.deleteCompany(id),

  // Tags
  getTags: () => db.isSupabase() ? SupabaseDB.getTags() : localDB.getTags(),
  createTag: (tag: Omit<Tag, 'id' | 'created_at'>) => db.isSupabase() ? SupabaseDB.createTag(tag) : localDB.createTag(tag),
  updateTag: (id: string, name: string, color: string) => db.isSupabase() ? SupabaseDB.updateTag(id, name, color) : localDB.updateTag(id, name, color),
  deleteTag: (id: string) => db.isSupabase() ? SupabaseDB.deleteTag(id) : localDB.deleteTag(id),

  // Contacts
  getContacts: () => db.isSupabase() ? SupabaseDB.getContacts() : localDB.getContacts(),
  getContact: (id: string) => db.isSupabase() ? SupabaseDB.getContact(id) : localDB.getContact(id),
  createContact: (contact: Omit<Contact, 'id' | 'created_at' | 'updated_at' | 'avatar_color'>, tagIds: string[]) => db.isSupabase() ? SupabaseDB.createContact(contact, tagIds) : localDB.createContact(contact, tagIds),
  updateContact: (id: string, updates: Partial<Omit<Contact, 'id' | 'created_at' | 'updated_at'>>, tagIds?: string[]) => db.isSupabase() ? SupabaseDB.updateContact(id, updates, tagIds) : localDB.updateContact(id, updates, tagIds),
  deleteContact: (id: string) => db.isSupabase() ? SupabaseDB.deleteContact(id) : localDB.deleteContact(id),

  // Stats
  getDashboardStats: () => db.isSupabase() ? SupabaseDB.getDashboardStats() : localDB.getDashboardStats()
};
