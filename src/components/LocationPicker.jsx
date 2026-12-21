import { useEffect } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

const center = [-18.9186, -48.2772];
const pin = new L.DivIcon({
  className: 'oq-marker-shell',
  html: '<span class="oq-marker"></span>',
  iconSize: [26, 34],
  iconAnchor: [13, 30]
});

function MapClickToPick({ onPick }) {
  useMapEvents({
    click(event) {
      onPick([event.latlng.lat, event.latlng.lng]);
    }
  });
  return null;
}

function KeepPointInView({ point }) {
  const map = useMap();
  useEffect(() => {
    if (point) map.setView(point, Math.max(map.getZoom(), 16), { animate: true });
  }, [map, point?.[0], point?.[1]]);
  return null;
}

function SelectedPoint({ point, onPick }) {
  return <Marker
    position={point}
    icon={pin}
    draggable
    eventHandlers={{
      dragend(event) {
        const position = event.target.getLatLng();
        onPick([position.lat, position.lng]);
      }
    }}
  />;
}

export function LocationPicker({ value, onPick }) {
  const point = value && value.length === 2 && value.every(Number.isFinite) ? value : null;

  return <div className="location-picker">
    <div className="location-picker-toolbar">
      <span><i /> Uberlândia · MG</span>
      <small>OpenStreetMap</small>
    </div>
    <MapContainer
      center={point || center}
      zoom={point ? 16 : 12}
      zoomControl
      scrollWheelZoom={false}
      className="picker-map"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapClickToPick onPick={onPick} />
      <KeepPointInView point={point} />
      {point && <SelectedPoint point={point} onPick={onPick} />}
    </MapContainer>
    <div className="location-picker-footer">
      <span className="location-picker-pin" />
      <span>Clique para marcar. Arraste o pino para corrigir a posição.</span>
    </div>
  </div>;
}