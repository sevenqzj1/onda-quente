import { supabase } from './supabase.js';

const STORAGE_KEY = 'oq-businesses-v2';
function readLocal() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
  catch { return []; }
}
export async function loadBusinesses() {
  if (supabase) {
    const { data, error } = await supabase.from('businesses').select('id,name,category,category_label,address,phone,description,lat,lng,status').eq('status', 'approved').order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(row => ({ ...row, categoryLabel: row.category_label }));
  }
  return readLocal();
}
export async function saveBusiness(form) {
  if (supabase) {
    const { data, error } = await supabase.from('businesses').insert({
      name: form.name.trim(), category: form.category, category_label: form.categoryLabel,
      address: form.address.trim(), phone: form.phone.trim(), description: form.description.trim(),
      lat: form.lat, lng: form.lng, status: 'pending'
    }).select('id,name,category,category_label,address,phone,description,lat,lng,status').single();
    if (error) throw error;
    return { ...data, categoryLabel: data.category_label };
  }
  const item = { ...form, id: crypto.randomUUID(), status: 'local', createdAt: new Date().toISOString() };
  const next = [item, ...readLocal()];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return item;
}
