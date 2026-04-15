import { Injectable } from '@angular/core';
import { Place } from 'src/app/interfaces/place';

@Injectable({
  providedIn: 'root',
})
export class Placeservice {
  private places: Place[] = [
    {
      id: 1,
      name: 'Taj Mahal',
      description: 'The Taj Mahal is an ivory-white marble mausoleum on the right bank of the river Yamuna in Agra. It was commissioned in 1631 by the Mughal emperor Shah Jahan to house the tomb of his favorite wife, Mumtaz Mahal. A UNESCO World Heritage Site and one of the Seven Wonders of the World.',
      rating: 4.8,
      image: 'assets/places/tajmahal.jpg',
      category_id: 1,
      location_id: 1,
      default_price: 5000,
      cut_price: 800,
      type: 'historical',
      address: 'Dharmapuri, Forest Colony, Tajganj',
      city: 'Agra',
      state: 'Uttar Pradesh',
      country: 'India',
      opening_hours: '6:00 AM - 7:00 PM (Closed on Fridays)',
      best_time_to_visit: 'October to March',
      duration: '2-3 Days',
      latitude: 27.1751,
      longitude: 78.0421,
      packages: [
        {
          id: 1,
          package_name: 'Taj Day Trip',
          tag: 'Best Seller',
          duration: '1 Day',
          price_per_person: 500,
          cut_price: 800,
          is_default: true,
          hotel: {
            name: 'Hotel Agra Inn',
            stars: 3,
            meals_included: ['Breakfast'],
            room_type: 'Standard Room'
          },
          itinerary: [
            {
              day: 1,
              title: 'Taj Mahal & Agra Fort',
              activities: [
                'Early morning Taj Mahal visit',
                'Guided tour of main mausoleum',
                'Agra Fort exploration',
                'Local bazaar visit',
                'Sunset view from Mehtab Bagh'
              ]
            }
          ],
          inclusions: ['Entry tickets', 'Professional guide', 'Breakfast', 'AC transport'],
          exclusions: ['Lunch & dinner', 'Personal expenses', 'Camera fee']
        },
        {
          id: 2,
          package_name: 'Agra Heritage Package',
          tag: 'Most Popular',
          duration: '2 Days / 1 Night',
          price_per_person: 1500,
          price_per_group: 6000,
          group_size: 5,
          cut_price: 2200,
          is_default: false,
          hotel: {
            name: 'Taj View Hotel',
            stars: 4,
            meals_included: ['Breakfast', 'Dinner'],
            room_type: 'Deluxe Room with Taj View'
          },
          itinerary: [
            {
              day: 1,
              title: 'Arrival & Taj Mahal',
              activities: [
                'Hotel check-in',
                'Taj Mahal guided tour',
                'Sunset photography session',
                'Welcome dinner'
              ]
            },
            {
              day: 2,
              title: 'Agra Fort & Fatehpur Sikri',
              activities: [
                'Breakfast at hotel',
                'Agra Fort tour',
                'Fatehpur Sikri excursion',
                'Shopping at local markets',
                'Departure'
              ]
            }
          ],
          inclusions: ['Hotel stay', 'Entry tickets', 'Expert guide', 'Breakfast & dinner', 'AC transport', 'Photography spots'],
          exclusions: ['Lunch', 'Flight/train tickets', 'Personal expenses']
        },
        {
          id: 3,
          package_name: 'Royal Agra VIP',
          tag: 'Premium',
          duration: '3 Days / 2 Nights',
          price_per_person: 4000,
          price_per_group: 15000,
          group_size: 5,
          cut_price: 5500,
          is_default: false,
          hotel: {
            name: 'The Oberoi Amarvilas',
            stars: 5,
            meals_included: ['Breakfast', 'Lunch', 'Dinner'],
            room_type: 'Premier Room with Taj View'
          },
          itinerary: [
            {
              day: 1,
              title: 'Luxury Arrival',
              activities: ['Airport pickup', '5-star check-in', 'Taj Mahal sunset tour', 'Rooftop dinner']
            },
            {
              day: 2,
              title: 'Deep Heritage Exploration',
              activities: ['Sunrise Taj visit', 'Agra Fort private tour', 'Mughal cuisine lunch', 'Mehtab Bagh evening']
            },
            {
              day: 3,
              title: 'Fatehpur Sikri & Departure',
              activities: ['Fatehpur Sikri tour', 'Souvenir shopping', 'Luxury departure transfer']
            }
          ],
          inclusions: ['5-star hotel', 'All meals', 'Private guide', 'All entries', 'Luxury transport', 'Photography session', 'Souvenirs'],
          exclusions: ['Flight tickets', 'Personal expenses', 'Spa services']
        }
      ]
    },
      {
      id: 3,
      name: 'Goa Beaches',
      description: 'Goa is famous for its stunning white-sand beaches, vibrant nightlife, and Portuguese-era churches. With over 100 beaches stretching along the Arabian Sea coastline, it offers the perfect blend of relaxation, adventure, and culture.',
      rating: 4.6,
      image: 'assets/places/goa-beaches.avif',
      category_id: 2,
      location_id: 3,
      default_price: 2500,
      cut_price: 4000,
      type: 'beach',
      address: 'Calangute Beach Road',
      city: 'Calangute',
      state: 'Goa',
      country: 'India',
      opening_hours: 'Open 24 hours',
      best_time_to_visit: 'November to February',
      duration: '3-5 Days',
      latitude: 15.5459,
      longitude: 73.7684,
      packages: [
        {
          id: 6,
          package_name: 'Goa Beach Escape',
          tag: 'Best Seller',
          duration: '3 Days / 2 Nights',
          price_per_person: 2500,
          price_per_group: 9000,
          group_size: 4,
          cut_price: 4000,
          is_default: true,
          hotel: {
            name: 'Goa Beach Resort',
            stars: 3,
            meals_included: ['Breakfast'],
            room_type: 'Sea View Room'
          },
          itinerary: [
            {
              day: 1,
              title: 'Arrival & North Goa Beaches',
              activities: ['Hotel check-in', 'Calangute Beach', 'Baga Beach water sports', 'Sunset at Anjuna', 'Night market']
            },
            {
              day: 2,
              title: 'South Goa & Heritage',
              activities: ['Palolem Beach visit', 'Old Goa churches tour', 'Spice plantation', 'Seafood dinner']
            },
            {
              day: 3,
              title: 'Water Sports & Departure',
              activities: ['Parasailing', 'Jet ski', 'Banana boat ride', 'Shopping at Panjim', 'Departure']
            }
          ],
          inclusions: ['Hotel stay', 'Breakfast', 'Water sports session', 'AC transport', 'Spice plantation entry'],
          exclusions: ['Lunch & dinner', 'Flight tickets', 'Personal expenses', 'Extra water sports']
        },
        {
          id: 7,
          package_name: 'Goa Party & Relax',
          tag: 'Most Popular',
          duration: '5 Days / 4 Nights',
          price_per_person: 5500,
          price_per_group: 20000,
          group_size: 4,
          cut_price: 7500,
          is_default: false,
          hotel: {
            name: 'The Leela Goa',
            stars: 5,
            meals_included: ['Breakfast', 'Dinner'],
            room_type: 'Deluxe Pool Villa'
          },
          itinerary: [
            {
              day: 1,
              title: 'Luxury Arrival',
              activities: ['Airport pickup', '5-star check-in', 'Welcome cocktails', 'Private beach evening']
            },
            {
              day: 2,
              title: 'North Goa Adventure',
              activities: ['Calangute & Baga beaches', 'Full water sports package', 'Fort Aguada', 'Beach shack dinner']
            },
            {
              day: 3,
              title: 'Heritage & Culture',
              activities: ['Old Goa churches', 'Panjim city walk', 'Spice plantation lunch', 'Casino night']
            },
            {
              day: 4,
              title: 'South Goa Serenity',
              activities: ['Palolem beach', 'Dolphin watching cruise', 'Sunset yoga', 'Farewell dinner']
            },
            {
              day: 5,
              title: 'Leisure & Departure',
              activities: ['Morning swim', 'Souvenir shopping', 'Airport transfer']
            }
          ],
          inclusions: ['5-star hotel', 'Breakfast & dinner', 'All transfers', 'Water sports', 'Dolphin cruise', 'Casino entry', 'Yoga session'],
          exclusions: ['Lunch', 'Flight tickets', 'Spa services', 'Personal expenses']
        }
      ]
    },
    {
      id: 4,
      name: 'Manali Hills',
      description: 'Manali is a stunning hill station nestled in the Kullu Valley of Himachal Pradesh. Surrounded by snow-capped mountains, dense forests, and rivers, it is a top destination for adventure seekers and nature lovers.',
      rating: 4.7,
      image: 'assets/places/manali.webp',
      category_id: 3,
      location_id: 4,
      default_price: 3000,
      cut_price: 5000,
      type: 'adventure',
      address: 'Mall Road, Old Manali',
      city: 'Manali',
      state: 'Himachal Pradesh',
      country: 'India',
      opening_hours: '8:00 AM - 6:00 PM',
      best_time_to_visit: 'May to June, December to February',
      duration: '4-6 Days',
      latitude: 32.2677,
      longitude: 77.1734,
      packages: [
        {
          id: 8,
          package_name: 'Manali Adventure Starter',
          tag: 'Best Seller',
          duration: '3 Days / 2 Nights',
          price_per_person: 3000,
          price_per_group: 11000,
          group_size: 4,
          cut_price: 5000,
          is_default: true,
          hotel: {
            name: 'Snow Valley Resort',
            stars: 3,
            meals_included: ['Breakfast', 'Dinner'],
            room_type: 'Mountain View Room'
          },
          itinerary: [
            {
              day: 1,
              title: 'Arrival & Old Manali',
              activities: ['Hotel check-in', 'Mall Road walk', 'Hadimba Temple', 'Local market', 'Bonfire evening']
            },
            {
              day: 2,
              title: 'Rohtang Pass Adventure',
              activities: ['Rohtang Pass excursion', 'Snow activities', 'Paragliding at Solang Valley', 'River rafting']
            },
            {
              day: 3,
              title: 'Kullu & Departure',
              activities: ['Kullu Valley drive', 'Rafting at Kullu', 'Shawl factory visit', 'Departure']
            }
          ],
          inclusions: ['Hotel stay', 'Breakfast & dinner', 'Rohtang permit', 'Paragliding', 'River rafting', 'AC transport'],
          exclusions: ['Lunch', 'Snow gear rental', 'Flight/train tickets', 'Personal expenses']
        },
        {
          id: 9,
          package_name: 'Manali Snow & Trek',
          tag: 'Most Popular',
          duration: '5 Days / 4 Nights',
          price_per_person: 6500,
          price_per_group: 24000,
          group_size: 4,
          cut_price: 9000,
          is_default: false,
          hotel: {
            name: 'Span Resort & Spa',
            stars: 4,
            meals_included: ['Breakfast', 'Lunch', 'Dinner'],
            room_type: 'Riverside Cottage'
          },
          itinerary: [
            {
              day: 1,
              title: 'Arrival & Acclimatization',
              activities: ['Airport/station pickup', 'Resort check-in', 'Hadimba Temple', 'Old Manali café evening']
            },
            {
              day: 2,
              title: 'Solang Valley Snow Day',
              activities: ['Solang Valley', 'Skiing session', 'Snow tubing', 'Cable car ride', 'Bonfire & BBQ']
            },
            {
              day: 3,
              title: 'Rohtang Pass',
              activities: ['Rohtang Pass excursion', 'Snow sports', 'Chandratal Lake view', 'Photography session']
            },
            {
              day: 4,
              title: 'Trekking Day',
              activities: ['Beas Kund Trek', 'Mountain picnic lunch', 'River rafting at Kullu', 'Spa evening']
            },
            {
              day: 5,
              title: 'Leisure & Departure',
              activities: ['Morning walk', 'Local shopping', 'Departure transfer']
            }
          ],
          inclusions: ['4-star resort', 'All meals', 'All adventure activities', 'Trekking guide', 'Rohtang permit', 'All transfers', 'Spa session'],
          exclusions: ['Flight tickets', 'Personal expenses', 'Extra activities']
        }
      ]
    },
    {
      id: 5,
      name: 'Jaipur Palace',
      description: 'Jaipur, the Pink City, is home to magnificent palaces and forts that reflect Rajputana heritage. The City Palace, Hawa Mahal, and Nahargarh Fort are must-see landmarks.',
      rating: 4.6,
      image: 'assets/places/jaipur-palace.jpg',
      category_id: 1,
      location_id: 5,
      default_price: 1500,
      cut_price: 2500,
      type: 'historical',
      address: 'City Palace Complex, Govind Marg',
      city: 'Jaipur',
      state: 'Rajasthan',
      country: 'India',
      opening_hours: '9:00 AM - 5:00 PM',
      best_time_to_visit: 'October to March',
      duration: '2-3 Days',
      latitude: 26.9124,
      longitude: 75.7873,
      packages: [
        {
          id: 10,
          package_name: 'Jaipur Royal Day Tour',
          tag: 'Best Seller',
          duration: '1 Day',
          price_per_person: 1500,
          cut_price: 2500,
          is_default: true,
          hotel: {
            name: 'Hotel Pink Palace',
            stars: 3,
            meals_included: ['Breakfast'],
            room_type: 'Heritage Room'
          },
          itinerary: [
            {
              day: 1,
              title: 'Pink City Highlights',
              activities: ['Amber Fort elephant ride', 'City Palace tour', 'Hawa Mahal visit', 'Jantar Mantar', 'Johari Bazaar shopping']
            }
          ],
          inclusions: ['Expert guide', 'Entry tickets', 'Elephant ride', 'Breakfast', 'AC transport'],
          exclusions: ['Lunch & dinner', 'Personal shopping', 'Camera fees']
        },
        {
          id: 11,
          package_name: 'Rajasthan Heritage Package',
          tag: 'Most Popular',
          duration: '3 Days / 2 Nights',
          price_per_person: 4500,
          price_per_group: 16000,
          group_size: 4,
          cut_price: 6500,
          is_default: false,
          hotel: {
            name: 'Rambagh Palace',
            stars: 5,
            meals_included: ['Breakfast', 'Dinner'],
            room_type: 'Royal Suite'
          },
          itinerary: [
            {
              day: 1,
              title: 'Jaipur Forts & Palaces',
              activities: ['Amber Fort', 'Jaigarh Fort', 'City Palace', 'Royal dinner']
            },
            {
              day: 2,
              title: 'Culture & Bazaars',
              activities: ['Hawa Mahal', 'Jantar Mantar', 'Block printing workshop', 'Gem & jewelry market', 'Cultural show']
            },
            {
              day: 3,
              title: 'Nahargarh & Departure',
              activities: ['Nahargarh Fort sunrise', 'Birla Mandir', 'Local breakfast', 'Departure']
            }
          ],
          inclusions: ['5-star palace hotel', 'Breakfast & dinner', 'All entry tickets', 'Expert guide', 'Elephant ride', 'Cultural show', 'AC transport'],
          exclusions: ['Lunch', 'Flight tickets', 'Personal shopping', 'Spa']
        }
      ]
    },
    {
      id: 6,
      name: 'Darjeeling',
      description: 'Darjeeling is a breathtaking hill station in the eastern Himalayas, famous for its stunning sunrise views, world-renowned tea gardens, and the iconic Darjeeling Himalayan Railway.',
      rating: 4.5,
      image: 'assets/places/darjeeling.webp',
      category_id: 4,
      location_id: 6,
      default_price: 2000,
      cut_price: 3000,
      type: 'nature',
      address: 'Chowbasta, Darjeeling',
      city: 'Darjeeling',
      state: 'West Bengal',
      country: 'India',
      opening_hours: '5:00 AM - 6:00 PM',
      best_time_to_visit: 'April to June, September to November',
      duration: '3-4 Days',
      latitude: 27.0360,
      longitude: 88.2627,
      packages: [
        {
          id: 12,
          package_name: 'Darjeeling Sunrise Special',
          tag: 'Best Seller',
          duration: '2 Days / 1 Night',
          price_per_person: 2000,
          cut_price: 3000,
          is_default: true,
          hotel: {
            name: 'Windamere Hotel',
            stars: 4,
            meals_included: ['Breakfast', 'Dinner'],
            room_type: 'Mountain View Room'
          },
          itinerary: [
            {
              day: 1,
              title: 'Arrival & Tea Gardens',
              activities: ['Hotel check-in', 'Happy Valley Tea Estate tour', 'Tea tasting session', 'Mall Road walk', 'Chowrasta evening']
            },
            {
              day: 2,
              title: 'Sunrise & Toy Train',
              activities: ['Tiger Hill sunrise (4 AM)', 'Batasia Loop', 'Toy train ride', 'Himalayan Mountaineering Institute', 'Departure']
            }
          ],
          inclusions: ['Hotel stay', 'Breakfast & dinner', 'Toy train ticket', 'Tea estate entry', 'Sunrise jeep transfer', 'Guide'],
          exclusions: ['Lunch', 'Personal expenses', 'Flight/train tickets']
        },
        {
          id: 13,
          package_name: 'Darjeeling Complete Experience',
          tag: 'Most Popular',
          duration: '4 Days / 3 Nights',
          price_per_person: 5000,
          price_per_group: 18000,
          group_size: 4,
          cut_price: 7000,
          is_default: false,
          hotel: {
            name: 'Mayfair Darjeeling',
            stars: 5,
            meals_included: ['Breakfast', 'Lunch', 'Dinner'],
            room_type: 'Himalayan Suite'
          },
          itinerary: [
            {
              day: 1,
              title: 'Arrival & Exploration',
              activities: ['Luxury check-in', 'Tea garden walk', 'Local market', 'Welcome dinner with Himalayan views']
            },
            {
              day: 2,
              title: 'Sunrise & Heritage',
              activities: ['Tiger Hill sunrise', 'Batasia Loop', 'Ghoom Monastery', 'Peace Pagoda', 'Evening tea session']
            },
            {
              day: 3,
              title: 'Toy Train & Sikkim Day Trip',
              activities: ['Joy ride on Toy Train', 'Mirik Lake excursion', 'Flower gardens', 'Cultural show']
            },
            {
              day: 4,
              title: 'Leisure & Departure',
              activities: ['Morning yoga with Himalayan view', 'Souvenir shopping', 'Departure']
            }
          ],
          inclusions: ['5-star hotel', 'All meals', 'Toy train', 'All entries', 'Sunrise transfer', 'Sikkim day trip', 'Cultural show', 'Yoga session', 'Expert guide'],
          exclusions: ['Flight tickets', 'Personal expenses', 'Extra excursions']
        }
      ]
    }
  ];

  constructor() {}

  getAllPlaces(): Place[] {
    return this.places;
  }

  getPlaceById(id: number): Place | undefined {
    return this.places.find(p => p.id === id);
  }

  getPlacesByCategory(categoryId: number): Place[] {
    return this.places.filter(p => p.category_id === categoryId);
  }

  getPlacesByType(type: string): Place[] {
    return this.places.filter(p => p.type === type);
  }

  searchPlaces(query: string): Place[] {
    const q = query.toLowerCase();
    return this.places.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.city?.toLowerCase().includes(q) ||
      p.state?.toLowerCase().includes(q)
    );
  }
}