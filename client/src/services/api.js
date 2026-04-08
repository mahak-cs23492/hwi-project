const API_BASE = 'http://localhost:5000/api';

const handleResponse = async (res) => {
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Network error' }));
    throw new Error(error.error || 'Request failed');
  }
  return res.json();
};

// Parking APIs
export const getStations = () => fetch(`${API_BASE}/parking/stations`).then(handleResponse);
export const getSlots = (stationName) => fetch(`${API_BASE}/parking/slots/${encodeURIComponent(stationName)}`).then(handleResponse);
export const getBookings = () => fetch(`${API_BASE}/parking/bookings`).then(handleResponse);
export const getDashboardStats = () => fetch(`${API_BASE}/parking/stats`).then(handleResponse);

export const createBooking = (data) =>
  fetch(`${API_BASE}/parking/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }).then(handleResponse);

export const cancelBooking = (bookingId) =>
  fetch(`${API_BASE}/parking/bookings/${bookingId}/cancel`, { method: 'PUT' }).then(handleResponse);

export const checkinBooking = (bookingId) =>
  fetch(`${API_BASE}/parking/bookings/${bookingId}/checkin`, { method: 'PUT' }).then(handleResponse);

// Ride APIs
export const getRides = () => fetch(`${API_BASE}/rides`).then(handleResponse);

export const bookRide = (data) =>
  fetch(`${API_BASE}/rides`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }).then(handleResponse);

export const cancelRide = (rideId) =>
  fetch(`${API_BASE}/rides/${rideId}/cancel`, { method: 'PUT' }).then(handleResponse);

export const rateRide = (rideId, rating) =>
  fetch(`${API_BASE}/rides/${rideId}/rate`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rating }),
  }).then(handleResponse);

// Pricing APIs
export const getPricing = () => fetch(`${API_BASE}/pricing`).then(handleResponse);
export const getSubscriptions = () => fetch(`${API_BASE}/pricing/subscriptions`).then(handleResponse);
export const getSurge = () => fetch(`${API_BASE}/pricing/surge`).then(handleResponse);
export const getLoyalty = () => fetch(`${API_BASE}/pricing/loyalty`).then(handleResponse);

// Availability APIs
export const getAvailability = () => fetch(`${API_BASE}/pricing/availability`).then(handleResponse);
export const getConflicts = () => fetch(`${API_BASE}/pricing/conflicts`).then(handleResponse);

// Health
export const checkHealth = () => fetch(`${API_BASE}/health`).then(handleResponse);
