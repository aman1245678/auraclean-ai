/**
 * @fileoverview Immutable telemetry data for Indian urban centers,
 * hourly thermal inversion curves, and sustainable lifestyle choices.
 */

export const CITIES = Object.freeze({
  delhi: Object.freeze({
    id: 'delhi',
    name: 'Delhi-NCR (Anand Vihar / Central)',
    condition: 'Severe Winter Inversion + NW Stubble Smoke Plume',
    aqi: 438,
    pm25: 298,
    pm10: 418,
    windVector: 'NW 4 km/h (Stagnant)',
    stubbleFires: 1480,
    safeWindow: '1:30 PM - 3:30 PM',
    // 8 representative 3-hour blocks: 00h, 03h, 06h, 09h, 12h, 15h, 18h, 21h
    hourlyAqi: Object.freeze([455, 470, 492, 440, 345, 310, 390, 448]),
    shelters: Object.freeze([
      'Central Public Library HEPA Hall (1.2 km)',
      'Rajiv Chowk Underground Metro Concourse (1.8 km)',
      'District Community Clean-Air Dome (2.4 km)'
    ])
  }),
  patna: Object.freeze({
    id: 'patna',
    name: 'Patna (Danapur / River Basin)',
    condition: 'Very Poor River-Valley Trapped Inversion Fog',
    aqi: 356,
    pm25: 215,
    pm10: 328,
    windVector: 'W 5 km/h (Low Dispersion)',
    stubbleFires: 610,
    safeWindow: '12:30 PM - 3:30 PM',
    hourlyAqi: Object.freeze([370, 385, 405, 360, 285, 260, 320, 368]),
    shelters: Object.freeze([
      'Eco Park Filtered Pavilion (1.5 km)',
      'Gyan Bhawan HVAC Public Wing (2.1 km)',
      'Danapur Health Center Clean Zone (2.9 km)'
    ])
  }),
  lucknow: Object.freeze({
    id: 'lucknow',
    name: 'Lucknow (Gomti Nagar / Talkatora)',
    condition: 'Severe Morning Smog + Biomass Smoke',
    aqi: 382,
    pm25: 238,
    pm10: 352,
    windVector: 'NW 6 km/h',
    stubbleFires: 840,
    safeWindow: '1:00 PM - 3:30 PM',
    hourlyAqi: Object.freeze([395, 412, 430, 378, 295, 275, 345, 390]),
    shelters: Object.freeze([
      'Gomti Nagar Public Library HVAC Wing (1.1 km)',
      'Hazratganj Underground Metro Station (2.3 km)',
      'Civil Hospital Clean-Air Waiting Lounge (3.0 km)'
    ])
  }),
  kolkata: Object.freeze({
    id: 'kolkata',
    name: 'Kolkata (Jadavpur / Hooghly Basin)',
    condition: 'Poor Urban Particulate Stagnation',
    aqi: 278,
    pm25: 158,
    pm10: 245,
    windVector: 'N 8 km/h',
    stubbleFires: 180,
    safeWindow: '12:00 PM - 4:00 PM',
    hourlyAqi: Object.freeze([290, 305, 322, 275, 210, 195, 248, 285]),
    shelters: Object.freeze([
      'Esplanade Underground Metro Concourse (1.4 km)',
      'National Library Filtered Reading Room (2.2 km)',
      'Salt Lake Civic Center Clean Zone (3.1 km)'
    ])
  }),
  mumbai: Object.freeze({
    id: 'mumbai',
    name: 'Mumbai (Kurla / Coastal Belt)',
    condition: 'Moderate Construction Dust + Maritime Haze',
    aqi: 172,
    pm25: 82,
    pm10: 152,
    windVector: 'SW 14 km/h (Sea Breeze)',
    stubbleFires: 0,
    safeWindow: '7:30 AM - 11:00 AM',
    hourlyAqi: Object.freeze([180, 175, 165, 148, 160, 172, 195, 188]),
    shelters: Object.freeze([
      'BKC Aqua Line Underground Metro (1.0 km)',
      'Kurla Public Reading Room (1.9 km)',
      'Bandra Civic Wellness Hub (2.7 km)'
    ])
  }),
  bengaluru: Object.freeze({
    id: 'bengaluru',
    name: 'Bengaluru (Silk Board / Whitefield)',
    condition: 'Moderate Vehicular Traffic Corridor',
    aqi: 118,
    pm25: 46,
    pm10: 98,
    windVector: 'E 16 km/h (Good Ventilation)',
    stubbleFires: 0,
    safeWindow: 'All Day (Avoid Peak Traffic 6-8 PM)',
    hourlyAqi: Object.freeze([105, 95, 102, 128, 112, 108, 142, 120]),
    shelters: Object.freeze([
      'Cubbon Park State Central Library (1.6 km)',
      'Majestic Metro Interchange Concourse (2.0 km)',
      'Indiranagar Community Hall (2.5 km)'
    ])
  })
});

export const SUSTAINABLE_CHOICES = Object.freeze([
  Object.freeze({
    id: 'shift_outdoor_window',
    title: 'Shift Walk/Errands to Solar Dispersion Window',
    description: 'Move morning 6 AM outdoor activity to 1:30-3:30 PM when thermal inversion breaks.',
    pm25ReductionPct: 28,
    co2SavedKgDay: 0.2,
    explanation: 'Cold dawn air traps PM2.5 within 100m of the ground. Afternoon solar heating lifts the inversion lid, cutting alveolar dust deposition by ~28%.'
  }),
  Object.freeze({
    id: 'metro_commute',
    title: 'Switch Two-Wheeler/Car to AC Metro or EV Bus',
    description: 'Avoid direct tailpipe exhaust inhalation during peak traffic hours.',
    pm25ReductionPct: 22,
    co2SavedKgDay: 2.6,
    explanation: 'Two-wheeler riders inhale 3-5x higher roadside black carbon. Switching to filtered public transit cuts personal intake and removes 2.6 kg CO2/day.'
  }),
  Object.freeze({
    id: 'diy_cr_box',
    title: 'Run DIY Corsi-Rosenthal MERV-13 Fan Filter (Rs 1,500)',
    description: 'Tape a pleated MERV-13/H13 sheet to a box fan for 92% indoor PM2.5 capture.',
    pm25ReductionPct: 24,
    co2SavedKgDay: 0.1,
    explanation: 'Delivers 200+ CFM Clean Air Delivery Rate (CADR) at 1/10th the price of commercial purifiers, slashing overnight bedroom PM2.5.'
  }),
  Object.freeze({
    id: 'clean_heating',
    title: 'Replace Wood/Biomass Heating with Electric Radiant Heat',
    description: 'Eliminate indoor carbon monoxide and winter night smoke buildup.',
    pm25ReductionPct: 12,
    co2SavedKgDay: 1.9,
    explanation: 'Open biomass burning releases >1,200 ug/m3 indoor PM2.5. Radiant electric heating cuts indoor toxic emissions by 95%.'
  }),
  Object.freeze({
    id: 'society_carpool',
    title: 'Join Neighborhood School & Office Carpool Cluster',
    description: 'Pool 4 households to eliminate cold-start morning vehicle idling.',
    pm25ReductionPct: 8,
    co2SavedKgDay: 3.4,
    explanation: 'Cold-start engines emit peak NOx and PM2.5 at school gates. Pooling 4 families cuts localized neighborhood gate emissions by 42%.'
  })
]);
