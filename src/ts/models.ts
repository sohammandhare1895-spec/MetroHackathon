/**
 * ChakkaJaam - Core Domain Models & Strict Database Contracts
 * Nagpur Hidden Side-Lane Smart Parking Grid
 */

export type ParkingMode = 'FREE' | 'PAID';
export type PageMode = 'free' | 'paid';
export type AvailabilityStatus = 'Available' | 'Not Available';
export type LanguageCode = 'en' | 'mr' | 'hi';

export interface GeoCoordinate {
  latitude: number;
  longitude: number;
  accuracyMeters?: number;
  source: 'device-gps' | 'simulated-nagpur' | 'default-nagpur';
  timestamp: number;
}

export interface ParkingSpot {
  id: string;
  name: string;
  zone: string;
  mainStreetRelieved: string;
  sideLaneAddress: string;
  latitude: number;
  longitude: number;
  mode: ParkingMode;
  availability: AvailabilityStatus;
  capacity2W: number;
  capacity4W: number;
  securityGuard: string;
  hourlyRateInr: number;
  distanceFromMainMeters: number;
  lighting: string;
  landmark: string;
  notesEn: string;
  notesMr: string;
  notesHi: string;
  distanceFromUserMeters?: number;
  walkMinutesFromUser?: number;
}

export interface SheetSyncConfig {
  freeSheetCsvUrl: string;
  paidSheetCsvUrl: string;
  lastSyncedIso: string | null;
  sourceKind: 'local-xlsx' | 'local-csv' | 'google-sheet-csv' | 'uploaded-xlsx';
}

export interface GalleryCapture {
  id: string;
  pageMode: PageMode;
  dataUrl: string;
  capturedAtIso: string;
  latitude: number | null;
  longitude: number | null;
  spotId: string | null;
  spotName: string;
  vehicleLabel: string;
  responsibilityStatement: string;
}

export interface CongestionMetricSnapshot {
  totalVerifiedSideLaneSpots: number;
  availableSpotsCount: number;
  relievedMainStreets: number;
  estimatedSearchTimeSavedMin: number;
  carsDivertedFromKerbs: number;
}
