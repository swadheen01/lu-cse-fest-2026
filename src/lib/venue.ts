// Leading University permanent campus (Ragib Nagar, Kamal Bazar, South Surma, Sylhet).
// Exact coordinates (OpenStreetMap + Wikipedia agree). Name searches in the
// embed are unreliable — Google sometimes drops the pin in the wrong area.
const LAT_LNG = '24.8695,91.8050';

export const VENUE_MAP_EMBED = `https://maps.google.com/maps?q=${LAT_LNG}&z=15&hl=en&output=embed`;
export const VENUE_MAP_URL = `https://www.google.com/maps/search/?api=1&query=${LAT_LNG}`;
export const VENUE_DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${LAT_LNG}`;
