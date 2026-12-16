/**
 * ChakkaJaam - WebRTC Camera HUD, Canvas Watermarker & IndexedDB Photo Gallery
 */

import { showToast } from './types.js';

const DB_NAME = 'ChakkaJaamGalleryDB';
const STORE_NAME = 'vehicle_photos';
const DB_VERSION = 1;

function openGalleryDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('pageMode', 'pageMode', { unique: false });
        store.createIndex('capturedAtIso', 'capturedAtIso', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function savePhotoRecord(record) {
  const db = await openGalleryDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getPhotoRecords(pageMode = null) {
  const db = await openGalleryDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => {
      const list = (req.result || []).filter((item) => !pageMode || item.pageMode === pageMode);
      list.sort((a, b) => b.capturedAtIso.localeCompare(a.capturedAtIso));
      resolve(list);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function deletePhotoRecord(id) {
  const db = await openGalleryDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export class VehicleCameraController {
  constructor(options) {
    this.pageMode = options.pageMode;
    this.responsibilityText = options.responsibilityText;
    this.getContext = options.getContext; // () => ({ userLoc, selectedSpot })

    this.videoEl = document.getElementById('cameraVideo');
    this.placeholderEl = document.getElementById('cameraPlaceholder');
    this.canvasEl = document.getElementById('watermarkCanvas');
    this.openBtn = document.getElementById('openCameraBtn');
    this.captureBtn = document.getElementById('capturePhotoBtn');
    this.switchBtn = document.getElementById('switchCameraBtn');
    this.nativeInput = document.getElementById('nativeCameraInput');
    this.noteInput = document.getElementById('vehicleNoteInput');
    this.galleryGrid = document.getElementById('photoGalleryGrid');
    this.galleryCount = document.getElementById('galleryCount');

    this.modalEl = document.getElementById('photoModal');
    this.modalImg = document.getElementById('modalImage');
    this.modalTitle = document.getElementById('modalTitle');
    this.modalMeta = document.getElementById('modalMeta');
    this.modalDownloadBtn = document.getElementById('modalDownloadBtn');
    this.closeModalBtn = document.getElementById('closeModalBtn');

    this.stream = null;
    this.facingMode = 'environment';
  }

  init() {
    if (this.openBtn) {
      this.openBtn.addEventListener('click', () => this.toggleCamera());
    }
    if (this.captureBtn) {
      this.captureBtn.addEventListener('click', () => this.captureFromVideo());
    }
    if (this.switchBtn) {
      this.switchBtn.addEventListener('click', () => this.flipCamera());
    }
    if (this.nativeInput) {
      this.nativeInput.addEventListener('change', (e) => this.handleNativeFile(e));
    }
    if (this.closeModalBtn && this.modalEl) {
      this.closeModalBtn.addEventListener('click', () => this.modalEl.classList.remove('is-open'));
      this.modalEl.addEventListener('click', (e) => {
        if (e.target === this.modalEl) this.modalEl.classList.remove('is-open');
      });
    }

    this.renderGallery();
  }

  async toggleCamera() {
    if (this.stream) {
      this.stopStream();
      return;
    }
    await this.startStream();
  }

  async startStream() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast('Live camera not supported here — use Native Camera / Upload button.', 'warn');
      return;
    }
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: this.facingMode }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      this.videoEl.srcObject = this.stream;
      this.videoEl.classList.add('is-live');
      if (this.placeholderEl) this.placeholderEl.style.display = 'none';
      this.openBtn.textContent = '⏹ Stop Camera';
      this.captureBtn.disabled = false;
      this.switchBtn.disabled = false;
      showToast('Camera ready! Point at your parked vehicle & click Capture.');
    } catch (err) {
      showToast(`Camera access blocked (${err.message}). Use Native Camera / Upload instead.`, 'warn');
    }
  }

  stopStream() {
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    this.videoEl.srcObject = null;
    this.videoEl.classList.remove('is-live');
    if (this.placeholderEl) this.placeholderEl.style.display = 'block';
    this.openBtn.textContent = '📷 Open Live Camera';
    this.captureBtn.disabled = true;
    this.switchBtn.disabled = true;
  }

  async flipCamera() {
    this.facingMode = this.facingMode === 'environment' ? 'user' : 'environment';
    if (this.stream) {
      this.stopStream();
      await this.startStream();
    }
  }

  drawWatermarkedDataUrl(sourceEl, sourceWidth, sourceHeight) {
    const maxW = 1200;
    const scale = sourceWidth > maxW ? maxW / sourceWidth : 1;
    const w = Math.round(sourceWidth * scale);
    const h = Math.round(sourceHeight * scale);

    this.canvasEl.width = w;
    this.canvasEl.height = h;
    const ctx = this.canvasEl.getContext('2d');
    ctx.drawImage(sourceEl, 0, 0, w, h);

    // Bottom civic proof watermark bar
    const barH = Math.max(76, Math.round(h * 0.16));
    ctx.fillStyle = 'rgba(5, 8, 17, 0.84)';
    ctx.fillRect(0, h - barH, w, barH);

    ctx.fillStyle = this.pageMode === 'paid' ? '#fbbf24' : '#34d399';
    ctx.fillRect(0, h - barH, 8, barH);

    const { userLoc, selectedSpot } = this.getContext();
    const laneName = selectedSpot ? selectedSpot.name : 'Nagpur Side-Lane Spot';
    const note = (this.noteInput?.value || '').trim();
    const nowStr = new Date().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    const gpsStr = userLoc
      ? `${userLoc.latitude.toFixed(5)}, ${userLoc.longitude.toFixed(5)}`
      : 'Nagpur GPS';

    ctx.fillStyle = '#f8fafc';
    ctx.font = `bold ${Math.max(15, Math.round(w * 0.022))}px sans-serif`;
    ctx.fillText(
      `ChakkaJaam [${this.pageMode.toUpperCase()}] • ${laneName}`,
      20,
      h - barH + Math.round(barH * 0.36)
    );

    ctx.fillStyle = '#cbd5e1';
    ctx.font = `${Math.max(12, Math.round(w * 0.017))}px monospace`;
    ctx.fillText(
      `${nowStr} • GPS: ${gpsStr}${note ? ` • ${note}` : ''}`,
      20,
      h - barH + Math.round(barH * 0.65)
    );

    ctx.fillStyle = this.pageMode === 'paid' ? '#fde68a' : '#6ee7b7';
    ctx.font = `bold ${Math.max(11, Math.round(w * 0.015))}px sans-serif`;
    ctx.fillText(this.responsibilityText, 20, h - barH + Math.round(barH * 0.88));

    return this.canvasEl.toDataURL('image/jpeg', 0.86);
  }

  async captureFromVideo() {
    if (!this.videoEl || !this.videoEl.videoWidth) return;
    const dataUrl = this.drawWatermarkedDataUrl(
      this.videoEl,
      this.videoEl.videoWidth,
      this.videoEl.videoHeight
    );
    await this.persistAndRefresh(dataUrl);
  }

  handleNativeFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = async () => {
        const dataUrl = this.drawWatermarkedDataUrl(img, img.naturalWidth, img.naturalHeight);
        await this.persistAndRefresh(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  }

  async persistAndRefresh(dataUrl) {
    const { userLoc, selectedSpot } = this.getContext();
    const record = {
      id: `CJ-IMG-${Date.now()}`,
      pageMode: this.pageMode,
      dataUrl,
      capturedAtIso: new Date().toISOString(),
      latitude: userLoc ? userLoc.latitude : null,
      longitude: userLoc ? userLoc.longitude : null,
      spotId: selectedSpot ? selectedSpot.id : null,
      spotName: selectedSpot ? selectedSpot.name : 'Nagpur Side-Lane Spot',
      vehicleLabel: (this.noteInput?.value || '').trim() || 'Parked Vehicle',
      responsibilityStatement: this.responsibilityText,
    };

    await savePhotoRecord(record);
    showToast('Photo saved to your ChakkaJaam Gallery!');
    await this.renderGallery();
  }

  async renderGallery() {
    const items = await getPhotoRecords(this.pageMode);
    if (this.galleryCount) this.galleryCount.textContent = String(items.length);
    if (!this.galleryGrid) return;

    if (items.length === 0) {
      this.galleryGrid.innerHTML = `
        <div style="grid-column:1/-1;padding:1.4rem;border:1px dashed rgba(148,163,184,0.25);border-radius:14px;color:var(--cj-text-muted);text-align:center;">
          No vehicle photos captured yet in ${this.pageMode.toUpperCase()} mode. Snap a photo to remember your lane &amp; keep timestamped proof!
        </div>
      `;
      return;
    }

    this.galleryGrid.innerHTML = '';
    items.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'cj-photo-card';
      const niceDate = new Date(item.capturedAtIso).toLocaleString('en-IN', {
        dateStyle: 'short',
        timeStyle: 'short',
      });
      card.innerHTML = `
        <img src="${item.dataUrl}" alt="${item.spotName}" />
        <div class="cj-photo-card__body">
          <strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${item.spotName}</strong>
          <span style="color:var(--cj-text-muted);">${niceDate}</span>
          <span style="color:var(--cj-cyan-gps);">${item.vehicleLabel}</span>
          <div class="cj-photo-card__actions">
            <a class="cj-btn cj-btn--sm" style="flex:1;" href="${item.dataUrl}" download="${item.id}.jpg">⬇ Save</a>
            <button class="cj-btn cj-btn--sm" data-del-id="${item.id}" type="button">🗑</button>
          </div>
        </div>
      `;

      card.querySelector('img').addEventListener('click', () => {
        this.modalImg.src = item.dataUrl;
        this.modalTitle.textContent = `${item.spotName} — ${item.vehicleLabel}`;
        this.modalMeta.textContent = `${niceDate} • ${item.responsibilityStatement}`;
        this.modalDownloadBtn.href = item.dataUrl;
        this.modalDownloadBtn.download = `${item.id}.jpg`;
        this.modalEl.classList.add('is-open');
      });

      card.querySelector('[data-del-id]').addEventListener('click', async () => {
        await deletePhotoRecord(item.id);
        showToast('Photo removed from gallery.', 'warn');
        this.renderGallery();
      });

      this.galleryGrid.appendChild(card);
    });
  }
}
