/**
 * ChakkaJaam - Landing Page Orchestrator (Logic 1: No Login, FREE & PAID Mode Bars)
 */

import {
  CORRIDOR_SIMULATIONS,
  initLanguageSwitcher,
  showToast,
} from './types.js';
import {
  getGoogleSheetUrls,
  loadDatabase,
  saveGoogleSheetUrls,
  subscribeSheetUpdates,
} from './sheet-engine.js';
import { getPhotoRecords } from './camera-gallery.js';

function renderCorridorComparison(key) {
  const data = CORRIDOR_SIMULATIONS[key] || CORRIDOR_SIMULATIONS.sitabuldi;
  const grid = document.getElementById('corridorCompareGrid');
  if (!grid) return;

  grid.innerHTML = `
    <div class="cj-compare-box cj-compare-box--problem">
      <div class="cj-status-badge cj-status-badge--full" style="margin-bottom:0.6rem;">BEFORE • MAIN STREET CHOKE</div>
      <h3 style="margin-bottom:0.35rem;">${data.mainStreetName}</h3>
      <p style="font-size:0.88rem;color:var(--cj-text-muted);">
        Drivers keep circling &amp; double-parking along the main kerb because side lanes are invisible.
      </p>
      <div class="cj-meter">
        <div class="cj-meter__fill" style="width:${data.kerbCongestionPct}%;background:linear-gradient(90deg,#ef4444,#f97316);"></div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:0.84rem;">
        <span>Kerb Congestion: <strong>${data.kerbCongestionPct}% Choked</strong></span>
        <span>Avg Search: <strong>${data.searchTimeBeforeMin} min</strong></span>
      </div>
    </div>

    <div class="cj-compare-box cj-compare-box--solution">
      <div class="cj-status-badge cj-status-badge--available" style="margin-bottom:0.6rem;">AFTER CHAKKAJAAM • SIDE-LANE RELIEF</div>
      <h3 style="margin-bottom:0.35rem;">${data.sideLaneName}</h3>
      <p style="font-size:0.88rem;color:var(--cj-text-muted);">
        ${data.summary}
      </p>
      <div class="cj-meter">
        <div class="cj-meter__fill" style="width:${data.sideLaneEmptyPct}%;background:linear-gradient(90deg,#10b981,#06b6d4);"></div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:0.84rem;flex-wrap:wrap;gap:0.4rem;">
        <span>Diverted: <strong>${data.carsDiverted} Cars + ${data.twoWheelersDiverted} 2W</strong></span>
        <span>New Search Time: <strong style="color:var(--cj-free-emerald-bright);">${data.searchTimeAfterMin} min</strong></span>
      </div>
    </div>
  `;
}

async function refreshLandingStats() {
  try {
    const [db1, db2, photos] = await Promise.all([
      loadDatabase('free'),
      loadDatabase('paid'),
      getPhotoRecords().catch(() => []),
    ]);

    const freeAvail = db1.spots.filter((s) => s.availability === 'Available').length;
    const paidAvail = db2.spots.filter((s) => s.availability === 'Available').length;

    const freeBadge = document.getElementById('landingFreeCount');
    const paidBadge = document.getElementById('landingPaidCount');
    if (freeBadge) freeBadge.textContent = `${freeAvail} / ${db1.spots.length} Available`;
    if (paidBadge) paidBadge.textContent = `${paidAvail} / ${db2.spots.length} Available`;

    const uniqueSpots = new Map();
    [...db1.spots, ...db2.spots].forEach((s) => uniqueSpots.set(s.id, s));
    const totalCap = Array.from(uniqueSpots.values()).reduce(
      (sum, s) => sum + s.capacity2W + s.capacity4W,
      0
    );

    const kpiSpots = document.getElementById('kpiTotalSpots');
    const kpiCap = document.getElementById('kpiTotalCapacity');
    const kpiPhotos = document.getElementById('kpiGalleryCount');
    if (kpiSpots) kpiSpots.textContent = String(uniqueSpots.size);
    if (kpiCap) kpiCap.textContent = `${totalCap}+`;
    if (kpiPhotos) kpiPhotos.textContent = String(photos.length);
  } catch (err) {
    showToast(`Could not load sheet metrics: ${err.message}`, 'warn');
  }
}

function initLandingSheetConnector() {
  const freeInput = document.getElementById('landingFreeSheetUrl');
  const paidInput = document.getElementById('landingPaidSheetUrl');
  const saveBtn = document.getElementById('saveLandingSheetUrlsBtn');
  const resetBtn = document.getElementById('resetLandingSheetUrlsBtn');

  const urls = getGoogleSheetUrls();
  if (freeInput) freeInput.value = urls.free;
  if (paidInput) paidInput.value = urls.paid;

  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      saveGoogleSheetUrls(freeInput?.value || '', paidInput?.value || '');
      showToast('Google Sheet CSV links saved & synced!');
      refreshLandingStats();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      saveGoogleSheetUrls('', '');
      if (freeInput) freeInput.value = '';
      if (paidInput) paidInput.value = '';
      showToast('Switched back to built-in Nagpur Excel (.xlsx) databases.');
      refreshLandingStats();
    });
  }
}

function registerPwaWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initLanguageSwitcher();
  renderCorridorComparison('sitabuldi');

  document.querySelectorAll('#corridorTabs .cj-corridor-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#corridorTabs .cj-corridor-tab').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderCorridorComparison(btn.getAttribute('data-corridor'));
    });
  });

  initLandingSheetConnector();
  refreshLandingStats();
  subscribeSheetUpdates(() => refreshLandingStats());
  registerPwaWorker();
});
