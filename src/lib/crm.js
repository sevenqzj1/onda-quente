import { supabase } from './supabase.js';

function requireClient() {
  if (!supabase) throw new Error('O banco de dados não está conectado.');
  return supabase;
}

async function currentUserId(client) {
  const { data, error } = await client.auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error('Sua sessão expirou. Entre novamente.');
  return data.user.id;
}

export async function loadCrmData() {
  const client = requireClient();
  const [clientsResult, salesResult] = await Promise.all([
    client.from('clients')
      .select('id,name,phone,email,address,lat,lng,notes,created_at,updated_at')
      .order('created_at', { ascending: false }),
    client.from('sales')
      .select('id,client_id,amount,sale_date,status,description,created_at,updated_at')
      .order('sale_date', { ascending: false })
      .order('created_at', { ascending: false })
  ]);
  if (clientsResult.error) throw clientsResult.error;
  if (salesResult.error) throw salesResult.error;
  return { clients: clientsResult.data || [], sales: salesResult.data || [] };
}

export async function saveClient(values, id = null) {
  const client = requireClient();
  const owner_id = await currentUserId(client);
  const payload = {
    owner_id,
    name: values.name.trim(),
    phone: values.phone.trim(),
    email: values.email.trim(),
    address: values.address.trim(),
    lat: Number(values.lat),
    lng: Number(values.lng),
    notes: values.notes.trim(),
    updated_at: new Date().toISOString()
  };
  const query = id
    ? client.from('clients').update(payload).eq('id', id)
    : client.from('clients').insert(payload);
  const { data, error } = await query.select('id,name,phone,email,address,lat,lng,notes,created_at,updated_at').single();
  if (error) throw error;
  return data;
}

export async function removeClient(id) {
  const client = requireClient();
  const { error } = await client.from('clients').delete().eq('id', id);
  if (error) throw error;
}

export async function saveSale(values, id = null) {
  const client = requireClient();
  const owner_id = await currentUserId(client);
  const payload = {
    owner_id,
    client_id: values.client_id,
    amount: Number(values.amount),
    sale_date: values.sale_date,
    status: values.status,
    description: values.description.trim(),
    updated_at: new Date().toISOString()
  };
  const query = id
    ? client.from('sales').update(payload).eq('id', id)
    : client.from('sales').insert(payload);
  const { data, error } = await query.select('id,client_id,amount,sale_date,status,description,created_at,updated_at').single();
  if (error) throw error;
  return data;
}

export async function removeSale(id) {
  const client = requireClient();
  const { error } = await client.from('sales').delete().eq('id', id);
  if (error) throw error;
}
