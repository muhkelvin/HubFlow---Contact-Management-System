-- Create Companies Table
CREATE TABLE IF NOT EXISTS companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    industry TEXT,
    website TEXT,
    address TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Contacts Table
CREATE TABLE IF NOT EXISTS contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    job_title TEXT,
    company_id UUID REFERENCES companies(id) ON DELETE SET NULL,
    status TEXT NOT NULL CHECK (status IN ('active', 'inactive')) DEFAULT 'active',
    address TEXT,
    notes TEXT,
    avatar_color TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Tags Table
CREATE TABLE IF NOT EXISTS tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    color TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Contact-Tags Junction Table
CREATE TABLE IF NOT EXISTS contact_tags (
    contact_id UUID REFERENCES contacts(id) ON DELETE CASCADE,
    tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (contact_id, tag_id)
);

-- Enable Row Level Security (RLS)
-- For a portfolio demo without auth, we can enable RLS and create public policies, or leave it open
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_tags ENABLE ROW LEVEL SECURITY;

-- Create Public Access Policies
CREATE POLICY "Allow public read companies" ON companies FOR SELECT USING (true);
CREATE POLICY "Allow public insert companies" ON companies FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update companies" ON companies FOR UPDATE USING (true);
CREATE POLICY "Allow public delete companies" ON companies FOR DELETE USING (true);

CREATE POLICY "Allow public read contacts" ON contacts FOR SELECT USING (true);
CREATE POLICY "Allow public insert contacts" ON contacts FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update contacts" ON contacts FOR UPDATE USING (true);
CREATE POLICY "Allow public delete contacts" ON contacts FOR DELETE USING (true);

CREATE POLICY "Allow public read tags" ON tags FOR SELECT USING (true);
CREATE POLICY "Allow public insert tags" ON tags FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update tags" ON tags FOR UPDATE USING (true);
CREATE POLICY "Allow public delete tags" ON tags FOR DELETE USING (true);

CREATE POLICY "Allow public read contact_tags" ON contact_tags FOR SELECT USING (true);
CREATE POLICY "Allow public insert contact_tags" ON contact_tags FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update contact_tags" ON contact_tags FOR UPDATE USING (true);
CREATE POLICY "Allow public delete contact_tags" ON contact_tags FOR DELETE USING (true);

-- Insert Seed Companies
INSERT INTO companies (id, name, industry, website, address, notes) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'Stripe', 'Fintech / Payments', 'https://stripe.com', '354 Oyster Point Blvd, South San Francisco, CA 94080', 'Online payment processing for internet businesses. Key strategic integration partner.'),
('550e8400-e29b-41d4-a716-446655440002', 'Vercel', 'Cloud Infrastructure', 'https://vercel.com', '340 S Lemon Ave, Walnut, CA 91789', 'Creator of Next.js. Hosts all our frontend infrastructure.'),
('550e8400-e29b-41d4-a716-446655440003', 'Linear', 'Software / Productivity', 'https://linear.app', 'San Francisco, CA', 'Issue tracking and project management app. Popular with engineering teams.'),
('550e8400-e29b-41d4-a716-446655440004', 'Figma', 'Design Tools', 'https://figma.com', '760 Market St, San Francisco, CA 94102', 'Collaborative interface design tool. Used by product and design teams.'),
('550e8400-e29b-41d4-a716-446655440005', 'Supabase', 'Database / BaaS', 'https://supabase.com', 'Singapore', 'Open-source Firebase alternative built on top of PostgreSQL.');

-- Insert Seed Tags
INSERT INTO tags (id, name, color) VALUES
('550e8400-e29b-41d4-a716-446655440011', 'Lead', 'indigo'),
('550e8400-e29b-41d4-a716-446655440012', 'Customer', 'emerald'),
('550e8400-e29b-41d4-a716-446655440013', 'Partner', 'sky'),
('550e8400-e29b-41d4-a716-446655440014', 'Investor', 'purple'),
('550e8400-e29b-41d4-a716-446655440015', 'VIP', 'amber'),
('550e8400-e29b-41d4-a716-446655440016', 'Vendor', 'rose');

-- Insert Seed Contacts
INSERT INTO contacts (id, full_name, email, phone, job_title, company_id, status, address, notes, avatar_color) VALUES
('550e8400-e29b-41d4-a716-446655440021', 'Patrick Collison', 'patrick@stripe.com', '+1 (555) 019-2834', 'Co-founder & CEO', '550e8400-e29b-41d4-a716-446655440001', 'active', 'San Francisco, CA', 'Co-founder of Stripe. Key contact for payment infrastructure partnership.', 'bg-indigo-500'),
('550e8400-e29b-41d4-a716-446655440022', 'Guillermo Rauch', 'rauchg@vercel.com', '+1 (555) 028-3948', 'Founder & CEO', '550e8400-e29b-41d4-a716-446655440002', 'active', 'New York, NY', 'Pioneer in serverless technology, JavaScript developer advocate.', 'bg-emerald-500'),
('550e8400-e29b-41d4-a716-446655440023', 'Lee Robinson', 'lee@vercel.com', '+1 (555) 081-2394', 'VP of Product & DevRel', '550e8400-e29b-41d4-a716-446655440002', 'active', 'Des Moines, IA', 'Writes tutorials, runs Next.js dev relations. Connected via Twitter.', 'bg-sky-500'),
('550e8400-e29b-41d4-a716-446655440024', 'Karri Saarinen', 'karri@linear.app', '+1 (555) 031-4159', 'Co-founder & CEO', '550e8400-e29b-41d4-a716-446655440003', 'active', 'San Francisco, CA', 'Design-driven founder. Obsessed with software speed and keyboard shortcuts.', 'bg-purple-500'),
('550e8400-e29b-41d4-a716-446655440025', 'Dylan Field', 'dylan@figma.com', '+1 (555) 045-1200', 'Co-founder & CEO', '550e8400-e29b-41d4-a716-446655440004', 'active', 'San Francisco, CA', 'Brown University dropout. Loves building design utilities and multiplayer browser experiences.', 'bg-rose-500'),
('550e8400-e29b-41d4-a716-446655440026', 'Paul Copplestone', 'paul@supabase.io', '+65 8123 4567', 'Co-founder & CEO', '550e8400-e29b-41d4-a716-446655440005', 'active', 'Singapore', 'Building open-source PostgreSQL platforms. Enjoys database scaling.', 'bg-amber-500'),
('550e8400-e29b-41d4-a716-446655440027', 'Janis McCarthy', 'janis@stripe.com', '+1 (555) 091-9283', 'Head of Developer Relations', '550e8400-e29b-41d4-a716-446655440001', 'inactive', 'Austin, TX', 'Left Stripe recently. Excellent advocate, currently on gardening leave.', 'bg-teal-500');

-- Insert Seed Contact-Tags Junction entries
INSERT INTO contact_tags (contact_id, tag_id) VALUES
('550e8400-e29b-41d4-a716-446655440021', '550e8400-e29b-41d4-a716-446655440013'), -- Patrick (Partner)
('550e8400-e29b-41d4-a716-446655440021', '550e8400-e29b-41d4-a716-446655440015'), -- Patrick (VIP)
('550e8400-e29b-41d4-a716-446655440022', '550e8400-e29b-41d4-a716-446655440012'), -- Guillermo (Customer)
('550e8400-e29b-41d4-a716-446655440022', '550e8400-e29b-41d4-a716-446655440015'), -- Guillermo (VIP)
('550e8400-e29b-41d4-a716-446655440023', '550e8400-e29b-41d4-a716-446655440012'), -- Lee (Customer)
('550e8400-e29b-41d4-a716-446655440024', '550e8400-e29b-41d4-a716-446655440011'), -- Karri (Lead)
('550e8400-e29b-41d4-a716-446655440024', '550e8400-e29b-41d4-a716-446655440015'), -- Karri (VIP)
('550e8400-e29b-41d4-a716-446655440025', '550e8400-e29b-41d4-a716-446655440014'), -- Dylan (Investor)
('550e8400-e29b-41d4-a716-446655440026', '550e8400-e29b-41d4-a716-446655440013'), -- Paul (Partner)
('550e8400-e29b-41d4-a716-446655440027', '550e8400-e29b-41d4-a716-446655440016'); -- Janis (Vendor)
