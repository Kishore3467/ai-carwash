export const RADIUS_OPTIONS = [
  { value: 5, label: '5 KM' },
  { value: 10, label: '10 KM' },
  { value: 15, label: '15 KM' },
  { value: 25, label: '25 KM' },
  { value: 50, label: '50 KM' }
];

export const DEFAULT_RADIUS = 10;
export const ITEMS_PER_PAGE = 10;

export const GOOGLE_MAPS_CONFIG = {
  libraries: ['places', 'geometry'],
  region: 'uk',
  language: 'en'
};

export const PLACE_TYPES = {
  CAR_WASH: 'car_wash',
  GAS_STATION: 'gas_station',
  PARKING: 'parking'
};

export const STATUS_COLORS = {
  OPEN: '#22c55e',
  CLOSED: '#ef4444',
  UNKNOWN: '#f59e0b'
};

export const RATING_STARS = {
  0: '☆☆☆☆☆',
  1: '★☆☆☆☆',
  2: '★★☆☆☆',
  3: '★★★☆☆',
  4: '★★★★☆',
  5: '★★★★★'
};

export const MARKER_COLORS = {
  HIGH_RATING: '#22c55e',   // 4.5+
  MEDIUM_HIGH: '#0ea5e9',   // 4.0-4.4
  MEDIUM: '#f59e0b',        // 3.0-3.9
  LOW: '#ef4444'            // < 3.0
};

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  API_KEY_ERROR: 'Invalid API key. Please check configuration.',
  NO_RESULTS: 'No car washes found in this area.',
  LOCATION_ERROR: 'Unable to get your location. Please enter an address.',
  GENERIC_ERROR: 'An error occurred. Please try again.'
};

export const SUCCESS_MESSAGES = {
  SEARCH_COMPLETE: 'Search completed successfully!',
  HISTORY_CLEARED: 'Search history cleared.',
  SEARCH_SAVED: 'Search saved to history.'
};