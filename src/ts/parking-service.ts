import type {
  AvailabilityStatus,
  CongestionMetricSnapshot,
  GeoCoordinate,
  PageMode,
  ParkingSpot,
} from './models';

/**
 * Strict Database-Only Query & Ranking Service.
 * Ensures ONLY verified rows from DB1 (Free Excel/Sheet) or DB2 (Paid+Free Excel/Sheet)
 * are ever returned to the map and search results.
 */
export class ParkingDatabaseService {
  private static readonly EARTH_RADIUS_METERS = 6371000;

  public static haversineMeters(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const toRad = (deg: number): number => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(this.EARTH_RADIUS_METERS * c);
  }

  public static normalizeAvailability(raw: string | undefined): AvailabilityStatus {
    const cleaned = (raw ?? '').trim().toLowerCase();
    if (
      cleaned === 'available' ||
      cleaned === 'yes' ||
      cleaned === 'open' ||
      cleaned === 'free' ||
      cleaned === '1'
    ) {
      return 'Available';
    }
    return 'Not Available';
  }

  public static queryStrictSpots(
    databaseSpots: readonly ParkingSpot[],
    userLocation: GeoCoordinate,
    options: {
      searchText?: string;
      zoneFilter?: string;
      modeFilter?: 'ALL' | 'FREE' | 'PAID';
      onlyAvailable?: boolean;
      maxRadiusMeters?: number;
    } = {}
  ): ParkingSpot[] {
    const query = (options.searchText ?? '').trim().toLowerCase();
    const zone = (options.zoneFilter ?? 'ALL').trim().toLowerCase();
    const modeFilter = options.modeFilter ?? 'ALL';

    const enriched = databaseSpots
      .map((spot): ParkingSpot => {
        const distanceFromUserMeters = this.haversineMeters(
          userLocation.latitude,
          userLocation.longitude,
          spot.latitude,
          spot.longitude
        );
        return {
          ...spot,
          distanceFromUserMeters,
          walkMinutesFromUser: Math.max(1, Math.round(distanceFromUserMeters / 75)),
        };
      })
      .filter((spot) => {
        if (options.onlyAvailable && spot.availability !== 'Available') {
          return false;
        }
        if (modeFilter !== 'ALL' && spot.mode !== modeFilter) {
          return false;
        }
        if (zone !== 'all' && spot.zone.toLowerCase() !== zone) {
          return false;
        }
        if (
          options.maxRadiusMeters &&
          (spot.distanceFromUserMeters ?? Infinity) > options.maxRadiusMeters
        ) {
          return false;
        }
        if (!query || query.includes('near me') || query.includes('parking')) {
          return true;
        }
        const haystack = [
          spot.name,
          spot.zone,
          spot.mainStreetRelieved,
          spot.sideLaneAddress,
          spot.landmark,
          spot.securityGuard,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(query);
      });

    enriched.sort((a, b) => {
      if (a.availability !== b.availability) {
        return a.availability === 'Available' ? -1 : 1;
      }
      return (a.distanceFromUserMeters ?? 0) - (b.distanceFromUserMeters ?? 0);
    });

    return enriched;
  }

  public static computeCongestionMetrics(
    spots: readonly ParkingSpot[],
    mode: PageMode
  ): CongestionMetricSnapshot {
    const available = spots.filter((s) => s.availability === 'Available');
    const uniqueMainStreets = new Set(spots.map((s) => s.mainStreetRelieved));
    const total2W4W = available.reduce(
      (sum, s) => sum + s.capacity2W + s.capacity4W,
      0
    );
    return {
      totalVerifiedSideLaneSpots: spots.length,
      availableSpotsCount: available.length,
      relievedMainStreets: uniqueMainStreets.size,
      estimatedSearchTimeSavedMin: mode === 'paid' ? 12 : 10,
      carsDivertedFromKerbs: Math.round(total2W4W * 0.62),
    };
  }
}
