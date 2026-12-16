/**
 * ChakkaJaam - Live Sheet Availability & Excel Workbook Console
 */

import { showToast } from './types.js';
import {
  exportSpotsToXlsx,
  loadDatabase,
  parseWorkbookArrayBuffer,
  resetAllOverrides,
  saveUploadedRows,
  setAvailabilityOverride,
} from './sheet-engine.js';

let activeDb = 'free';
let currentSpots = [];

async function renderTable() {
  const tbody = document.getElementById('operatorTableBody');
  const { spots, sourceLabel } = await loadDatabase(activeDb);
  currentSpots = spots;

  if (!tbody) return;
  tbody.innerHTML = '';

  spots.forEach((spot) => {
    const isAvail = spot.availability === 'Available';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><code>${spot.id}</code></td>
      <td>
        <strong>${spot.name}</strong><br/>
        <small style="color:var(--cj-text-muted);">${spot.sideLaneAddress}</small>
      </td>
      <td>${spot.zone}</td>
      <td>${spot.mainStreetRelieved}</td>
      <td>
        <span class="cj-status-badge ${spot.mode === 'PAID' ? 'cj-status-badge--paid' : 'cj-status-badge--free'}">
          ${spot.mode}
        </span>
      </td>
      <td>${spot.mode === 'PAID' ? `₹${spot.hourlyRateInr}/hr • ${spot.securityGuard}` : '₹0 • Free Lane'}</td>
      <td>
        <button class="cj-btn cj-btn--sm ${isAvail ? 'cj-btn--emerald' : 'cj-btn--ghost'}" data-toggle-id="${spot.id}" type="button">
          ${isAvail ? '✔ Available (Click to Mark Full)' : '✕ Not Available (Click to Open)'}
        </button>
      </td>
    `;

    tr.querySelector('[data-toggle-id]').addEventListener('click', async () => {
      const nextStatus = isAvail ? 'Not Available' : 'Available';
      setAvailabilityOverride(activeDb, spot.id, nextStatus);
      showToast(`${spot.name} marked as ${nextStatus} (${sourceLabel})`);
      await renderTable();
    });

    tbody.appendChild(tr);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const tab1 = document.getElementById('tabDb1Btn');
  const tab2 = document.getElementById('tabDb2Btn');
  const uploadInput = document.getElementById('excelUploadInput');
  const exportBtn = document.getElementById('exportExcelBtn');
  const resetBtn = document.getElementById('resetDbOverridesBtn');

  tab1?.addEventListener('click', () => {
    activeDb = 'free';
    tab1.className = 'cj-btn cj-btn--emerald cj-btn--sm';
    tab2.className = 'cj-btn cj-btn--ghost cj-btn--sm';
    renderTable();
  });

  tab2?.addEventListener('click', () => {
    activeDb = 'paid';
    tab2.className = 'cj-btn cj-btn--amber cj-btn--sm';
    tab1.className = 'cj-btn cj-btn--ghost cj-btn--sm';
    renderTable();
  });

  uploadInput?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const parsed = parseWorkbookArrayBuffer(buf);
      if (parsed.length === 0) {
        showToast('No valid parking rows found in uploaded spreadsheet.', 'warn');
        return;
      }
      saveUploadedRows(activeDb, parsed);
      showToast(`Imported ${parsed.length} rows into ${activeDb.toUpperCase()} database!`);
      await renderTable();
    } catch (err) {
      showToast(`Excel import error: ${err.message}`, 'warn');
    }
    e.target.value = '';
  });

  exportBtn?.addEventListener('click', () => {
    const filename =
      activeDb === 'paid' ? 'nagpur_paid_free_parking_updated.xlsx' : 'nagpur_free_parking_updated.xlsx';
    exportSpotsToXlsx(currentSpots, filename);
    showToast(`Exported ${filename}`);
  });

  resetBtn?.addEventListener('click', () => {
    resetAllOverrides();
    showToast('All live overrides reset to built-in Nagpur Excel files.');
    renderTable();
  });

  renderTable();
});
