import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { TravelAlert } from '../../interfaces/travel';

@Injectable({
  providedIn: 'root'
})
export class AlertService {
  
  // ===== MONUMENT CLOSURE DATABASE (India-specific) =====
  private readonly MONUMENT_CLOSURES: { [key: string]: string[] } = {
    // Agra & Taj Corridor
    'Taj Mahal': ['Friday'],
    'Agra Fort': [],
    'Fatehpur Sikri': [],
    
    // Delhi
    'Red Fort': ['Monday'],
    'Qutub Minar': ['Monday'],
    'Humayun\'s Tomb': [],
    'India Gate': [],
    'Lotus Temple': [],
    
    // Rajasthan
    'Amber Fort': [],
    'Hawa Mahal': [],
    'City Palace Jaipur': [],
    'Mehrangarh Fort': [],
    'Umaid Bhawan Palace': [],
    'Jaisalmer Fort': [],
    'Lake Palace': [],
    
    // South India
    'Meenakshi Temple': [],
    'Mysore Palace': [],
    'Hampi': [],
    'Konark Sun Temple': [],
    'Thanjavur Temple': [],
    
    // Maharashtra
    'Ajanta Caves': ['Monday'],
    'Ellora Caves': ['Tuesday'],
    'Gateway of India': [],
    'Elephanta Caves': ['Monday'],
    
    // West Bengal
    'Victoria Memorial': ['Monday'],
    
    // Others
    'Golden Temple': [], // Open 24/7
    'Mahabodhi Temple': [],
    'Khajuraho Temples': [],
  };

  // ===== COMPREHENSIVE LOCATION-SPECIFIC ALERTS =====
  private readonly COMMON_ALERTS: { [key: string]: TravelAlert[] } = {
    
    // ========== NORTH INDIA ==========
    
    'Delhi': [
      {
        id: 'delhi-air-quality',
        type: 'health',
        severity: 'critical',
        title: 'Severe Air Quality - Winter Smog',
        message: 'Delhi experiences hazardous air quality in winter (Nov-Feb). AQI often exceeds 400.',
        affected_dates: ['2024-11-01', '2025-02-28'],
        affected_locations: ['Delhi NCR', 'Noida', 'Gurgaon', 'Ghaziabad'],
        recommendations: [
          'Wear N95 or P100 masks when outdoors',
          'Limit outdoor activities, especially during morning hours (6-10 AM)',
          'Keep windows closed in hotel rooms and use air purifiers',
          'Consider rescheduling outdoor sightseeing for afternoon',
          'Avoid areas with heavy traffic'
        ],
        created_at: new Date().toISOString()
      },
      {
        id: 'delhi-traffic',
        type: 'info',
        severity: 'warning',
        title: 'Heavy Traffic Congestion',
        message: 'Delhi has severe traffic during peak hours (8-11 AM, 5-9 PM)',
        recommendations: [
          'Use Delhi Metro for faster travel (avoid rush hours)',
          'Book Uber/Ola well in advance',
          'Allow 2x normal travel time during peak hours',
          'Consider traveling early morning (before 8 AM) for sightseeing'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Agra': [
      {
        id: 'agra-gem-scam',
        type: 'safety',
        severity: 'warning',
        title: 'Tourist Scam Alert - Gem/Handicraft Shops',
        message: 'Beware of organized scams involving fake gem exports and handicraft tours',
        affected_locations: ['Agra City', 'Near Taj Mahal', 'Tourist Areas'],
        recommendations: [
          'NEVER visit gem/marble/handicraft shops recommended by taxi drivers',
          'Do not fall for "export business" schemes',
          'Buy only from government-approved emporiums (check for certification)',
          'Ignore claims of "special government rates" or "one-day offers"',
          'If driver insists on shopping stop, firmly refuse or change driver'
        ],
        created_at: new Date().toISOString()
      },
      {
        id: 'agra-taj-closure',
        type: 'info',
        severity: 'warning',
        title: 'Taj Mahal Friday Closure',
        message: 'Taj Mahal is closed every Friday for prayers',
        recommendations: [
          'Plan Taj Mahal visit on any day except Friday',
          'Book tickets online in advance to skip queues',
          'Visit during sunrise (6:30 AM) for best photos and fewer crowds'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Haridwar': [
      {
        id: 'haridwar-ganga-aarti',
        type: 'info',
        severity: 'info',
        title: 'Ganga Aarti Crowds',
        message: 'Har Ki Pauri Ganga Aarti attracts massive crowds every evening',
        recommendations: [
          'Arrive at least 45-60 minutes before aarti time',
          'Keep valuables secure (pickpocketing risk in crowds)',
          'Avoid carrying large bags',
          'Best viewing from boat (book 1-2 hours in advance)'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Mathura': [
      {
        id: 'mathura-holi',
        type: 'festival',
        severity: 'info',
        title: 'Holi Festival - Special Celebrations',
        message: 'Mathura-Vrindavan hosts India\'s most famous Holi celebrations',
        affected_dates: ['2024-03-20', '2024-03-28'],
        recommendations: [
          'Book accommodation 2-3 months in advance',
          'Expect 3-4x normal prices during Holi week',
          'Wear old white clothes (colors don\'t wash out)',
          'Protect cameras and phones with waterproof covers'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Vrindavan': [
      {
        id: 'vrindavan-janmashtami',
        type: 'festival',
        severity: 'warning',
        title: 'Janmashtami Festival - Extreme Crowds',
        message: 'Krishna Janmashtami brings millions of devotees',
        affected_dates: ['2024-08-24', '2024-08-27'],
        recommendations: [
          'Book hotels 3+ months in advance or consider nearby cities',
          'Temples extremely crowded (2-3 hour wait times)',
          'Road access restricted in many areas',
          'Carry valid ID for security checkpoints'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Jammu': [
      {
        id: 'jammu-winter',
        type: 'weather',
        severity: 'info',
        title: 'Cold Winter Weather',
        message: 'Jammu can be very cold in winter (Dec-Feb)',
        affected_dates: ['2024-12-01', '2025-02-28'],
        recommendations: [
          'Pack heavy winter clothing, jackets, and thermals',
          'Road to Vaishno Devi may have snow/ice',
          'Hire ponies or use helicopter service for Vaishno Devi if trekking is difficult'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Srinagar': [
      {
        id: 'srinagar-winter-closure',
        type: 'weather',
        severity: 'critical',
        title: 'Heavy Snowfall - Road Closures',
        message: 'Srinagar experiences heavy snowfall Dec-Feb. Roads to Gulmarg/Sonmarg often closed.',
        affected_dates: ['2024-12-15', '2025-02-15'],
        recommendations: [
          'Check road conditions daily before traveling',
          'Hire 4x4 vehicles with chains for snow',
          'Keep extra food/water in case of road blockages',
          'Flights may be delayed/cancelled in heavy snow',
          'Best time to visit: March-October for open roads'
        ],
        created_at: new Date().toISOString()
      },
      {
        id: 'srinagar-curfew',
        type: 'safety',
        severity: 'info',
        title: 'Occasional Security Restrictions',
        message: 'Occasional security restrictions may affect travel plans',
        recommendations: [
          'Register with hotel upon arrival',
          'Carry valid photo ID at all times',
          'Check local news for any travel advisories',
          'Follow instructions from security personnel'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Lucknow': [
      {
        id: 'lucknow-traffic',
        type: 'info',
        severity: 'info',
        title: 'City Center Congestion',
        message: 'Hazratganj and old city areas have heavy traffic',
        recommendations: [
          'Use e-rickshaws for short distances in old city',
          'Walk in Hazratganj area (most attractions nearby)',
          'Avoid peak hours (8-10 AM, 5-8 PM)'
        ],
        created_at: new Date().toISOString()
      }
    ],

    // ========== RAJASTHAN ==========
    
    'Jaipur': [
      {
        id: 'jaipur-heat',
        type: 'weather',
        severity: 'critical',
        title: 'Extreme Summer Heat',
        message: 'Jaipur experiences extreme heat Apr-Jun (40-45°C)',
        affected_dates: ['2024-04-01', '2024-06-30'],
        recommendations: [
          'Visit monuments early morning (7-9 AM) or late evening only',
          'Carry 2-3 liters water per person',
          'Use sunscreen SPF 50+, sunglasses, and wide-brimmed hats',
          'Avoid outdoor activities 11 AM - 4 PM',
          'Best time to visit: Oct-March'
        ],
        created_at: new Date().toISOString()
      },
      {
        id: 'jaipur-elephant',
        type: 'info',
        severity: 'warning',
        title: 'Amber Fort Elephant Rides - Ethical Concerns',
        message: 'Elephant rides at Amber Fort have raised animal welfare concerns',
        recommendations: [
          'Consider using jeep/car service instead of elephant rides',
          'If riding elephants, choose operators with visible animal welfare standards',
          'Walk up to fort (good exercise, 15-20 minutes) for eco-friendly option'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Udaipur': [
      {
        id: 'udaipur-monsoon',
        type: 'weather',
        severity: 'info',
        title: 'Monsoon Beauty with Cautions',
        message: 'Monsoon (July-Sep) makes Udaipur beautiful but brings challenges',
        affected_dates: ['2024-07-01', '2024-09-30'],
        recommendations: [
          'Lakes overflow - boat rides may be cancelled',
          'Carry umbrella and waterproof bags',
          'Some countryside roads may flood',
          'Humidity very high (80-90%)'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Jodhpur': [
      {
        id: 'jodhpur-heat',
        type: 'weather',
        severity: 'critical',
        title: 'Desert Heat - Extreme Temperatures',
        message: 'Jodhpur desert heat reaches 45°C+ in summer',
        affected_dates: ['2024-04-15', '2024-06-30'],
        recommendations: [
          'Visit Mehrangarh Fort before 9 AM or after 5 PM only',
          'Carry electrolyte powder/ORS packets',
          'Wear light-colored, loose cotton clothing',
          'Avoid leather shoes (ground temperature 60°C+)'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Jaisalmer': [
      {
        id: 'jaisalmer-desert',
        type: 'weather',
        severity: 'critical',
        title: 'Extreme Desert Conditions',
        message: 'Jaisalmer has the most extreme temperatures in India (Summer: 48°C, Winter nights: 4°C)',
        affected_dates: ['2024-04-20', '2024-06-25'],
        recommendations: [
          'Summer: Visit ONLY Oct-March',
          'Desert safari: Choose early morning (6-8 AM) or evening (4-6 PM)',
          'Carry 4+ liters water for desert trips',
          'Winter nights: Pack warm jacket for camping',
          'Protect face from sandstorms with scarf'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Ajmer': [
      {
        id: 'ajmer-urs',
        type: 'festival',
        severity: 'warning',
        title: 'Urs Festival - Massive Crowds',
        message: 'Ajmer Sharif Urs attracts 300,000+ pilgrims',
        affected_dates: ['2024-04-10', '2024-04-16'],
        recommendations: [
          'Hotels fully booked months in advance',
          'Dargah area nearly impossible to access during Urs',
          'Consider visiting before/after Urs dates',
          'If visiting during Urs, book hotels in nearby Pushkar'
        ],
        created_at: new Date().toISOString()
      }
    ],

    // ========== HIMACHAL PRADESH ==========
    
    'Shimla': [
      {
        id: 'shimla-winter-snow',
        type: 'weather',
        severity: 'warning',
        title: 'Heavy Snowfall & Road Closures',
        message: 'Shimla receives heavy snow Dec-Feb, roads often blocked',
        affected_dates: ['2024-12-20', '2025-02-15'],
        recommendations: [
          'Check road conditions before travel (call hotel)',
          'Carry snow chains if driving',
          'Roads to Kufri may close after heavy snowfall',
          'Book hotels with heating/fireplace',
          'Pack heavy winter gear, gloves, snow boots'
        ],
        created_at: new Date().toISOString()
      },
      {
        id: 'shimla-traffic',
        type: 'info',
        severity: 'warning',
        title: 'Mall Road Traffic & Parking',
        message: 'Mall Road has severe parking issues, vehicles not allowed in center',
        recommendations: [
          'Park at designated lots and walk to Mall Road',
          'Use Ridge/Lakkar Bazaar for exploring on foot',
          'Traffic jams common on weekends - visit weekdays if possible'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Manali': [
      {
        id: 'manali-rohtang',
        type: 'weather',
        severity: 'critical',
        title: 'Rohtang Pass - Permit Required & Weather Closure',
        message: 'Rohtang Pass closed Nov-May due to snow. Permit mandatory when open.',
        affected_dates: ['2024-11-01', '2025-05-31'],
        recommendations: [
          'Book Rohtang permit online 2-3 days in advance (only 400/day allowed)',
          'Pass open only Jun-Oct',
          'Hire experienced driver familiar with mountain roads',
          'Carry warm clothes even in summer (temperature drops to 5°C at top)',
          'Altitude sickness possible - ascend slowly, stay hydrated'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Mcleodganj': [
      {
        id: 'mcleodganj-dalai-lama',
        type: 'info',
        severity: 'info',
        title: 'Dalai Lama Temple - Teaching Schedule',
        message: 'Dalai Lama\'s public teachings draw large crowds (when he\'s in residence)',
        recommendations: [
          'Check Dalai Lama\'s schedule on official website before visiting',
          'Arrive early (6 AM) for teachings to get good seats',
          'Security very strict - no phones/cameras allowed inside',
          'Dress modestly (cover shoulders and knees)'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Dharamshala': [
      {
        id: 'dharamshala-monsoon',
        type: 'weather',
        severity: 'warning',
        title: 'Monsoon Landslides',
        message: 'Heavy monsoon rains (July-Aug) can trigger landslides',
        affected_dates: ['2024-07-01', '2024-08-31'],
        recommendations: [
          'Avoid travel during peak monsoon',
          'Roads to Mcleodganj may be blocked',
          'Check weather forecast daily',
          'Best time: March-June, Sept-Nov'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Kasauli': [
      {
        id: 'kasauli-monkey-point',
        type: 'safety',
        severity: 'info',
        title: 'Monkey Point - Wildlife Alert',
        message: 'Aggressive monkeys at Monkey Point can snatch food/bags',
        recommendations: [
          'Do not carry food items to Monkey Point',
          'Hold bags/cameras firmly',
          'Do not feed or provoke monkeys',
          'Keep distance from monkey groups'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Dalhousie': [
      {
        id: 'dalhousie-winter',
        type: 'weather',
        severity: 'info',
        title: 'Winter Snowfall',
        message: 'Dalhousie receives moderate snow Dec-Feb',
        affected_dates: ['2024-12-15', '2025-02-15'],
        recommendations: [
          'Pack warm winter clothing',
          'Roads generally clear (less snow than Shimla)',
          'Perfect for snow lovers without heavy snowfall hassles'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Kullu': [
      {
        id: 'kullu-dussehra',
        type: 'festival',
        severity: 'warning',
        title: 'Kullu Dussehra - Week-long Festival',
        message: 'Kullu Dussehra is a massive week-long celebration',
        affected_dates: ['2024-10-12', '2024-10-20'],
        recommendations: [
          'Hotels fully booked 2-3 months in advance',
          'Prices double during festival week',
          'Huge crowds in Kullu town',
          'Book Manali hotels as alternative (30km away)'
        ],
        created_at: new Date().toISOString()
      }
    ],

    // ========== UTTARAKHAND ==========
    
    'Rishikesh': [
      {
        id: 'rishikesh-rafting-season',
        type: 'info',
        severity: 'info',
        title: 'River Rafting Season',
        message: 'Best rafting: Sep-Nov and Feb-May. Monsoon (July-Aug) too dangerous.',
        affected_dates: ['2024-07-01', '2024-08-31'],
        recommendations: [
          'Avoid rafting during monsoon (river floods, very dangerous)',
          'Book rafting from certified operators only',
          'Wear life jacket at all times',
          'Follow guide instructions strictly'
        ],
        created_at: new Date().toISOString()
      },
      {
        id: 'rishikesh-ganga-aarti',
        type: 'info',
        severity: 'info',
        title: 'Parmarth Niketan Ganga Aarti',
        message: 'Evening Ganga Aarti very popular, attracts large crowds',
        recommendations: [
          'Arrive 30 minutes early for good spot',
          'Sit on the ghats for best experience',
          'Photography allowed but be respectful',
          'Dress modestly'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Nainital': [
      {
        id: 'nainital-landslide',
        type: 'weather',
        severity: 'warning',
        title: 'Monsoon Landslide Risk',
        message: 'Nainital prone to landslides during heavy monsoon',
        affected_dates: ['2024-07-15', '2024-08-31'],
        recommendations: [
          'Avoid visiting during peak monsoon',
          'Road from Kathgodam may be blocked',
          'Best time: March-June, Sept-Nov',
          'Check weather and road conditions before traveling'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Mussoorie': [
      {
        id: 'mussoorie-weekend-traffic',
        type: 'info',
        severity: 'warning',
        title: 'Weekend Traffic Nightmare',
        message: 'Mussoorie has severe traffic jams on weekends (especially long weekends)',
        recommendations: [
          'Visit on weekdays if possible',
          'Long weekend traffic can add 3-4 hours to journey',
          'Start early morning (before 7 AM) on weekends',
          'Consider train to Dehradun + early morning taxi'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Auli': [
      {
        id: 'auli-skiing',
        type: 'info',
        severity: 'info',
        title: 'Skiing Season & Equipment',
        message: 'Ski season: Dec-Feb. Equipment rental available.',
        affected_dates: ['2024-12-15', '2025-02-28'],
        recommendations: [
          'Book ski equipment in advance during peak season',
          'Beginners: Take lessons from certified instructors',
          'Ropeway may close during heavy snowfall',
          'Carry altitude sickness medication (Auli is 10,000 ft)'
        ],
        created_at: new Date().toISOString()
      }
    ],

    // ========== GOA ==========
    
    'Goa': [
      {
        id: 'goa-monsoon',
        type: 'weather',
        severity: 'warning',
        title: 'Monsoon - Beach Closures & Heavy Rain',
        message: 'Monsoon (June-Sep) brings heavy rain, rough seas, many beach shacks closed',
        affected_dates: ['2024-06-01', '2024-09-30'],
        recommendations: [
          'Swimming dangerous due to strong currents',
          'Many beach shacks/restaurants closed',
          'Water sports suspended',
          'Humidity very high (85-95%)',
          'Best time to visit: Oct-March',
          'Monsoon visitors: Focus on waterfalls, spice plantations, heritage sites'
        ],
        created_at: new Date().toISOString()
      },
      {
        id: 'goa-new-year',
        type: 'festival',
        severity: 'critical',
        title: 'New Year - Extreme Crowds & Prices',
        message: 'Dec 28-Jan 2 sees 5-10x normal prices, full bookings',
        affected_dates: ['2024-12-28', '2025-01-02'],
        recommendations: [
          'Book hotels 4-6 months in advance',
          'Beach shack parties: Book tables in advance',
          'Expect ₹10,000-50,000 per night even for budget hotels',
          'Restaurants have special menus (₹5,000+ per person)',
          'Road traffic extremely heavy',
          'Consider visiting in November or February instead'
        ],
        created_at: new Date().toISOString()
      },
      {
        id: 'goa-two-wheeler-safety',
        type: 'safety',
        severity: 'warning',
        title: 'Two-Wheeler Rental - License & Safety',
        message: 'Strict checks for valid driving license. Accidents common.',
        recommendations: [
          'MUST have valid two-wheeler license (police checkpoints everywhere)',
          'Always wear helmet (₹1,000 fine if caught)',
          'Get comprehensive insurance from rental agency',
          'Roads can be narrow with blind curves - drive carefully',
          'Avoid driving after drinking (strict enforcement)'
        ],
        created_at: new Date().toISOString()
      }
    ],

    // ========== MUMBAI ==========
    
    'Mumbai': [
      {
        id: 'mumbai-monsoon',
        type: 'weather',
        severity: 'critical',
        title: 'Severe Monsoon Flooding',
        message: 'Mumbai monsoon (June-Sep) causes severe flooding, train disruptions',
        affected_dates: ['2024-06-15', '2024-09-30'],
        recommendations: [
          'Local trains often cancelled during heavy rain',
          'Low-lying areas flood quickly',
          'Carry waterproof bags for electronics',
          'Avoid Mithi river areas during heavy rain',
          'Check weather forecast before daily travel',
          'Best time to visit: Oct-Feb'
        ],
        created_at: new Date().toISOString()
      },
      {
        id: 'mumbai-local-trains',
        type: 'info',
        severity: 'warning',
        title: 'Local Train Rush Hour',
        message: 'Mumbai local trains extremely crowded during rush hours',
        recommendations: [
          'Avoid 8-11 AM and 5-9 PM if possible',
          'Use metro for north-south travel when available',
          'First class costs 10x but much less crowded',
          'Hold bags firmly, keep valuables secure',
          'Stay away from doors (people hang outside)'
        ],
        created_at: new Date().toISOString()
      },
      {
        id: 'mumbai-taxi-meter',
        type: 'safety',
        severity: 'info',
        title: 'Taxi/Auto Meter Compliance',
        message: 'Some taxis/autos refuse to use meter or overcharge tourists',
        recommendations: [
          'Insist on meter or use Uber/Ola',
          'Prepaid taxi booths at airport/stations are safe',
          'Know approximate fare before starting journey',
          'Autos legally required to use meter - report refusals'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Pune': [
      {
        id: 'pune-traffic',
        type: 'info',
        severity: 'info',
        title: 'IT Hub Traffic Congestion',
        message: 'Pune has heavy traffic especially in Hinjewadi, Baner areas',
        recommendations: [
          'Avoid peak hours 8-10 AM, 6-9 PM',
          'Use local buses for inner city travel',
          'Metro coming soon (Phase 1 operational)',
          'Old city areas best explored on foot'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Lonavala': [
      {
        id: 'lonavala-weekend',
        type: 'info',
        severity: 'warning',
        title: 'Weekend Rush from Mumbai-Pune',
        message: 'Lonavala gets extremely crowded on weekends',
        recommendations: [
          'Visit on weekdays for peaceful experience',
          'Weekend hotels charge 2-3x normal rates',
          'Traffic jams on Mumbai-Pune expressway',
          'Popular viewpoints overcrowded on weekends',
          'Book hotels in advance for weekends'
        ],
        created_at: new Date().toISOString()
      },
      {
        id: 'lonavala-monsoon',
        type: 'weather',
        severity: 'info',
        title: 'Monsoon Beauty - Waterfalls Active',
        message: 'Lonavala is most beautiful during monsoon (June-Sep)',
        affected_dates: ['2024-06-15', '2024-09-30'],
        recommendations: [
          'Waterfalls at full flow (best time for nature lovers)',
          'Roads can be slippery - drive carefully',
          'Leeches common on trekking paths - wear full pants',
          'Carry umbrella and waterproof jacket'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Matheran': [
      {
        id: 'matheran-no-vehicles',
        type: 'info',
        severity: 'info',
        title: 'Asia\'s Only Automobile-Free Hill Station',
        message: 'No vehicles allowed in Matheran - only horses/hand-pulled rickshaws',
        recommendations: [
          'Park vehicle at Dasturi Naka (₹100-200)',
          'Entry point to Matheran: 2km uphill walk or horse ride',
          'Hire horses (₹500-800) or walk',
          'Carry light luggage (porters available)',
          'Wear comfortable walking shoes'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Nashik': [
      {
        id: 'nashik-kumbh',
        type: 'festival',
        severity: 'critical',
        title: 'Kumbh Mela - Once in 12 Years',
        message: 'Nashik Kumbh Mela (2027 next) brings 75 million pilgrims',
        affected_dates: ['2027-07-15', '2027-09-15'],
        recommendations: [
          'City infrastructure overwhelmed during Kumbh',
          'Book accommodation 6+ months in advance',
          'Expect 5-10x normal prices',
          'Massive crowds at Godavari ghats',
          'Visit before/after Kumbh for normal experience'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Shirdi': [
      {
        id: 'shirdi-darshan-time',
        type: 'info',
        severity: 'info',
        title: 'Sai Baba Temple - Long Queues',
        message: 'Darshan queues can be 2-4 hours, longer on weekends/festivals',
        recommendations: [
          'VIP darshan tickets available (₹250, 30 min queue)',
          'Visit on weekdays for shorter queues',
          'Arrive very early (5-6 AM) for minimal wait',
          'Thursdays very crowded (auspicious day)',
          'Accommodation strictly vegetarian/alcohol-free zone'
        ],
        created_at: new Date().toISOString()
      }
    ],

    // ========== SOUTH INDIA - KARNATAKA ==========
    
    'Bangalore': [
      {
        id: 'bangalore-traffic',
        type: 'info',
        severity: 'critical',
        title: 'Notorious Traffic Congestion',
        message: 'Bangalore has some of India\'s worst traffic jams',
        recommendations: [
          'Use Namma Metro wherever possible',
          'Peak hours 8-11 AM, 5-9 PM - avoid if possible',
          'Allow 2-3x normal travel time during peak hours',
          'Walking/cycling good for Indiranagar, Koramangala areas',
          'Uber/Ola Pool more economical'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Mysore': [
      {
        id: 'mysore-dasara',
        type: 'festival',
        severity: 'warning',
        title: 'Mysore Dasara - Grand 10-Day Festival',
        message: 'Mysore Dasara attracts millions of visitors',
        affected_dates: ['2024-10-12', '2024-10-24'],
        recommendations: [
          'Book hotels 2-3 months in advance',
          'Palace illumination: Beautiful but extremely crowded',
          'Final day procession: Arrive 3-4 hours early for good viewing',
          'Prices double during Dasara week',
          'Consider staying in Bangalore (150km) and day-tripping'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Hampi': [
      {
        id: 'hampi-heat',
        type: 'weather',
        severity: 'critical',
        title: 'Extreme Summer Heat',
        message: 'Hampi is scorching hot Apr-June (40-45°C)',
        affected_dates: ['2024-04-01', '2024-06-30'],
        recommendations: [
          'Visit ONLY Oct-Feb for comfortable sightseeing',
          'Summer: Start exploring at 6 AM, return to hotel by 10 AM',
          'Resume evening exploration after 5 PM',
          'Carry 3-4 liters water per person',
          'Most ruins have no shade - wear hat and sunscreen'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Madikeri': [
      {
        id: 'madikeri-monsoon',
        type: 'weather',
        severity: 'info',
        title: 'Monsoon - Lush Green but Rainy',
        message: 'Coorg is most beautiful during monsoon but receives heavy rain',
        affected_dates: ['2024-06-01', '2024-09-30'],
        recommendations: [
          'Waterfalls at full force - spectacular views',
          'Roads can be slippery - drive carefully',
          'Leeches common in plantations - wear covered shoes',
          'Some trekking trails may be closed',
          'Coffee plantations look stunning in rain'
        ],
        created_at: new Date().toISOString()
      }
    ],

    // ========== SOUTH INDIA - KERALA ==========
    
    'Kochi': [
      {
        id: 'kochi-kathakali',
        type: 'info',
        severity: 'info',
        title: 'Kathakali Shows - Pre-booking Required',
        message: 'Popular cultural shows fill up quickly',
        recommendations: [
          'Book Kathakali show tickets 1-2 days in advance',
          'Arrive early to see makeup process (starts 1 hour before show)',
          'Best venues: Kerala Kathakali Centre, Greenix Village'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Alleppey': [
      {
        id: 'alleppey-houseboat',
        type: 'info',
        severity: 'warning',
        title: 'Houseboat Booking - Peak Season',
        message: 'Houseboats book out weeks in advance during Dec-Jan',
        affected_dates: ['2024-12-20', '2025-01-15'],
        recommendations: [
          'Book houseboats 2-3 weeks in advance for peak season',
          'Negotiate price (published rates often inflated)',
          'Check AC, food menu, and route before confirming',
          'Deluxe houseboats (₹15,000+) vs Budget (₹6,000+)',
          'Avoid monsoon (June-Aug) - backwaters flood, limited routes'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Munnar': [
      {
        id: 'munnar-monsoon-landslide',
        type: 'weather',
        severity: 'warning',
        title: 'Monsoon Landslide Risk',
        message: 'Munnar road from Kochi prone to landslides during heavy monsoon',
        affected_dates: ['2024-07-01', '2024-08-31'],
        recommendations: [
          'Check road conditions before traveling in monsoon',
          'Best time to visit: Sep-May',
          'Tea gardens most beautiful Sep-Nov',
          'Carry warm clothes (15-20°C even in summer)'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Kovalam': [
      {
        id: 'kovalam-monsoon',
        type: 'weather',
        severity: 'warning',
        title: 'Monsoon - Rough Seas, Swimming Banned',
        message: 'Swimming dangerous during monsoon due to strong currents',
        affected_dates: ['2024-06-01', '2024-09-15'],
        recommendations: [
          'Swimming banned during monsoon (red flags)',
          'Strong undercurrents even when sea looks calm',
          'Best beach season: Oct-March',
          'Ayurvedic treatments available year-round'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Thekkady': [
      {
        id: 'thekkady-periyar-boat',
        type: 'info',
        severity: 'info',
        title: 'Periyar Lake Boat Safari - Early Booking',
        message: 'Limited boat slots per day, especially for early morning safaris',
        recommendations: [
          'Book online 2-3 days in advance',
          'Early morning safari (7 AM) best for wildlife sighting',
          'Wear earth-toned clothing (avoid bright colors)',
          'Carry binoculars for better wildlife viewing'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Wayanad': [
      {
        id: 'wayanad-monsoon-leeches',
        type: 'info',
        severity: 'info',
        title: 'Monsoon Trekking - Leech Alert',
        message: 'Leeches very active during monsoon in forest areas',
        affected_dates: ['2024-06-01', '2024-09-30'],
        recommendations: [
          'Wear full-length pants tucked into socks',
          'Apply salt or tobacco powder on socks to repel leeches',
          'Carry salt packets for removing leeches',
          'Check body every 30 minutes during treks'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Poovar': [
      {
        id: 'poovar-backwater',
        type: 'info',
        severity: 'info',
        title: 'Peaceful Alternative to Alleppey',
        message: 'Poovar less crowded but equally beautiful backwaters',
        recommendations: [
          'Golden sand beach less crowded than Kovalam',
          'Backwater cruises more peaceful than Alleppey',
          'Limited dining options - check hotel meal plans',
          'Best time: Oct-March'
        ],
        created_at: new Date().toISOString()
      }
    ],

    // ========== SOUTH INDIA - TAMIL NADU ==========
    
    'Chennai': [
      {
        id: 'chennai-heat-humidity',
        type: 'weather',
        severity: 'warning',
        title: 'Extreme Heat & Humidity',
        message: 'Chennai extremely hot and humid Mar-June (35-40°C, 80% humidity)',
        affected_dates: ['2024-03-15', '2024-06-30'],
        recommendations: [
          'Visit Nov-Feb for pleasant weather',
          'AC essential in hotels (non-AC rooms unbearable in summer)',
          'Drink plenty of water to avoid dehydration',
          'Beach visits best early morning or evening',
          'Temples can be very hot - wear light cotton'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Madurai': [
      {
        id: 'madurai-meenakshi-temple',
        type: 'info',
        severity: 'info',
        title: 'Meenakshi Temple - Dress Code & Timing',
        message: 'Strict dress code and darshan timing at Meenakshi Temple',
        recommendations: [
          'Dress code: No shorts, sleeveless tops (men must wear shirts)',
          'Remove footwear at entrance (paid shoe counter available)',
          'Early morning (6-7 AM) or evening (7-8 PM) less crowded',
          'Friday extra crowded (auspicious day for goddess)',
          'Cameras/phones not allowed inside sanctum'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Rameshwaram': [
      {
        id: 'rameshwaram-temple-ritual',
        type: 'info',
        severity: 'info',
        title: 'Temple Bath Ritual - 22 Wells',
        message: '22 holy wells bath ritual takes 2-3 hours',
        recommendations: [
          'Carry extra clothes (will get completely wet)',
          'Paid facility provides bucket, towels, changing room',
          'Not mandatory - can skip if uncomfortable',
          'Best done early morning (less crowded)',
          'Temple priests offer guidance (optional donation)'
        ],
        created_at: new Date().toISOString()
      },
      {
        id: 'rameshwaram-dhanushkodi',
        type: 'safety',
        severity: 'warning',
        title: 'Dhanushkodi - Last Drivable Point',
        message: 'Dhanushkodi road ends at sea, no barriers',
        recommendations: [
          'Drive carefully - sand and water can be confusing',
          'Do not drive beyond marked zone (can get stuck)',
          'High tide can flood road - check tide timings',
          '4x4 recommended for beach driving',
          'Return before sunset (no lights, difficult navigation)'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Kanyakumari': [
      {
        id: 'kanyakumari-sunrise-vivekananda-rock',
        type: 'info',
        severity: 'info',
        title: 'Sunrise Viewing - Ferry Timing',
        message: 'Vivekananda Rock Memorial ferry starts at 8 AM, can\'t see sunrise from rock',
        recommendations: [
          'Watch sunrise from mainland beach (6:15-6:30 AM)',
          'Vivekananda Rock visit after sunrise (ferry 8 AM-4 PM)',
          'Long queues for ferry on weekends',
          'Sunset point gets very crowded (arrive 1 hour early)',
          'Swimming dangerous (strong currents, sharks)'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Pondicherry': [
      {
        id: 'pondicherry-auroville',
        type: 'info',
        severity: 'info',
        title: 'Auroville Matrimandir - Advance Booking',
        message: 'Matrimandir inner chamber requires advance online booking',
        recommendations: [
          'Book online 3-4 days in advance (limited slots)',
          'Viewing gallery open without booking',
          'Strict silence inside - meditative atmosphere',
          'White/light colored clothes preferred',
          'Photography not allowed'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Thanjavur': [
      {
        id: 'thanjavur-brihadeshwara-temple',
        type: 'info',
        severity: 'info',
        title: 'Big Temple - UNESCO Heritage Site',
        message: 'Brihadeshwara Temple best visited early morning',
        recommendations: [
          'Visit 6-8 AM for best light and fewer crowds',
          'Archaeological museum nearby (worth visiting)',
          'Audio guide available (recommended for history)',
          'Allow 2-3 hours for complete exploration'
        ],
        created_at: new Date().toISOString()
      }
    ],

    // ========== SOUTH INDIA - ANDHRA PRADESH ==========
    
    'Visakhapatnam': [
      {
        id: 'vizag-beaches',
        type: 'info',
        severity: 'info',
        title: 'Beach Safety & Best Beaches',
        message: 'Vizag has multiple beaches with varying safety levels',
        recommendations: [
          'RK Beach safest for swimming (lifeguards present)',
          'Yarada Beach beautiful but strong currents',
          'Avoid swimming during monsoon (June-Sep)',
          'Try local Andhra seafood at beach shacks'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Hyderabad': [
      {
        id: 'hyderabad-ramadan',
        type: 'festival',
        severity: 'info',
        title: 'Ramadan - Haleem & Ramadan Food Festival',
        message: 'Ramadan month brings famous Haleem festival',
        affected_dates: ['2024-03-11', '2024-04-09'],
        recommendations: [
          'Try famous Haleem (available only during Ramadan)',
          'Charminar area extremely crowded during Iftar time',
          'Restaurants may have modified hours',
          'Pista House, Shah Ghouse are famous Haleem spots',
          'Long queues at popular places - arrive early'
        ],
        created_at: new Date().toISOString()
      }
    ],

    // ========== EAST INDIA ==========
    
    'Kolkata': [
      {
        id: 'kolkata-durga-puja',
        type: 'festival',
        severity: 'critical',
        title: 'Durga Puja - Biggest Festival',
        message: 'Durga Puja (Sep-Oct) is THE festival in Kolkata - city transforms completely',
        affected_dates: ['2024-10-09', '2024-10-13'],
        recommendations: [
          'Book hotels 2-3 months in advance',
          'Prices triple during puja week',
          'Roads closed for pandal displays',
          'Best time to visit - beautiful decorations',
          'Crowds everywhere, especially evenings',
          'Plan 2-3 hours just to reach nearby locations'
        ],
        created_at: new Date().toISOString()
      },
      {
        id: 'kolkata-monsoon',
        type: 'weather',
        severity: 'warning',
        title: 'Monsoon Waterlogging',
        message: 'Kolkata prone to severe waterlogging during monsoon',
        affected_dates: ['2024-07-01', '2024-09-15'],
        recommendations: [
          'Many areas flood after heavy rain',
          'Carry waterproof bags for electronics',
          'Avoid low-lying areas during heavy rain',
          'Traffic comes to standstill during flooding'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Darjeeling': [
      {
        id: 'darjeeling-toy-train',
        type: 'info',
        severity: 'info',
        title: 'Toy Train - UNESCO Heritage',
        message: 'Darjeeling Himalayan Railway booking essential in peak season',
        recommendations: [
          'Book tickets 2-3 weeks in advance online',
          'First class tickets include window seats',
          'Full journey (8 hours) vs Joy Ride (2 hours)',
          'Joy ride more practical for most tourists',
          'May-June most beautiful (rhododendrons in bloom)'
        ],
        created_at: new Date().toISOString()
      },
      {
        id: 'darjeeling-kanchenjunga-view',
        type: 'weather',
        severity: 'info',
        title: 'Kanchenjunga Viewpoint - Weather Dependent',
        message: 'Mountain view only clear Oct-Nov and Mar-May',
        affected_dates: ['2024-06-15', '2024-09-30'],
        recommendations: [
          'Monsoon clouds block mountain views completely',
          'Tiger Hill sunrise: Book jeep night before',
          'Winter (Dec-Feb): Best mountain views but very cold',
          'Carry binoculars for better viewing'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Puri': [
      {
        id: 'puri-rath-yatra',
        type: 'festival',
        severity: 'critical',
        title: 'Rath Yatra - Mega Festival',
        message: 'Puri Rath Yatra attracts 1 million+ pilgrims',
        affected_dates: ['2024-07-07', '2024-07-15'],
        recommendations: [
          'Impossible to find accommodation during Rath Yatra',
          'Book 4-6 months in advance or stay in Bhubaneswar',
          'Massive crowds - risk of stampede',
          'Roads completely blocked',
          'Bring minimum luggage, keep valuables secure'
        ],
        created_at: new Date().toISOString()
      },
      {
        id: 'puri-beach-safety',
        type: 'safety',
        severity: 'warning',
        title: 'Beach - Strong Currents, Deaths Common',
        message: 'Puri beach has very strong undercurrents, many drowning deaths every year',
        recommendations: [
          'Do NOT swim beyond knee-deep water',
          'Ignore claims of "safe swimming zones"',
          'Lifeguards present but currents extremely strong',
          'Children must be supervised at all times',
          'Best to just walk on beach, not swim'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Digha': [
      {
        id: 'digha-beach',
        type: 'info',
        severity: 'info',
        title: 'Budget Beach Destination',
        message: 'Digha is popular budget beach resort for Bengal tourists',
        recommendations: [
          'Expect crowds especially on weekends',
          'New Digha beach cleaner than Old Digha',
          'Water not very clean - swimming not recommended',
          'Good for beach walks and seafood',
          'Visit nearby Shankarpur for quieter beaches'
        ],
        created_at: new Date().toISOString()
      }
    ],

    // ========== NORTHEAST INDIA ==========
    
    'Gangtok': [
      {
        id: 'gangtok-permit',
        type: 'info',
        severity: 'warning',
        title: 'Protected Area Permit Required',
        message: 'Foreigners need Protected Area Permit, Indians need Sikkim permit for restricted areas',
        recommendations: [
          'Indians: Permits arranged by tour operators',
          'Foreigners: PAP required (get from Sikkim Tourism)',
          'Tsomgo Lake, Nathula Pass require permits',
          'Carry multiple photocopies of permits',
          'Border areas require military permissions'
        ],
        created_at: new Date().toISOString()
      },
      {
        id: 'gangtok-altitude',
        type: 'health',
        severity: 'warning',
        title: 'Altitude Sickness Risk',
        message: 'Gangtok at 5,500 ft, higher areas like Tsomgo Lake at 12,000 ft',
        recommendations: [
          'Acclimatize 1 day in Gangtok before high-altitude trips',
          'Stay hydrated, avoid alcohol first day',
          'Carry Diamox (altitude sickness medication)',
          'Descend immediately if severe headache/nausea occurs',
          'Elderly and heart patients: Consult doctor first'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Shillong': [
      {
        id: 'shillong-living-root-bridges',
        type: 'info',
        severity: 'info',
        title: 'Living Root Bridges - Trekking Required',
        message: 'Famous root bridges require 2-4 hours of steep trekking',
        recommendations: [
          'Moderate to high fitness level required',
          'Wear proper trekking shoes (path very slippery when wet)',
          'Carry water and energy bars',
          'Start early morning (gets very hot by noon)',
          'Monsoon: Path dangerous due to leeches and slippery rocks'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Agartala': [
      {
        id: 'agartala-connectivity',
        type: 'info',
        severity: 'info',
        title: 'Limited Connectivity',
        message: 'Agartala is capital of Tripura, limited transportation options',
        recommendations: [
          'Direct flights from limited cities only',
          'Train connectivity limited - plan well',
          'Hire car for local sightseeing (cabs limited)',
          'Neermahal best attraction (book boat in advance)',
          'Best time to visit: Oct-March'
        ],
        created_at: new Date().toISOString()
      }
    ],

    // ========== MADHYA PRADESH ==========
    
    'Khajuraho': [
      {
        id: 'khajuraho-dance-festival',
        type: 'festival',
        severity: 'info',
        title: 'Khajuraho Dance Festival - Cultural Extravaganza',
        message: 'Annual classical dance festival (Feb) against temple backdrop',
        affected_dates: ['2024-02-20', '2024-02-26'],
        recommendations: [
          'Book hotels 1-2 months in advance',
          'Evening performances at temple complex',
          'Weather perfect in February',
          'Combine temple tour with dance festival'
        ],
        created_at: new Date().toISOString()
      }
    ],

    'Bhopal': [
      {
        id: 'bhopal-gas-memorial',
        type: 'info',
        severity: 'info',
        title: 'Bhopal Gas Tragedy Memorial',
        message: 'Remember India\'s worst industrial disaster (1984)',
        recommendations: [
          'Memorial near Union Carbide factory site',
          'Museum documents tragedy (emotional visit)',
          'Best visited with guide for context',
          'Respectful behavior expected'
        ],
        created_at: new Date().toISOString()
      }
    ],

    // ========== BIHAR ==========
    
    'Bodh Gaya': [
      {
        id: 'bodh-gaya-kalachakra',
        type: 'festival',
        severity: 'critical',
        title: 'Dalai Lama Kalachakra - Once Every Few Years',
        message: 'When Dalai Lama conducts Kalachakra, 200,000+ Buddhists arrive',
        recommendations: [
          'Accommodation impossible to find during event',
          'Book 6+ months in advance if event scheduled',
          'Simple dharma teachings more common (check schedule)',
          'Normal times: Peaceful, meditative atmosphere'
        ],
        created_at: new Date().toISOString()
      }
    ],
  };

  constructor() {}

  /**
   * Get alerts for specific destination and dates
   */
  getAlerts(destination: string, dates: string[]): Observable<TravelAlert[]> {
    const alerts: TravelAlert[] = [];

    // Normalize destination name
    const normalizedDestination = this.normalizeDestination(destination);

    // Add location-specific alerts
    const locationAlerts = this.COMMON_ALERTS[normalizedDestination] || [];
    alerts.push(...locationAlerts.filter(alert => 
      this.isAlertRelevant(alert, dates)
    ));

    // Check for monument closures
    const closureAlerts = this.checkMonumentClosures(normalizedDestination, dates);
    alerts.push(...closureAlerts);

    // Add safety advisories
    const safetyAlerts = this.getSafetyAdvisories(normalizedDestination);
    alerts.push(...safetyAlerts);

    return of(alerts);
  }

  /**
   * Check if monuments are closed on travel dates
   */
  checkMonumentClosures(destination: string, dates: string[]): TravelAlert[] {
    const alerts: TravelAlert[] = [];

    for (const [monument, closedDays] of Object.entries(this.MONUMENT_CLOSURES)) {
      const monumentCity = monument.toLowerCase().split(' ')[0];
      if (!destination.toLowerCase().includes(monumentCity)) {
        continue;
      }

      const affectedDates = dates.filter(date => {
        const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'long' });
        return closedDays.includes(dayName);
      });

      if (affectedDates.length > 0) {
        alerts.push({
          id: `closure-${monument.replace(/\s+/g, '-').toLowerCase()}`,
          type: 'closure',
          severity: 'warning',
          title: `${monument} Closure Alert`,
          message: `${monument} is closed on ${closedDays.join(', ')}. Your travel dates include ${affectedDates.length} closure day(s).`,
          affected_dates: affectedDates,
          affected_locations: [monument],
          recommendations: [
            `Plan visit on ${this.getAlternativeDays(closedDays)}`,
            'Book tickets online in advance to avoid queues on open days',
            'Check official website for any special closure announcements'
          ],
          created_at: new Date().toISOString()
        });
      }
    }

    return alerts;
  }

  /**
   * Get safety advisories for destination
   */
  getSafetyAdvisories(destination: string): TravelAlert[] {
    // Safety advisories are already included in COMMON_ALERTS
    // This method kept for backward compatibility
    return [];
  }

  /**
   * Create custom alert
   */
  createAlert(alert: Partial<TravelAlert>): TravelAlert {
    return {
      id: alert.id || `custom-${Date.now()}`,
      type: alert.type || 'info',
      severity: alert.severity || 'info',
      title: alert.title || 'Travel Advisory',
      message: alert.message || '',
      affected_dates: alert.affected_dates || [],
      affected_locations: alert.affected_locations || [],
      recommendations: alert.recommendations || [],
      created_at: new Date().toISOString()
    };
  }

  // ===== PRIVATE HELPER METHODS =====

  /**
   * Normalize destination name for matching
   */
  private normalizeDestination(destination: string): string {
    // Handle common aliases
    const aliases: { [key: string]: string } = {
      'bengaluru': 'Bangalore',
      'bombay': 'Mumbai',
      'calcutta': 'Kolkata',
      'mysuru': 'Mysore',
      'pondy': 'Pondicherry',
      'vizag': 'Visakhapatnam',
      'coorg': 'Madikeri'
    };

    const normalized = destination.trim();
    const lower = normalized.toLowerCase();

    return aliases[lower] || normalized;
  }

  /**
   * Check if alert is relevant for travel dates
   */
  private isAlertRelevant(alert: TravelAlert, dates: string[]): boolean {
    // If no affected dates specified, alert is always relevant
    if (!alert.affected_dates || alert.affected_dates.length === 0) return true;

    // Check if travel dates overlap with affected dates
    return dates.some(date => {
      const travelDate = new Date(date);
      return alert.affected_dates!.some(affectedDate => {
        const startAffected = new Date(affectedDate);
        // Allow some buffer (alerts remain relevant a few days before/after)
        return Math.abs(travelDate.getTime() - startAffected.getTime()) < (7 * 24 * 60 * 60 * 1000);
      });
    });
  }

  /**
   * Get alternative days when monument is open
   */
  private getAlternativeDays(closedDays: string[]): string {
    const allDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const openDays = allDays.filter(day => !closedDays.includes(day));
    return openDays.slice(0, 3).join(', ');
  }
}