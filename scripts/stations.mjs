/**
 * Single source of truth for station coordinates.
 * Ordered as a coasting vessel meets them: Gujarat round to Bengal.
 * Consumed by build-map.mjs; the projected result is written back into
 * src/lib/india-map.generated.ts and read from there by the app.
 */
export const STATIONS = [
  { id: "dwarka", lat: 22.2394, lon: 68.9678 },
  { id: "diu-head", lat: 20.6917, lon: 70.8283 },
  { id: "prongs-reef", lat: 18.8792, lon: 72.7998 },
  { id: "kanhoji-angre", lat: 18.7032, lon: 72.8175 },
  { id: "aguada", lat: 15.4887, lon: 73.77 },
  { id: "kaup", lat: 13.2233, lon: 74.7367 },
  { id: "minicoy", lat: 8.27, lon: 73.04 },
  { id: "alleppey", lat: 9.4899, lon: 76.321 },
  { id: "vizhinjam", lat: 8.3831, lon: 76.98 },
  { id: "kanyakumari", lat: 8.08, lon: 77.5467 },
  { id: "mahabalipuram", lat: 12.6153, lon: 80.1919 },
  { id: "chennai", lat: 13.0389, lon: 80.2794 },
  { id: "dolphins-nose", lat: 17.675, lon: 83.295 },
  { id: "false-point", lat: 20.3238, lon: 86.7417 },
  { id: "sagar-island", lat: 21.6567, lon: 88.0483 },
];
