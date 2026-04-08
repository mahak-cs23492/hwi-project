// Demo data for when MongoDB is not available
const stations = [
  { id: 1, name: 'Rajiv Chowk', lat: 28.6328, lng: 77.2197, totalSlots: 120, availableSlots: 34 },
  { id: 2, name: 'Huda City Centre', lat: 28.4595, lng: 77.0723, totalSlots: 200, availableSlots: 89 },
  { id: 3, name: 'Kashmere Gate', lat: 28.6674, lng: 77.2280, totalSlots: 150, availableSlots: 45 },
  { id: 4, name: 'MG Road', lat: 28.4796, lng: 77.0720, totalSlots: 100, availableSlots: 22 },
  { id: 5, name: 'Dwarka Sector 21', lat: 28.5521, lng: 77.0586, totalSlots: 180, availableSlots: 67 },
  { id: 6, name: 'Noida Sector 18', lat: 28.5700, lng: 77.3260, totalSlots: 160, availableSlots: 51 },
  { id: 7, name: 'Vaishali', lat: 28.6441, lng: 77.3373, totalSlots: 130, availableSlots: 38 },
  { id: 8, name: 'Botanical Garden', lat: 28.5644, lng: 77.3340, totalSlots: 140, availableSlots: 72 }
];

const generateSlots = (station) => {
  const zones = ['A', 'B', 'C', 'D'];
  const types = ['standard', 'standard', 'standard', 'compact', 'ev', 'handicap'];
  const statuses = ['available', 'available', 'available', 'occupied', 'occupied', 'reserved'];
  const slots = [];
  for (let i = 1; i <= station.totalSlots; i++) {
    const zone = zones[Math.floor((i - 1) / (station.totalSlots / 4))];
    slots.push({
      slotNumber: `${zone}-${String(i).padStart(3, '0')}`,
      station: station.name,
      floor: Math.ceil(i / 40),
      zone,
      type: types[Math.floor(Math.random() * types.length)],
      status: i <= station.availableSlots ? 'available' : statuses[Math.floor(Math.random() * statuses.length)],
      pricePerHour: zone === 'A' ? 60 : zone === 'B' ? 50 : zone === 'C' ? 40 : 30,
      sensor: {
        id: `SNS-${station.id}-${i}`,
        status: Math.random() > 0.05 ? 'online' : 'offline',
        lastPing: new Date()
      }
    });
  }
  return slots;
};

let bookings = [
  {
    bookingId: 'BK-20260408-001',
    userId: 'demo-user',
    userName: 'Rahul Sharma',
    station: 'Rajiv Chowk',
    slotNumber: 'A-012',
    vehiclePlate: 'DL-01-AB-1234',
    vehicleType: 'car',
    bookingType: 'hourly',
    startTime: new Date('2026-04-08T09:00:00'),
    endTime: new Date('2026-04-08T17:00:00'),
    status: 'active',
    amount: 480,
    surgeMultiplier: 1.2,
    checkedIn: true,
    checkedInAt: new Date('2026-04-08T08:55:00'),
    createdAt: new Date('2026-04-07T20:00:00')
  },
  {
    bookingId: 'BK-20260408-002',
    userId: 'demo-user',
    userName: 'Priya Patel',
    station: 'Huda City Centre',
    slotNumber: 'B-045',
    vehiclePlate: 'HR-26-CD-5678',
    vehicleType: 'suv',
    bookingType: 'daily',
    startTime: new Date('2026-04-08T07:00:00'),
    endTime: new Date('2026-04-08T22:00:00'),
    status: 'active',
    amount: 650,
    surgeMultiplier: 1.0,
    checkedIn: true,
    checkedInAt: new Date('2026-04-08T07:10:00'),
    createdAt: new Date('2026-04-07T18:00:00')
  },
  {
    bookingId: 'BK-20260408-003',
    userId: 'demo-user',
    userName: 'Amit Kumar',
    station: 'Kashmere Gate',
    slotNumber: 'C-023',
    vehiclePlate: 'DL-05-EF-9012',
    vehicleType: 'car',
    bookingType: 'hourly',
    startTime: new Date('2026-04-08T14:00:00'),
    endTime: new Date('2026-04-08T18:00:00'),
    status: 'confirmed',
    amount: 200,
    surgeMultiplier: 1.0,
    checkedIn: false,
    createdAt: new Date('2026-04-08T06:00:00')
  },
  {
    bookingId: 'BK-20260407-004',
    userId: 'demo-user',
    userName: 'Sneha Gupta',
    station: 'MG Road',
    slotNumber: 'A-008',
    vehiclePlate: 'HR-26-GH-3456',
    vehicleType: 'ev',
    bookingType: 'monthly',
    startTime: new Date('2026-04-01T00:00:00'),
    endTime: new Date('2026-04-30T23:59:00'),
    status: 'active',
    amount: 8500,
    surgeMultiplier: 1.0,
    checkedIn: true,
    checkedInAt: new Date('2026-04-08T08:30:00'),
    createdAt: new Date('2026-03-28T10:00:00')
  }
];

let rides = [
  {
    rideId: 'RD-20260408-001',
    userId: 'demo-user',
    userName: 'Rahul Sharma',
    rideType: 'cab',
    fromStation: 'Rajiv Chowk',
    destination: 'Connaught Place Office',
    isScheduled: false,
    isPooling: false,
    status: 'completed',
    fare: 120,
    surgeMultiplier: 1.3,
    estimatedDuration: 12,
    distance: 3.2,
    driverName: 'Vikram Singh',
    driverRating: 4.8,
    vehicleNumber: 'DL-01-MN-7890',
    rating: 5,
    startLocation: { lat: 28.6328, lng: 77.2197 },
    endLocation: { lat: 28.6315, lng: 77.2167 },
    createdAt: new Date('2026-04-08T09:15:00')
  },
  {
    rideId: 'RD-20260408-002',
    userId: 'demo-user',
    userName: 'Priya Patel',
    rideType: 'shuttle',
    fromStation: 'Huda City Centre',
    destination: 'Cyber Hub',
    isScheduled: true,
    scheduledTime: new Date('2026-04-08T18:00:00'),
    isPooling: true,
    poolSize: 4,
    status: 'confirmed',
    fare: 40,
    surgeMultiplier: 1.0,
    estimatedDuration: 15,
    distance: 2.5,
    driverName: 'Rajesh Kumar',
    driverRating: 4.6,
    vehicleNumber: 'HR-26-ST-4567',
    startLocation: { lat: 28.4595, lng: 77.0723 },
    endLocation: { lat: 28.4942, lng: 77.0888 },
    createdAt: new Date('2026-04-08T07:30:00')
  },
  {
    rideId: 'RD-20260408-003',
    userId: 'demo-user',
    userName: 'Amit Kumar',
    rideType: 'e-rickshaw',
    fromStation: 'Kashmere Gate',
    destination: 'Red Fort',
    isScheduled: false,
    isPooling: false,
    status: 'in-progress',
    fare: 60,
    surgeMultiplier: 1.1,
    estimatedDuration: 18,
    distance: 4.1,
    driverName: 'Mohammed Ali',
    driverRating: 4.5,
    vehicleNumber: 'DL-05-ER-2345',
    startLocation: { lat: 28.6674, lng: 77.2280 },
    endLocation: { lat: 28.6562, lng: 77.2410 },
    createdAt: new Date('2026-04-08T14:20:00')
  }
];

const pricingData = {
  hourlyRates: [
    { hour: '06:00', rate: 30, demand: 'low' },
    { hour: '07:00', rate: 40, demand: 'moderate' },
    { hour: '08:00', rate: 65, demand: 'high' },
    { hour: '09:00', rate: 75, demand: 'surge' },
    { hour: '10:00', rate: 55, demand: 'high' },
    { hour: '11:00', rate: 45, demand: 'moderate' },
    { hour: '12:00', rate: 40, demand: 'moderate' },
    { hour: '13:00', rate: 40, demand: 'moderate' },
    { hour: '14:00', rate: 45, demand: 'moderate' },
    { hour: '15:00', rate: 50, demand: 'moderate' },
    { hour: '16:00', rate: 55, demand: 'high' },
    { hour: '17:00', rate: 70, demand: 'high' },
    { hour: '18:00', rate: 80, demand: 'surge' },
    { hour: '19:00', rate: 65, demand: 'high' },
    { hour: '20:00', rate: 45, demand: 'moderate' },
    { hour: '21:00', rate: 35, demand: 'low' },
    { hour: '22:00', rate: 25, demand: 'low' }
  ],
  subscriptions: [
    {
      name: 'Basic Commuter',
      tier: 'basic',
      price: 1999,
      duration: 'monthly',
      features: ['5 parking hours/day', 'Standard zones only', 'Basic ride credits (10/mo)', 'Email support'],
      parkingHoursIncluded: 150,
      rideCredits: 10,
      discountPercent: 5,
      isPopular: false
    },
    {
      name: 'Pro Commuter',
      tier: 'pro',
      price: 4499,
      duration: 'monthly',
      features: ['Unlimited parking', 'All zones + EV charging', 'Ride credits (30/mo)', 'Priority slot assignment', 'Real-time alerts', 'Phone support'],
      parkingHoursIncluded: 999,
      rideCredits: 30,
      discountPercent: 15,
      isPopular: true
    },
    {
      name: 'Enterprise Fleet',
      tier: 'enterprise',
      price: 12999,
      duration: 'monthly',
      features: ['Unlimited everything', 'Dedicated parking zones', 'Fleet management portal', 'API access', 'Custom reporting', 'Account manager', 'SLA guarantee'],
      parkingHoursIncluded: 999,
      rideCredits: 999,
      discountPercent: 25,
      isPopular: false
    }
  ],
  surgeFactors: {
    currentMultiplier: 1.3,
    weather: 1.1,
    event: 1.0,
    traffic: 1.2,
    occupancy: 78
  },
  loyaltyPoints: {
    current: 2450,
    tier: 'Gold',
    nextTier: 'Platinum',
    pointsToNext: 550,
    history: [
      { date: '2026-04-07', points: 120, action: 'Parking - Rajiv Chowk' },
      { date: '2026-04-06', points: 80, action: 'Shuttle Ride' },
      { date: '2026-04-05', points: 150, action: 'Parking - MG Road' },
      { date: '2026-04-04', points: 50, action: 'Cab Ride - Pooling' },
      { date: '2026-04-03', points: 200, action: 'Monthly Subscription Bonus' }
    ]
  }
};

const conflictLog = [
  { id: 1, time: new Date('2026-04-08T08:32:00'), type: 'auto-cancel', slot: 'A-015', station: 'Rajiv Chowk', detail: 'No-show: Grace period expired (30 min)', resolved: true },
  { id: 2, time: new Date('2026-04-08T09:15:00'), type: 'reassignment', slot: 'B-023', station: 'Huda City Centre', detail: 'Early arrival: Slot reassigned from B-045 to B-023', resolved: true },
  { id: 3, time: new Date('2026-04-08T10:05:00'), type: 'double-booking', slot: 'C-011', station: 'Kashmere Gate', detail: 'Duplicate reservation detected and blocked', resolved: true },
  { id: 4, time: new Date('2026-04-08T11:20:00'), type: 'sensor-fault', slot: 'D-008', station: 'MG Road', detail: 'IoT sensor offline - manual override applied', resolved: false },
  { id: 5, time: new Date('2026-04-08T13:45:00'), type: 'auto-cancel', slot: 'A-033', station: 'Dwarka Sector 21', detail: 'No-show: Grace period expired (30 min)', resolved: true }
];

module.exports = {
  stations,
  generateSlots,
  bookings,
  rides,
  pricingData,
  conflictLog
};
