/**
 * Single source of truth for station coordinates.
 * Ordered as a coasting vessel meets them: Gujarat round to Bengal.
 * Consumed by build-map.mjs; the projected result is written back into
 * src/lib/india-map.generated.ts and read from there by the app.
 */
export const STATIONS = [
  { id: "dwarka", lat: 22.2394, lon: 68.9678 },
  { id: "diu-head", lat: 20.71, lon: 70.99 },
  { id: "prongs-reef", lat: 18.889, lon: 72.799 },
  { id: "kanhoji-angre", lat: 18.7133, lon: 72.8175 },
  { id: "aguada", lat: 15.4926, lon: 73.7734 },
  { id: "kaup", lat: 13.22, lon: 74.74 },
  { id: "minicoy", lat: 8.27, lon: 73.04 },
  { id: "alleppey", lat: 9.4899, lon: 76.321 },
  { id: "vizhinjam", lat: 8.3796, lon: 76.9784 },
  { id: "kanyakumari", lat: 8.0776, lon: 77.5514 },
  { id: "mahabalipuram", lat: 12.6156, lon: 80.1931 },
  { id: "chennai", lat: 13.0389, lon: 80.2794 },
  { id: "dolphins-nose", lat: 17.6868, lon: 83.283 },
  { id: "false-point", lat: 20.33, lon: 86.75 },
  { id: "sagar-island", lat: 21.65, lon: 88.05 },
];
