import { useEffect, useMemo } from 'react';
import { MapContainer, Marker, Popup, Rectangle, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';

const cityCenter = [-18.9186, -48.2772];
// Grade aproximada da área urbana para destacar também células sem registros.
const analysisBounds = { south: -18.99, north: -18.84, west: -48.39, east: -48.18 };
const cellHeight = 0.009;
const cellWidth = 0.0107;
const influenceRadiusKm = 0.75;
const markerIcon = new L.DivIcon({ className: 'oq-marker-shell', html: '<span class="oq-marker"></span>', iconSize: [26, 34], iconAnchor: [13, 30] });
const userLocationIcon = new L.DivIcon({
  className: 'oq-user-location-shell',
  html: '<span class="oq-user-location-pulse"></span><span class="oq-user-location-pin"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" fill="#2878F0" stroke="#fff" stroke-width="1.7"/><circle cx="12" cy="10" r="2.7" fill="#fff"/></svg></span>',
  iconSize: [44, 52],
  iconAnchor: [22, 46],
  popupAnchor: [0, -42]
});
const hasCoordinates = item => item.lat !== null && item.lat !== undefined && item.lat !== '' && item.lng !== null && item.lng !== undefined && item.lng !== '';
function distanceKm(aLat, aLng, bLat, bLng) {
  const latKm = (aLat - bLat) * 111.32;
  const lngKm = (aLng - bLng) * 111.32 * Math.cos(((aLat + bLat) / 2) * Math.PI / 180);
  return Math.hypot(latKm, lngKm);
}
function FitSelected({ selected, userLocation }) {
  const map = useMap();
  useEffect(() => {
    if (selected && hasCoordinates(selected)) map.setView([Number(selected.lat), Number(selected.lng)], 15, { animate: true });
    else if (userLocation) map.setView(userLocation, 14, { animate: true });
  }, [map, selected?.id, selected?.lat, selected?.lng, userLocation]);
  return null;
}
function buildDensityGrid(items) {
  const points = items.filter(hasCoordinates).map(item => ({ lat: Number(item.lat), lng: Number(item.lng) }))
    .filter(point => Number.isFinite(point.lat) && Number.isFinite(point.lng) && point.lat >= -90 && point.lat <= 90 && point.lng >= -180 && point.lng <= 180);
  const cells = [];
  for (let south = analysisBounds.south; south < analysisBounds.north; south += cellHeight) {
    for (let west = analysisBounds.west; west < analysisBounds.east; west += cellWidth) {
      const north = Math.min(south + cellHeight, analysisBounds.north);
      const east = Math.min(west + cellWidth, analysisBounds.east);
      const lat = (south + north) / 2;
      const lng = (west + east) / 2;
      const count = points.reduce((total, point) => total + (distanceKm(lat, lng, point.lat, point.lng) <= influenceRadiusKm ? 1 : 0), 0);
      cells.push({ bounds: [[south, west], [north, east]], lat, lng, count });
    }
  }
  return cells;
}
function densityStyle(count) {
  if (count === 0) return { color: '#4388E8', fillColor: '#4388E8', fillOpacity: 0.16, weight: 0.7, opacity: 0.42 };
  if (count <= 2) return { color: '#8C73E8', fillColor: '#8C73E8', fillOpacity: 0.19, weight: 0.7, opacity: 0.48 };
  if (count <= 5) return { color: '#F29A38', fillColor: '#F29A38', fillOpacity: 0.23, weight: 0.8, opacity: 0.55 };
  return { color: '#E3483D', fillColor: '#E3483D', fillOpacity: 0.29, weight: 0.9, opacity: 0.62 };
}
export function MapView({ businesses, selected, userLocation, onSelect }) {
  const locatedBusinesses = useMemo(() => businesses.filter(item => hasCoordinates(item) &&
    Number.isFinite(Number(item.lat)) && Number.isFinite(Number(item.lng))), [businesses]);
  const densityCells = useMemo(() => buildDensityGrid(locatedBusinesses), [locatedBusinesses]);
  return <div className="map-frame">
    <div className="map-legend" aria-label="Legenda de densidade de endereços">
      <b>DENSIDADE</b>
      <span><i className="legend-cold" /> Fria · pouca presença</span>
      <span><i className="legend-orange" /> Média</span>
      <span><i className="legend-red" /> Quente · concentração</span>
    </div>
    <MapContainer center={cityCenter} zoom={12} scrollWheelZoom className="map-canvas">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {densityCells.map((cell, index) => <Rectangle key={index} bounds={cell.bounds} pathOptions={densityStyle(cell.count)}>
        <Popup><b>{cell.count === 0 ? 'Região fria' : cell.count >= 6 ? 'Região quente' : 'Densidade intermediária'}</b><br/>{cell.count} {cell.count === 1 ? 'endereço próximo' : 'endereços próximos'}<br/><small>Contagem em raio aproximado de 750 m.</small></Popup>
      </Rectangle>)}
      {locatedBusinesses.map(item => <Marker key={item.id} position={[Number(item.lat), Number(item.lng)]} icon={markerIcon} eventHandlers={{ click: () => onSelect(item) }}>
        <Popup><b>{item.name}</b><br/>{item.categoryLabel}<br/>{item.address}</Popup>
      </Marker>)}
      {userLocation && <Marker position={userLocation} icon={userLocationIcon} zIndexOffset={1000}><Popup><b>Você está aqui</b><br/>Localização informada pelo GPS do seu dispositivo.</Popup></Marker>}
      <FitSelected selected={selected} userLocation={userLocation} />
    </MapContainer>
  </div>;
}
