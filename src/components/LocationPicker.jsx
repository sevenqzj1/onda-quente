import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

const center = [-18.9186, -48.2772];
const pin = new L.DivIcon({ className: 'oq-marker-shell', html: '<span class="oq-marker"></span>', iconSize: [26, 34], iconAnchor: [13, 30] });
function ClickToPick({ onPick }) {
  useMapEvents({ click(event) { onPick([event.latlng.lat, event.latlng.lng]); } });
  return null;
}
export function LocationPicker({ value, onPick }) {
  const point = value && value.every(Number.isFinite) ? value : null;
  return <div className="location-picker">
    <MapContainer center={point || center} zoom={point ? 16 : 12} scrollWheelZoom className="picker-map">
      <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <ClickToPick onPick={onPick} />
      {point && <Marker position={point} icon={pin} />}
    </MapContainer>
    <small>Clique no mapa para marcar a localização exata do estabelecimento.</small>
  </div>;
}
