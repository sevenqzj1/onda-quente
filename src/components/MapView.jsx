import { useEffect, useMemo } from 'react';
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';

const cityCenter = [-18.9186, -48.2772];
const markerIcon = new L.DivIcon({ className: 'oq-marker-shell', html: '<span class="oq-marker"></span>', iconSize: [26, 34], iconAnchor: [13, 30] });
const userLocationIcon = new L.DivIcon({
  className: 'oq-user-location-shell',
  html: '<span class="oq-user-location-pulse"></span><span class="oq-user-location-pin"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" fill="#2878F0" stroke="#fff" stroke-width="1.7"/><circle cx="12" cy="10" r="2.7" fill="#fff"/></svg></span>',
  iconSize: [44, 52],
  iconAnchor: [22, 46],
  popupAnchor: [0, -42]
});
const hasCoordinates = item => item.lat !== null && item.lat !== undefined && item.lat !== '' && item.lng !== null && item.lng !== undefined && item.lng !== '';
const referenceZones = [
  { name: 'Centro', point: [-18.9186, -48.2772], radius: 900, level: 'high' },
  { name: 'Santa Mônica', point: [-18.912, -48.251], radius: 720, level: 'medium' },
  { name: 'Tibery', point: [-18.904, -48.263], radius: 650, level: 'medium' },
  { name: 'Luizote de Freitas', point: [-18.927, -48.327], radius: 680, level: 'medium' },
  { name: 'Presidente Roosevelt', point: [-18.884, -48.276], radius: 650, level: 'medium' },
  { name: 'Umuarama', point: [-18.889, -48.258], radius: 520, level: 'low' }
];
function FitSelected({ selected, userLocation }) {
  const map = useMap();
  useEffect(() => {
    if (selected && hasCoordinates(selected)) map.setView([Number(selected.lat), Number(selected.lng)], 15, { animate: true });
    else if (userLocation) map.setView(userLocation, 14, { animate: true });
  }, [map, selected?.id, selected?.lat, selected?.lng, userLocation]);
  return null;
}
function groupBusinesses(items) {
  const groups = [];
  items.filter(hasCoordinates).forEach(item => {
    const lat = Number(item.lat), lng = Number(item.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    let group = groups.find(entry => Math.hypot((entry.lat-lat)*111, (entry.lng-lng)*111*Math.cos(lat*Math.PI/180)) < .65);
    if (!group) groups.push(group = { lat, lng, count: 0 });
    group.lat = (group.lat * group.count + lat) / (group.count + 1);
    group.lng = (group.lng * group.count + lng) / (group.count + 1);
    group.count += 1;
  });
  return groups;
}
export function MapView({ businesses, selected, userLocation, onSelect }) {
  const locatedBusinesses = useMemo(() => businesses.filter(hasCoordinates), [businesses]);
  const clusters = useMemo(() => groupBusinesses(locatedBusinesses), [locatedBusinesses]);
  return <div className="map-frame">
    <div className="map-legend"><b>INTENSIDADE</b><span><i className="legend-orange" /> Concentração</span><span><i className="legend-red" /> Maior concentração</span></div>
    <MapContainer center={cityCenter} zoom={12} scrollWheelZoom className="map-canvas">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {referenceZones.map(zone => <Circle key={zone.name} center={zone.point} radius={zone.radius} pathOptions={{ color: zone.level === 'high' ? '#e84a32' : '#f28b32', weight: 1.5, opacity: .65, fillColor: zone.level === 'high' ? '#e84a32' : '#f28b32', fillOpacity: .12, dashArray: '5 7' }}><Popup><b>{zone.name}</b><br/>Zona comercial ilustrativa. Não representa contagem verificada.</Popup></Circle>)}
      {clusters.map((cluster, index) => <Circle key={index} center={[cluster.lat, cluster.lng]} radius={Math.min(520, 140 + cluster.count * 65)} pathOptions={{ color: cluster.count >= 5 ? '#df382b' : '#f07828', weight: 1, opacity: .8, fillColor: cluster.count >= 5 ? '#df382b' : '#f07828', fillOpacity: .27 }}><Popup>{cluster.count} {cluster.count === 1 ? 'empresa' : 'empresas'} geolocalizadas</Popup></Circle>)}
      {locatedBusinesses.map(item => <Marker key={item.id} position={[Number(item.lat), Number(item.lng)]} icon={markerIcon} eventHandlers={{ click: () => onSelect(item) }}><Popup><b>{item.name}</b><br/>{item.categoryLabel}<br/>{item.address}</Popup></Marker>)}
      {userLocation && <Marker position={userLocation} icon={userLocationIcon} zIndexOffset={1000}><Popup><b>Você está aqui</b><br/>Localização informada pelo GPS do seu dispositivo.</Popup></Marker>}
      <FitSelected selected={selected} userLocation={userLocation} />
    </MapContainer>
  </div>;
}
