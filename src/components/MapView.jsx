import { useMemo } from 'react';
import { MapContainer, Marker, Popup, Rectangle, TileLayer } from 'react-leaflet';
import L from 'leaflet';

const cityCenter = [-18.9186, -48.2772];
const analysisBounds = { south: -18.99, north: -18.84, west: -48.39, east: -48.18 };
const cellHeight = 0.009;
const cellWidth = 0.0107;
const influenceRadiusKm = 0.75;

const clientIcon = new L.DivIcon({
  className: 'crm-map-marker',
  html: '<span></span>',
  iconSize: [24, 32],
  iconAnchor: [12, 29]
});

const hasCoordinates = client => client.lat !== null && client.lat !== undefined &&
  client.lng !== null && client.lng !== undefined && Number.isFinite(Number(client.lat)) &&
  Number.isFinite(Number(client.lng));

function distanceKm(aLat, aLng, bLat, bLng) {
  const latKm = (aLat - bLat) * 111.32;
  const lngKm = (aLng - bLng) * 111.32 * Math.cos(((aLat + bLat) / 2) * Math.PI / 180);
  return Math.hypot(latKm, lngKm);
}

function densityStyle(count) {
  if (count === 0) return { color: '#4388E8', fillColor: '#4388E8', fillOpacity: 0.12, weight: 0.65, opacity: 0.3 };
  if (count <= 2) return { color: '#8C73E8', fillColor: '#8C73E8', fillOpacity: 0.18, weight: 0.7, opacity: 0.4 };
  if (count <= 5) return { color: '#F29A38', fillColor: '#F29A38', fillOpacity: 0.24, weight: 0.8, opacity: 0.5 };
  return { color: '#E3483D', fillColor: '#E3483D', fillOpacity: 0.32, weight: 0.9, opacity: 0.58 };
}

function buildGrid(clients) {
  const cells = [];
  for (let south = analysisBounds.south; south < analysisBounds.north; south += cellHeight) {
    for (let west = analysisBounds.west; west < analysisBounds.east; west += cellWidth) {
      const north = Math.min(south + cellHeight, analysisBounds.north);
      const east = Math.min(west + cellWidth, analysisBounds.east);
      const lat = (south + north) / 2;
      const lng = (west + east) / 2;
      const count = clients.reduce((total, client) =>
        total + (distanceKm(lat, lng, Number(client.lat), Number(client.lng)) <= influenceRadiusKm ? 1 : 0), 0);
      cells.push({ bounds: [[south, west], [north, east]], count });
    }
  }
  return cells;
}

export function MapView({ clients, sales, onSelect, compact = false }) {
  const convertedIds = useMemo(() => new Set(
    sales.filter(sale => sale.status === 'completed').map(sale => sale.client_id)
  ), [sales]);

  const soldClients = useMemo(() => clients.filter(client => convertedIds.has(client.id) && hasCoordinates(client)), [clients, convertedIds]);
  const cells = useMemo(() => buildGrid(soldClients), [soldClients]);
  const summaries = useMemo(() => {
    const result = new Map();
    sales.filter(sale => sale.status === 'completed').forEach(sale => {
      const current = result.get(sale.client_id) || { count: 0, revenue: 0 };
      current.count += 1;
      current.revenue += Number(sale.amount);
      result.set(sale.client_id, current);
    });
    return result;
  }, [sales]);

  return <div className={'crm-map-shell' + (compact ? ' compact' : '')}>
    <div className="map-legend crm-map-legend" aria-label="Legenda de concentração de clientes com venda concluída">
      <span><i className="legend-cold"/> Poucos</span>
      <span><i className="legend-orange"/> Média</span>
      <span><i className="legend-red"/> Alta concentração</span>
    </div>
    <MapContainer center={cityCenter} zoom={12} scrollWheelZoom={!compact} className="map-canvas crm-map-canvas">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
      {cells.map((cell, index) => <Rectangle key={index} bounds={cell.bounds} pathOptions={densityStyle(cell.count)}>
        <Popup><b>{cell.count === 0 ? 'Área sem clientes convertidos' : cell.count >= 6 ? 'Alta concentração de clientes' : 'Concentração de clientes'}</b><br/>{cell.count} {cell.count === 1 ? 'cliente convertido' : 'clientes convertidos'} próximos<br/><small>Contagem aproximada em raio de 750 m.</small></Popup>
      </Rectangle>)}
      {soldClients.map(client => {
        const summary = summaries.get(client.id) || { count: 0, revenue: 0 };
        return <Marker key={client.id} position={[Number(client.lat), Number(client.lng)]} icon={clientIcon} eventHandlers={{ click: () => onSelect?.(client) }}>
          <Popup><b>{client.name}</b><br/>{client.address}<br/>{summary.count} {summary.count === 1 ? 'venda concluída' : 'vendas concluídas'}<br/><strong>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summary.revenue)}</strong></Popup>
        </Marker>;
      })}
    </MapContainer>
    {!soldClients.length && <div className="map-empty-overlay"><MapPinIcon/>Nenhum cliente com venda concluída e localização marcada ainda.</div>}
  </div>;
}

function MapPinIcon() {
  return <span className="map-empty-pin" aria-hidden="true">⌖</span>;
}