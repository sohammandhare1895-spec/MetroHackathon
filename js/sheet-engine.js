/**
 * ChakkaJaam - Excel (.xlsx) & Google Sheets CSV Database Engine
 * Strictly loads DB1 (free) or DB2 (paid+free) with live Availability sync.
 */

const STORAGE_KEYS = {
  FREE_SHEET_URL: 'cj_free_google_sheet_csv_url',
  PAID_SHEET_URL: 'cj_paid_google_sheet_csv_url',
  FREE_CUSTOM_ROWS: 'cj_free_uploaded_rows',
  PAID_CUSTOM_ROWS: 'cj_paid_uploaded_rows',
  AVAIL_OVERRIDES: 'cj_availability_overrides',
};

const DB_FILES = {
  free: {
    xlsx: 'data/nagpur_free_parking.xlsx',
    csv: 'data/nagpur_free_parking.csv',
    urlKey: STORAGE_KEYS.FREE_SHEET_URL,
    customKey: STORAGE_KEYS.FREE_CUSTOM_ROWS,
  },
  paid: {
    xlsx: 'data/nagpur_paid_free_parking.xlsx',
    csv: 'data/nagpur_paid_free_parking.csv',
    urlKey: STORAGE_KEYS.PAID_SHEET_URL,
    customKey: STORAGE_KEYS.PAID_CUSTOM_ROWS,
  },
};

export function normalizeAvailability(raw) {
  const val = String(raw || '').trim().toLowerCase();
  if (val === 'available' || val === 'yes' || val === 'open' || val === '1' || val === 'true') {
    return 'Available';
  }
  return 'Not Available';
}

function parseCsvText(csvText) {
  const lines = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i += 1) {
    const ch = csvText[i];
    const next = csvText[i + 1];
    if (ch === '"') {
      if (inQuotes && next === '"') {
        cell += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      row.push(cell.trim());
      cell = '';
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && next === '\n') i += 1;
      row.push(cell.trim());
      if (row.some((v) => v.length > 0)) lines.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((v) => v.length > 0)) lines.push(row);
  }

  if (lines.length < 2) return [];
  const headers = lines[0].map((h) => h.trim().toLowerCase());
  return lines.slice(1).map((vals) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = vals[idx] ?? '';
    });
    return obj;
  });
}

function mapRawRowToSpot(raw) {
  const get = (...keys) => {
    for (const k of keys) {
      if (raw[k] !== undefined && raw[k] !== '') return raw[k];
      const lower = k.toLowerCase();
      if (raw[lower] !== undefined && raw[lower] !== '') return raw[lower];
    }
    return '';
  };

  const lat = parseFloat(get('latitude', 'lat'));
  const lng = parseFloat(get('longitude', 'lng', 'lon'));
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  const modeRaw = String(get('mode', 'type') || 'FREE').trim().toUpperCase();
  return {
    id: String(get('id', 'spot_id') || `CJ-${Math.random().toString(36).slice(2, 7)}`),
    name: String(get('name', 'parking_name', 'area')),
    zone: String(get('zone', 'locality', 'area_zone') || 'Nagpur'),
    mainStreetRelieved: String(get('main_street_relieved', 'main_street') || 'Nagpur Main Road'),
    sideLaneAddress: String(get('side_lane_address', 'address') || ''),
    latitude: lat,
    longitude: lng,
    mode: modeRaw === 'PAID' ? 'PAID' : 'FREE',
    availability: normalizeAvailability(get('availability', 'status')),
    capacity2W: parseInt(get('capacity_2w', 'two_wheeler') || '25', 10) || 25,
    capacity4W: parseInt(get('capacity_4w', 'four_wheeler') || '10', 10) || 10,
    securityGuard: String(get('security_guard', 'guard') || 'No Guard (Public NMC Lane)'),
    hourlyRateInr: parseFloat(get('hourly_rate_inr', 'rate', 'price') || '0') || 0,
    distanceFromMainMeters: parseInt(get('distance_from_main_m') || '45', 10) || 45,
    lighting: String(get('lighting') || 'Streetlights'),
    landmark: String(get('landmark') || ''),
    notesEn: String(get('notes_en', 'notes') || ''),
    notesMr: String(get('notes_mr') || get('notes_en', 'notes') || ''),
    notesHi: String(get('notes_hi') || get('notes_en', 'notes') || ''),
  };
}

export function getAvailabilityOverrides() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.AVAIL_OVERRIDES) || '{}');
  } catch {
    return {};
  }
}

export function setAvailabilityOverride(dbKey, spotId, status) {
  const all = getAvailabilityOverrides();
  if (!all[dbKey]) all[dbKey] = {};
  all[dbKey][spotId] = normalizeAvailability(status);
  localStorage.setItem(STORAGE_KEYS.AVAIL_OVERRIDES, JSON.stringify(all));
  broadcastSheetUpdate(dbKey);
}

export function resetAllOverrides() {
  localStorage.removeItem(STORAGE_KEYS.AVAIL_OVERRIDES);
  localStorage.removeItem(STORAGE_KEYS.FREE_CUSTOM_ROWS);
  localStorage.removeItem(STORAGE_KEYS.PAID_CUSTOM_ROWS);
  broadcastSheetUpdate('free');
  broadcastSheetUpdate('paid');
}

export function getGoogleSheetUrls() {
  return {
    free: localStorage.getItem(STORAGE_KEYS.FREE_SHEET_URL) || '',
    paid: localStorage.getItem(STORAGE_KEYS.PAID_SHEET_URL) || '',
  };
}

export function saveGoogleSheetUrls(freeUrl, paidUrl) {
  if (freeUrl !== undefined) {
    if (freeUrl.trim()) localStorage.setItem(STORAGE_KEYS.FREE_SHEET_URL, freeUrl.trim());
    else localStorage.removeItem(STORAGE_KEYS.FREE_SHEET_URL);
  }
  if (paidUrl !== undefined) {
    if (paidUrl.trim()) localStorage.setItem(STORAGE_KEYS.PAID_SHEET_URL, paidUrl.trim());
    else localStorage.removeItem(STORAGE_KEYS.PAID_SHEET_URL);
  }
  broadcastSheetUpdate('free');
  broadcastSheetUpdate('paid');
}

export function saveUploadedRows(dbKey, spots) {
  const cfg = DB_FILES[dbKey];
  if (!cfg) return;
  localStorage.setItem(cfg.customKey, JSON.stringify(spots));
  broadcastSheetUpdate(dbKey);
}

export function parseWorkbookArrayBuffer(buffer) {
  if (typeof window.XLSX === 'undefined') {
    throw new Error('SheetJS XLSX library unavailable');
  }
  const wb = window.XLSX.read(buffer, { type: 'array' });
  const firstSheet = wb.SheetNames[0];
  const rawRows = window.XLSX.utils.sheet_to_json(wb.Sheets[firstSheet], { defval: '' });
  return rawRows.map(mapRawRowToSpot).filter(Boolean);
}

export function exportSpotsToXlsx(spots, filename) {
  if (typeof window.XLSX === 'undefined') {
    throw new Error('SheetJS library not loaded');
  }
  const rows = spots.map((s) => ({
    id: s.id,
    name: s.name,
    zone: s.zone,
    main_street_relieved: s.mainStreetRelieved,
    side_lane_address: s.sideLaneAddress,
    latitude: s.latitude,
    longitude: s.longitude,
    mode: s.mode,
    availability: s.availability,
    capacity_2w: s.capacity2W,
    capacity_4w: s.capacity4W,
    security_guard: s.securityGuard,
    hourly_rate_inr: s.hourlyRateInr,
    distance_from_main_m: s.distanceFromMainMeters,
    lighting: s.lighting,
    landmark: s.landmark,
    notes_en: s.notesEn,
    notes_mr: s.notesMr,
    notes_hi: s.notesHi,
  }));
  const ws = window.XLSX.utils.json_to_sheet(rows);
  const wb = window.XLSX.utils.book_new();
  window.XLSX.utils.book_append_sheet(wb, ws, 'ChakkaJaam_Parking');
  window.XLSX.writeFile(wb, filename);
}

export function broadcastSheetUpdate(dbKey) {
  try {
    const bc = new BroadcastChannel('chakkajaam_sheet_sync');
    bc.postMessage({ type: 'SHEET_UPDATED', dbKey, at: Date.now() });
    bc.close();
  } catch {
    // BroadcastChannel optional
  }
}

export function subscribeSheetUpdates(callback) {
  try {
    const bc = new BroadcastChannel('chakkajaam_sheet_sync');
    bc.onmessage = (ev) => {
      if (ev.data && ev.data.type === 'SHEET_UPDATED') callback(ev.data.dbKey);
    };
    return () => bc.close();
  } catch {
    return () => {};
  }
}

/**
 * Loads strictly Database 1 ('free') or Database 2 ('paid').
 * Priority:
 *  1. Uploaded custom Excel rows in localStorage (if operator uploaded one)
 *  2. Connected Google Sheet Published CSV URL (if configured)
 *  3. Built-in .xlsx Excel workbook in data/ (via SheetJS)
 *  4. Built-in .csv mirror in data/
 */
export async function loadDatabase(dbKey) {
  const cfg = DB_FILES[dbKey];
  if (!cfg) throw new Error(`Unknown DB key: ${dbKey}`);

  let spots = [];
  let sourceLabel = '';

  const uploadedRaw = localStorage.getItem(cfg.customKey);
  if (uploadedRaw) {
    try {
      const parsed = JSON.parse(uploadedRaw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        spots = parsed;
        sourceLabel = 'Custom Uploaded Excel (.xlsx)';
      }
    } catch {
      // fall through
    }
  }

  const sheetUrl = localStorage.getItem(cfg.urlKey);
  if (spots.length === 0 && sheetUrl) {
    try {
      const res = await fetch(sheetUrl, { cache: 'no-store' });
      if (res.ok) {
        const text = await res.text();
        const rows = parseCsvText(text).map(mapRawRowToSpot).filter(Boolean);
        if (rows.length > 0) {
          spots = rows;
          sourceLabel = 'Live Google Sheet CSV';
        }
      }
    } catch {
      // fallback to local excel/csv
    }
  }

  if (spots.length === 0 && typeof window.XLSX !== 'undefined') {
    try {
      const res = await fetch(cfg.xlsx, { cache: 'no-store' });
      if (res.ok) {
        const buf = await res.arrayBuffer();
        const parsed = parseWorkbookArrayBuffer(buf);
        if (parsed.length > 0) {
          spots = parsed;
          sourceLabel = `Excel Workbook (${cfg.xlsx})`;
        }
      }
    } catch {
      // fallback to csv
    }
  }

  if (spots.length === 0) {
    const res = await fetch(cfg.csv, { cache: 'no-store' });
    const text = await res.text();
    spots = parseCsvText(text).map(mapRawRowToSpot).filter(Boolean);
    sourceLabel = `Sheet Database (${cfg.csv})`;
  }

  // Apply real-time Availability overrides (Available / Not Available)
  const overrides = getAvailabilityOverrides()[dbKey] || {};
  spots = spots.map((spot) => ({
    ...spot,
    availability: overrides[spot.id] ? normalizeAvailability(overrides[spot.id]) : spot.availability,
  }));

  return { spots, sourceLabel };
}
