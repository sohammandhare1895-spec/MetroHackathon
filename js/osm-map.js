/**
 * ChakkaJaam - OpenStreetMap (Leaflet) Controller
 * Strictly plots ONLY verified DB1/DB2 parking areas + user GPS beacon.
 */

import { formatDistanceLabel } from './geo-engine.js';

export class ChakkaJaamOsmMap {
  constructor(containerId) {
    this.containerId = containerId;
    this.map = null;
    this.userMarker = null;
    this.spotsLayer = null;
    this.routeLine = null;
    this.markersById = new Map();
    this.onSpotSelect = null;
  }

  init(initialLat, initialLng, onSpotSelect) {
    this.onSpotSelect = onSpotSelect;
    const L = window.L;
    if (!L) throw new Error('Leaflet library not loaded');

    this.map = L.map(this.containerId, {
      zoomControl: true,
      attributionControl: true,
    }).setView([initialLat, initialLng], 14);

    // OpenStreetMap Standard + Dark/Light Layer Control
    const osmStandard = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors | ChakkaJaam Nagpur',
    });

    const osmHot = L.tileLayer('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors, HOT | ChakkaJaam',
    });

    osmStandard.addTo(this.map);
    L.control
      .layers(
        {
          'OpenStreetMap Street': osmStandard,
          'OpenStreetMap High-Contrast': osmHot,
        },
        null,
        { position: 'topright' }
      )
      .addTo(this.map);

    this.spotsLayer = L.layerGroup().addTo(this.map);
  }

  setUserLocation(lat, lng, label = 'Your Device Location') {
    const L = window.L;
    if (!this.map || !L) return;

    const userIcon = L.divIcon({
      className: '',
      html: '<div class="cj-user-pulse" title="Your Location"></div>',
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });

    if (this.userMarker) {
      this.userMarker.setLatLng([lat, lng]);
    } else {
      this.userMarker = L.marker([lat, lng], { icon: userIcon, zIndexOffset: 1000 })
        .addTo(this.map)
        .bindPopup(`<strong>📍 ${label}</strong><br/><small>${lat.toFixed(5)}, ${lng.toFixed(5)}</small>`);
    }
  }

  renderDatabaseSpots(spots, userLoc, selectedSpotId = null) {
    const L = window.L;
    if (!this.map || !this.spotsLayer || !L) return;

    this.spotsLayer.clearLayers();
    this.markersById.clear();

    const boundsPoints = [[userLoc.latitude, userLoc.longitude]];

    spots.forEach((spot) => {
      const isAvail = spot.availability === 'Available';
      const badgeClass = !isAvail
        ? 'cj-pin-badge--full'
        : spot.mode === 'PAID'
        ? 'cj-pin-badge--paid-avail'
        : 'cj-pin-badge--free-avail';

      const iconChar = !isAvail ? '✕' : spot.mode === 'PAID' ? '₹' : 'P';
      const icon = L.divIcon({
        className: '',
        html: `<div class="cj-pin-badge ${badgeClass}"><span>${iconChar}</span></div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 34],
        popupAnchor: [0, -30],
      });

      const marker = L.marker([spot.latitude, spot.longitude], { icon });
      const statusColor = isAvail ? '#10b981' : '#ef4444';
      const navUrl = `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${userLoc.latitude}%2C${userLoc.longitude}%3B${spot.latitude}%2C${spot.longitude}`;

      const popupHtml = `
        <div style="min-width:230px;font-family:'Plus Jakarta Sans',sans-serif;color:#0f172a;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
            <strong style="font-size:14px;">${spot.name}</strong>
            <span style="padding:2px 8px;border-radius:99px;font-size:11px;font-weight:800;background:${statusColor};color:#fff;">
              ${spot.availability}
            </span>
          </div>
          <div style="font-size:12px;color:#334155;margin-bottom:4px;">
            <strong>Lane:</strong> ${spot.sideLaneAddress}<br/>
            <strong>Relieves:</strong> ${spot.mainStreetRelieved} (${spot.distanceFromMainMeters}m off main st)<br/>
            <strong>Distance:</strong> ${formatDistanceLabel(spot.distanceFromUserMeters)} (${spot.walkEtaLabel})<br/>
            <strong>Mode:</strong> ${spot.mode} ${spot.mode === 'PAID' ? `(₹${spot.hourlyRateInr}/hr)` : '(₹0 Free)'}<br/>
            <strong>Security:</strong> ${spot.securityGuard}
          </div>
          <a href="${navUrl}" target="_blank" rel="noopener"
             style="display:inline-block;margin-top:4px;padding:5px 10px;border-radius:8px;background:#0f172a;color:#fff;text-decoration:none;font-size:12px;font-weight:700;">
            🧭 Navigate on OpenStreetMap →
          </a>
        </div>
      `;

      marker.bindPopup(popupHtml);
      marker.on('click', () => {
        if (typeof this.onSpotSelect === 'function') {
          this.onSpotSelect(spot.id);
        }
      });

      marker.addTo(this.spotsLayer);
      this.markersById.set(spot.id, marker);
      boundsPoints.push([spot.latitude, spot.longitude]);

      if (selectedSpotId && spot.id === selectedSpotId) {
        this.focusSpot(spot, userLoc, false);
      }
    });

    // Fit map cleanly to Nagpur points if near Nagpur, otherwise center on available spots
    if (spots.length > 0 && !userLoc.outsideNagpur) {
      const bounds = L.latLngBounds(boundsPoints.slice(0, 8));
      this.map.fitBounds(bounds, { padding: [45, 45], maxZoom: 15 });
    } else if (spots.length > 0) {
      const spotBounds = L.latLngBounds(spots.slice(0, 8).map((s) => [s.latitude, s.longitude]));
      this.map.fitBounds(spotBounds, { padding: [45, 45], maxZoom: 14 });
    }
  }

  focusSpot(spot, userLoc, fly = true) {
    const L = window.L;
    if (!this.map || !L || !spot) return;

    if (this.routeLine) {
      this.map.removeLayer(this.routeLine);
      this.routeLine = null;
    }

    if (userLoc && !userLoc.outsideNagpur) {
      this.routeLine = L.polyline(
        [
          [userLoc.latitude, userLoc.longitude],
          [spot.latitude, spot.longitude],
        ],
        {
          color: spot.mode === 'PAID' ? '#f59e0b' : '#10b981',
          weight: 4,
          dashArray: '8, 8',
          opacity: 0.9,
        }
      ).addTo(this.map);
    }

    if (fly) {
      this.map.flyTo([spot.latitude, spot.longitude], 16, { duration: 0.7 });
    }

    const marker = this.markersById.get(spot.id);
    if (marker) {
      marker.openPopup();
    }
  }
}
