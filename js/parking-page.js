/**
 * ChakkaJaam - Parking Map Page Controller (Handles both free.html [DB1] & paid.html [DB2])
 */

import {
  getActiveLanguage,
  initLanguageSwitcher,
  showToast,
} from './types.js';
import {
  loadDatabase,
  subscribeSheetUpdates,
} from './sheet-engine.js';
import {
  fetchDeviceLocation,
  formatDistanceLabel,
  getSimulatedHubLocation,
  rankAndFilterStrictDatabase,
} from './geo-engine.js';
import { ChakkaJaamOsmMap } from './osm-map.js';
import { VehicleCameraController } from './camera-gallery.js';

const PAGE_MODE = document.body.getAttribute('data-page-mode') === 'paid' ? 'paid' : 'free';

const state = {
  rawSpots: [],
  filteredSpots: [],
  userLoc: null,
  selectedSpotId: null,
  zoneFilter: 'ALL',
  modeFilter: 'ALL',
  onlyAvailable: false,
  searchText: '',
  lang: getActiveLanguage(),
};

const osmMap = new ChakkaJaamOsmMap('cjMap');

function getLocalizedNote(spot) {
  if (state.lang === 'mr') return spot.notesMr || spot.notesEn;
  if (state.lang === 'hi') return spot.notesHi || spot.notesEn;
  return spot.notesEn;
}

function updateSelectedCameraBanner() {
  const banner = document.getElementById('selectedLaneForCamera');
  if (!banner) return;
  const spot = state.filteredSpots.find((s) => s.id === state.selectedSpotId) || state.filteredSpots[0];
  banner.textContent = spot ? `Selected: ${spot.name} (${spot.zone})` : 'Selected: Nagpur Side Lane';
}

function renderSpotCards() {
  const listEl = document.getElementById('parkingResultsList');
  const countEl = document.getElementById('resultsCountLabel');
  if (!listEl) return;

  if (countEl) {
    countEl.textContent = `${state.filteredSpots.length} Verified ${
      PAGE_MODE === 'paid' ? 'Paid + Free' : 'Free'
    } Lanes (DB${PAGE_MODE === 'paid' ? '2' : '1'})`;
  }

  if (state.filteredSpots.length === 0) {
    listEl.innerHTML = `
      <div style="padding:1.4rem;border:1px dashed rgba(148,163,184,0.3);border-radius:16px;text-align:center;color:var(--cj-text-muted);">
        No matching parking lanes found in Database ${PAGE_MODE === 'paid' ? '2' : '1'}. Try clearing filters or clicking <strong>Parking Areas Near Me</strong>.
      </div>
    `;
    return;
  }

  listEl.innerHTML = '';
  state.filteredSpots.forEach((spot) => {
    const isAvail = spot.availability === 'Available';
    const isSelected = spot.id === state.selectedSpotId;
    const card = document.createElement('article');
    card.className = `cj-spot-card ${isSelected ? 'is-selected' : ''}`;
    card.dataset.spotId = spot.id;

    const modeBadge =
      spot.mode === 'PAID'
        ? `<span class="cj-status-badge cj-status-badge--paid">PAID • ₹${spot.hourlyRateInr}/hr</span>`
        : `<span class="cj-status-badge cj-status-badge--free">FREE • ₹0</span>`;

    const availBadge = isAvail
      ? `<span class="cj-status-badge cj-status-badge--available">Available</span>`
      : `<span class="cj-status-badge cj-status-badge--full">Not Available</span>`;

    const navUrl = `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${state.userLoc.latitude}%2C${state.userLoc.longitude}%3B${spot.latitude}%2C${spot.longitude}`;

    card.innerHTML = `
      <div class="cj-spot-card__head">
        <div>
          <div class="cj-spot-card__title">${spot.name}</div>
          <div style="font-size:0.8rem;color:var(--cj-cyan-gps);font-weight:600;">
            ${spot.zone} • Relieves ${spot.mainStreetRelieved} (${spot.distanceFromMainMeters}m inside)
          </div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:0.3rem;">
          ${availBadge}
          ${modeBadge}
        </div>
      </div>

      <p style="font-size:0.84rem;color:var(--cj-text-secondary);margin-top:0.35rem;">
        ${getLocalizedNote(spot)}
      </p>

      <div class="cj-spot-card__meta">
        <span>📍 <strong>${formatDistanceLabel(spot.distanceFromUserMeters)}</strong> (${spot.walkEtaLabel})</span>
        <span>🏍️ 2W: ${spot.capacity2W}</span>
        <span>🚗 4W: ${spot.capacity4W}</span>
        <span>🛡️ ${spot.securityGuard}</span>
      </div>

      <div class="cj-spot-card__actions">
        <button class="cj-btn cj-btn--sm cj-btn--ghost" data-focus-btn="${spot.id}" type="button">🗺️ Focus on Map</button>
        <a class="cj-btn cj-btn--sm ${spot.mode === 'PAID' ? 'cj-btn--amber' : 'cj-btn--emerald'}" href="${navUrl}" target="_blank" rel="noopener">
          🧭 Navigate
        </a>
      </div>
    `;

    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      selectSpot(spot.id);
    });

    listEl.appendChild(card);
  });
}

function selectSpot(spotId) {
  state.selectedSpotId = spotId;
  const spot = state.filteredSpots.find((s) => s.id === spotId);
  if (spot) {
    osmMap.focusSpot(spot, state.userLoc, true);
  }
  document.querySelectorAll('.cj-spot-card').forEach((c) => {
    c.classList.toggle('is-selected', c.dataset.spotId === spotId);
  });
  updateSelectedCameraBanner();
}

function applyStrictQueryAndRender() {
  if (!state.userLoc) return;
  state.filteredSpots = rankAndFilterStrictDatabase(state.rawSpots, state.userLoc, {
    searchText: state.searchText,
    zone: state.zoneFilter,
    modeFilter: state.modeFilter,
    onlyAvailable: state.onlyAvailable,
  });

  if (
    state.filteredSpots.length > 0 &&
    !state.filteredSpots.some((s) => s.id === state.selectedSpotId)
  ) {
    state.selectedSpotId = state.filteredSpots[0].id;
  }

  osmMap.renderDatabaseSpots(state.filteredSpots, state.userLoc, null);
  renderSpotCards();
  updateSelectedCameraBanner();
}

async function loadStrictDatabase() {
  const { spots, sourceLabel } = await loadDatabase(PAGE_MODE);
  state.rawSpots = spots;
  const badge = document.getElementById('dbSourceBadge');
  if (badge) badge.textContent = `Source: ${sourceLabel} (${spots.length} zones)`;
  applyStrictQueryAndRender();
}

function updateGpsBanner(loc) {
  state.userLoc = loc;
  const statusEl = document.getElementById('gpsStatusText');
  const coordsEl = document.getElementById('gpsCoordsText');
  if (statusEl) statusEl.textContent = loc.statusText;
  if (coordsEl) {
    coordsEl.textContent = `Lat: ${loc.latitude.toFixed(5)} , Lng: ${loc.longitude.toFixed(5)} (${loc.source})`;
  }
  osmMap.setUserLocation(loc.latitude, loc.longitude, loc.statusText);
}

function bindFilterAndSearchControls() {
  const searchInput = document.getElementById('parkingSearchInput');
  const nearMeBtn = document.getElementById('nearMeSearchBtn');
  const refreshBtn = document.getElementById('refreshSheetBtn');
  const recenterBtn = document.getElementById('recenterGpsBtn');
  const availChip = document.getElementById('onlyAvailableChip');

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      state.searchText = searchInput.value;
      applyStrictQueryAndRender();
    });
  }

  if (nearMeBtn) {
    nearMeBtn.addEventListener('click', async () => {
      state.searchText = 'parking areas near me';
      if (searchInput) searchInput.value = 'parking areas near me';
      const loc = await fetchDeviceLocation();
      updateGpsBanner(loc);
      applyStrictQueryAndRender();
      showToast(
        `Showing ONLY verified DB${PAGE_MODE === 'paid' ? '2' : '1'} parking areas near your location!`
      );
    });
  }

  if (refreshBtn) {
    refreshBtn.addEventListener('click', async () => {
      await loadStrictDatabase();
      showToast('Synced live Available / Not Available status from sheet!');
    });
  }

  if (recenterBtn) {
    recenterBtn.addEventListener('click', async () => {
      const loc = await fetchDeviceLocation();
      updateGpsBanner(loc);
      applyStrictQueryAndRender();
    });
  }

  document.querySelectorAll('[data-sim-zone]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hub = btn.getAttribute('data-sim-zone');
      const simLoc = getSimulatedHubLocation(hub);
      updateGpsBanner(simLoc);
      applyStrictQueryAndRender();
      showToast(`Simulated GPS moved to ${hub.toUpperCase()}, Nagpur.`);
    });
  });

  document.querySelectorAll('[data-zone]').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('[data-zone]').forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      state.zoneFilter = chip.getAttribute('data-zone') || 'ALL';
      applyStrictQueryAndRender();
    });
  });

  document.querySelectorAll('[data-mode-filter]').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('[data-mode-filter]').forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      state.modeFilter = chip.getAttribute('data-mode-filter') || 'ALL';
      applyStrictQueryAndRender();
    });
  });

  if (availChip) {
    availChip.addEventListener('click', () => {
      state.onlyAvailable = !state.onlyAvailable;
      availChip.classList.toggle('is-active', state.onlyAvailable);
      applyStrictQueryAndRender();
    });
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  initLanguageSwitcher((newLang) => {
    state.lang = newLang;
    renderSpotCards();
  });

  // 1. Auto-fetch device location immediately (Logic 2 & 3)
  const initialLoc = await fetchDeviceLocation();
  osmMap.init(initialLoc.latitude, initialLoc.longitude, (spotId) => {
    selectSpot(spotId);
    const card = document.querySelector(`.cj-spot-card[data-spot-id="${spotId}"]`);
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  updateGpsBanner(initialLoc);

  // 2. Bind search & strict filters
  bindFilterAndSearchControls();

  // 3. Load strictly DB1 (free) or DB2 (paid+free)
  await loadStrictDatabase();
  subscribeSheetUpdates((updatedDbKey) => {
    if (updatedDbKey === PAGE_MODE) {
      loadStrictDatabase();
    }
  });

  // 4. Initialize Camera & Persistent Photo Gallery
  const responsibilityText =
    PAGE_MODE === 'paid' ? 'You parked, our responsibility' : 'You parked, your responsibility';
  const cameraCtrl = new VehicleCameraController({
    pageMode: PAGE_MODE,
    responsibilityText,
    getContext: () => ({
      userLoc: state.userLoc,
      selectedSpot:
        state.filteredSpots.find((s) => s.id === state.selectedSpotId) || state.filteredSpots[0],
    }),
  });
  cameraCtrl.init();
});
