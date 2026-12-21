import { supabase } from './supabase.js';

export async function reverseGeocode(lat, lng) {
  if (!supabase) throw new Error('O serviço de localização não está conectado.');

  const { data, error } = await supabase.functions.invoke('reverse-geocode', {
    body: { lat: Number(lat), lng: Number(lng) }
  });

  if (error) {
    let message = error.message || 'Não foi possível identificar o endereço.';
    try {
      const response = error.context;
      if (response && typeof response.clone === 'function') {
        const payload = await response.clone().json();
        if (payload?.error) message = payload.error;
      }
    } catch {
      // Keep the SDK error message when the response is not JSON.
    }
    throw new Error(message);
  }

  if (!data?.address || typeof data.address !== 'string') {
    throw new Error('Não encontramos um endereço próximo desse ponto. Preencha-o manualmente.');
  }

  return data;
}
