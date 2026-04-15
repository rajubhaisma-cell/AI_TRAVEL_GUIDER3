import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, from } from 'rxjs';
import { catchError, delay, map, switchMap } from 'rxjs/operators';
import { Geolocation } from '@capacitor/geolocation';

// ─── Village → nearest railway city map ───────────────────────────────────────
const VILLAGE_MAP: Record<string, string> = {
  aralvaimozhi:       'Nagercoil',
  kallikulam:         'Nagercoil',
  radhapuram:         'Tirunelveli',
  colachel:           'Nagercoil',
  thisayanvilai:      'Tirunelveli',
  valliyur:           'Tirunelveli',
  sankarankovil:      'Tirunelveli',
  tenkasi:            'Tirunelveli',
  courtallam:         'Tirunelveli',
  shenkottai:         'Tirunelveli',
  pavoorchatram:      'Tirunelveli',
  nanguneri:          'Tirunelveli',
  vikramasingapuram:  'Tirunelveli',
};

// ─── Terms to strip when extracting keywords from place names ─────────────────
const REMOVABLE_TERMS = [
  'Restaurant', 'Cafe', 'Hotel', 'The ', 'Shri ', 'Sri ',
  'Church', 'Temple', 'Fort', 'Beach', 'Market', 'Club',
  'Nightclub', 'Bar', 'Palace', 'Museum', 'Gallery',
];

const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org';
const NOMINATIM_HEADERS = {
  'User-Agent': 'TravelPlannerApp/1.0 (Angular Client)',
};

@Injectable({
  providedIn: 'root',
})
export class OsmService {
  constructor(private http: HttpClient) {}

  // ══════════════════════════════════════════════════════════════════════════
  // PUBLIC API
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Forward geocode: place name → {lat, lon, display_name, …}
   * Mirrors the Flask /api/geocode multi-level fallback logic.
   */
  geocodeLocation(locationName: string, areaZone?: string): Observable<any> {
    return from(this._geocodeWithFallback(locationName, areaZone)).pipe(
      delay(100),
      map((result) => {
        if (result) {
          console.log(`✅ Geocoded: ${locationName}`, result);
          return result;
        }
        console.warn(`⚠️ No result for: ${locationName}`);
        return null;
      }),
      catchError((error) => {
        console.error(`❌ Geocoding error for "${locationName}":`, error);
        return of(null);
      })
    );
  }

  /**
   * Reverse geocode: {lat, lon} → address details (Nominatim format).
   * Mirrors the Flask /api/reverse-geocode endpoint.
   */
  reverseGeocode(lat: number, lon: number): Observable<any> {
    const params = new HttpParams()
      .set('lat', lat.toString())
      .set('lon', lon.toString())
      .set('format', 'json')
      .set('addressdetails', '1');

    return this.http
      .get(`${NOMINATIM_BASE}/reverse`, { params, headers: NOMINATIM_HEADERS })
      .pipe(
        catchError((error) => {
          console.error('Reverse geocoding error:', error);
          return of(null);
        })
      );
  }

  /**
   * Maps a small village/town name to its nearest major railway city.
   * Mirrors the Flask resolve_to_nearest_city() helper.
   */
  resolveToNearestCity(place: string): string {
    return VILLAGE_MAP[place.toLowerCase().trim()] ?? place;
  }

  searchNearbyPlaces(_lat: number, _lon: number, _radius: number = 1000): Observable<any> {
    console.warn('searchNearbyPlaces not implemented');
    return of([]);
  }

  getLocationSuggestions(_query: string): Observable<any[]> {
    console.warn('getLocationSuggestions not implemented');
    return of([]);
  }

  /**
   * Find nearby hospitals or police stations via Overpass API directly.
   */
  searchNearby(
    lat: number,
    lon: number,
    type: 'hospital' | 'police',
    radiusMetres: number = 5000
  ): Observable<any[]> {
    return this._searchNearbyOverpass(lat, lon, type, radiusMetres);
  }

  async getCurrentLocation(): Promise<{ lat: number; lon: number }> {
    const permission = await Geolocation.requestPermissions();
    if (permission.location !== 'granted') {
      throw new Error('Location permission denied');
    }
    const position = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 15000,
    });
    return {
      lat: position.coords.latitude,
      lon: position.coords.longitude,
    };
  }

  getCityFromCoordinates(lat: number, lon: number): Observable<string> {
    return this.reverseGeocode(lat, lon).pipe(
      map((result: any) => {
        if (result?.address) {
          console.log('📍 Full address data:', result.address);
          const cityName =
            result.address.city          ||
            result.address.town          ||
            result.address.municipality  ||
            result.address.village       ||
            result.address.suburb        ||
            result.address.neighbourhood ||
            result.address.county        ||
            result.address.state_district||
            result.address.state         ||
            'Unknown Location';
          console.log('✅ Detected city:', cityName);
          return cityName;
        }
        return 'Unknown Location';
      })
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // PRIVATE HELPERS  (mirrors Flask helper functions)
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Multi-level geocoding fallback — mirrors Flask geocode() route logic:
   *   Level 1: full query + area + India
   *   Level 2: query only + India (no area)
   *   Level 3: keyword-stripped query + area + India
   *   Level 4: area zone only (approximate)
   */
  private async _geocodeWithFallback(
    query: string,
    area?: string
  ): Promise<any | null> {
    // Level 1: full query with area
    let result = await this._tryGeocode(query, area, 'India');
    if (result) return result;

    // Level 2: without area
    console.log('🔄 Level 2 fallback: without area zone');
    result = await this._tryGeocode(query, undefined, 'India');
    if (result) return result;

    // Level 3: keyword extraction
    console.log('🔄 Level 3 fallback: keyword extraction');
    const keywords = this._extractKeywords(query);
    if (keywords !== query) {
      result = await this._tryGeocode(keywords, area, 'India');
      if (result) return result;
    }

    // Level 4: area zone as approximate location
    if (area) {
      console.log('🔄 Level 4 fallback: area zone as approximate');
      result = await this._tryGeocode(area, undefined, 'India');
      if (result) {
        return { ...result, approximate: true, original_query: query };
      }
    }

    console.error(`❌ All geocoding attempts failed for: ${query}`);
    return null;
  }

  /**
   * Single Nominatim search attempt — mirrors Flask try_geocode().
   */
  private _tryGeocode(
    query: string,
    area?: string,
    country?: string
  ): Promise<any | null> {
    let enhanced = query;

    if (area && !query.toLowerCase().includes(area.toLowerCase())) {
      enhanced = `${enhanced}, ${area}`;
    }
    if (country && !enhanced.toLowerCase().includes(country.toLowerCase())) {
      enhanced = `${enhanced}, ${country}`;
    }

    console.log(`  🔍 Trying: '${enhanced}'`);

    const params = new HttpParams()
      .set('q', enhanced)
      .set('format', 'json')
      .set('limit', '1')
      .set('addressdetails', '1')
      .set('countrycodes', 'in');

    return this.http
      .get<any[]>(`${NOMINATIM_BASE}/search`, {
        params,
        headers: NOMINATIM_HEADERS,
      })
      .pipe(
        map((data) => {
          if (data?.length) {
            console.log(`  ✅ Found: (${data[0].lat}, ${data[0].lon})`);
            return data[0];
          }
          console.log('  ❌ Not found');
          return null;
        }),
        catchError(() => of(null))
      )
      .toPromise();
  }

  /**
   * Strips common prefixes/suffixes to extract the core place name.
   * Mirrors Flask extract_keywords().
   */
  private _extractKeywords(query: string): string {
    let cleaned = query;
    for (const term of REMOVABLE_TERMS) {
      if (cleaned.endsWith(term)) {
        cleaned = cleaned.slice(0, -term.length).trim();
      }
      if (cleaned.startsWith(term)) {
        cleaned = cleaned.slice(term.length).trim();
      }
    }
    return cleaned || query;
  }

  /** Direct Overpass API search — unchanged from original service. */
  private _searchNearbyOverpass(
    lat: number,
    lon: number,
    type: 'hospital' | 'police',
    radiusMetres: number
  ): Observable<any[]> {
    const amenity = type === 'hospital' ? 'hospital' : 'police';
    const query = `
      [out:json][timeout:10];
      (
        node[amenity=${amenity}](around:${radiusMetres},${lat},${lon});
        way[amenity=${amenity}](around:${radiusMetres},${lat},${lon});
      );
      out center 10;
    `;
    const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;

    return this.http.get<any>(url).pipe(
      map((res: any) =>
        (res.elements ?? []).map((el: any) => ({
          name:    el.tags?.name ?? (type === 'hospital' ? 'Hospital' : 'Police Station'),
          address: [el.tags?.['addr:street'], el.tags?.['addr:city']]
                     .filter(Boolean)
                     .join(', ') || 'Address not available',
          lat:     String(el.lat ?? el.center?.lat ?? lat),
          lon:     String(el.lon ?? el.center?.lon ?? lon),
        }))
      ),
      catchError((err) => {
        console.error(`❌ Overpass searchNearby error (${type}):`, err);
        return of([]);
      })
    );
  }
}