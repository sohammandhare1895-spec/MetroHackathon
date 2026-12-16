/**
 * ChakkaJaam - Automatic Geolocation & Distance Ranking Engine
 */

import { NAGPUR_DEFAULT_CENTER, NAGPUR_SIM_HUBS } from './types.js';

const EARTH_RADIUS_M = 6371000;

export function haversineMeters(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_M * c);
}

export function formatDistanceLabel(meters) {
  if (!Number.isFinite(meters)) return '--';
  if (meters < 1000) return `${meters} m`;
  return `${(meters / 1000).toFixed(2)} km`;
}

export function formatWalkEta(meters) {
  const mins = Math.max(1, Math.round(meters / 75));
  return `${mins} min walk`;
}

export function fetchDeviceLocation() {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) {
      resolve({
        ...NAGPUR_DEFAULT_CENTER,
        accuracyMeters: null,
        source: 'default-nagpur',
        statusText: 'GPS not supported on this browser — centered on Nagpur Sitabuldi.',
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const distFromNagpur = haversineMeters(
          lat,
          lng,
          NAGPUR_DEFAULT_CENTER.latitude,
          NAGPUR_DEFAULT_CENTER.longitude
        );
        resolve({
          latitude: lat,
          longitude: lng,
          accuracyMeters: Math.round(pos.coords.accuracy),
          source: 'device-gps',
          outsideNagpur: distFromNagpur > 45000,
          statusText:
            distFromNagpur > 45000
              ? `Live GPS fetched (${Math.round(distFromNagpur / 1000)} km from Nagpur). Showing distance from your GPS — or click a Nagpur Hub to simulate!`
              : `Live Nagpur GPS active (±${Math.round(pos.coords.accuracy)} m accuracy)`,
        });
      },
      (err) => {
        resolve({
          ...NAGPUR_DEFAULT_CENTER,
          accuracyMeters: null,
          source: 'default-nagpur',
          statusText: `GPS permission unavailable (${err.message}). Centered on Nagpur Sitabuldi — click any Nagpur hub to test.`,
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 15000,
      }
    );
  });
}

export function getSimulatedHubLocation(hubKey) {
  const hub = NAGPUR_SIM_HUBS[hubKey] || NAGPUR_DEFAULT_CENTER;
  return {
    latitude: hub.latitude,
    longitude: hub.longitude,
    accuracyMeters: 12,
    source: 'simulated-nagpur',
    outsideNagpur: false,
    statusText: `Simulated Nagpur GPS: ${hub.label}`,
  };
}

export function rankAndFilterStrictDatabase(spots, userLoc, filters) {
  const query = (filters.searchText || '').trim().toLowerCase();
  const zone = (filters.zone || 'ALL').trim().toLowerCase();
  const modeFilter = filters.modeFilter || 'ALL';
  const onlyAvailable = Boolean(filters.onlyAvailable);

  const isNearMeIntent =
    !query ||
    query.includes('near me') ||
    query === 'parking' ||
    query === 'free parking' ||
    query === 'paid parking' ||
    query === 'parking areas near me';

  const mapped = spots
    .map((spot) => {
      const distanceFromUserMeters = haversineMeters(
        userLoc.latitude,
        userLoc.longitude,
        spot.latitude,
        spot.longitude
      );
      return {
        ...spot,
        distanceFromUserMeters,
        walkEtaLabel: formatWalkEta(distanceFromUserMeters),
      };
    })
    .filter((spot) => {
      if (onlyAvailable && spot.availability !== 'Available') return false;
      if (modeFilter !== 'ALL' && spot.mode !== modeFilter) return false;
      if (zone !== 'all' && spot.zone.toLowerCase() !== zone) return false;

      if (isNearMeIntent) return true;

      const searchable = [
        spot.name,
        spot.zone,
        spot.mainStreetRelieved,
        spot.sideLaneAddress,
        spot.landmark,
        spot.securityGuard,
      ]
        .join(' ')
        .toLowerCase();
      return searchable.includes(query);
    });

  mapped.sort((a, b) => {
    if (a.availability !== b.availability) {
      return a.availability === 'Available' ? -1 : 1;
    }
    return a.distanceFromUserMeters - b.distanceFromUserMeters;
  });

  return mapped;
}
