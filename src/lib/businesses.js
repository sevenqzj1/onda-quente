import { supabase } from './supabase.js';

const STORAGE_KEY = 'oq-businesses-v2';
function readLocal() {
  try {
    const current = localStorage.getItem(STORAGE_KEY);
    if (current) return JSON.parse(current);
    const legacy = JSON.parse(localStorage.getItem('oq-businesses') || '[]');
    const migrated = legacy.map(item => ({ ...item, lat: null, lng: null, status: 'local' }));
    if (migrated.length) localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
    return migrated;
  } catch { return []; }
}
export async function loadBusinesses() {
  if (supabase) {
    const { data, error } = await supabase.from('businesses')
      .select('id,name,category,category_label,address,phone,description,lat,lng,status')
      .eq('status', 'approved').order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(row => ({ ...row, categoryLabel: row.category_label }));
  }
  return readLocal();
}
export async function saveBusiness(form) {
  if (supabase) {
    const { data: { session } } = await supabase.auth.getSession();
    const { error } = await supabase.from('businesses').insert({
      name: form.name.trim(), category: form.category, category_label: form.categoryLabel,
      address: form.address.trim(), phone: form.phone.trim(), description: form.description.trim(),
      lat: form.lat, lng: form.lng, status: 'pending', owner_id: session?.user?.id ?? null
    });
    if (error) throw error;
    return { ...form, id: crypto.randomUUID(), status: 'pending' };
  }
  const item = { ...form, id: crypto.randomUUID(), status: 'local', createdAt: new Date().toISOString() };
  const next = [item, ...readLocal()];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return item;
}
