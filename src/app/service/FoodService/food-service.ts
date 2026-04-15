import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { RestaurantRecommendation } from '../../interfaces/travel';

@Injectable({
  providedIn: 'root'
})
export class FoodService {
  
  

  constructor(private http: HttpClient) {}

  /**
   * Get restaurant recommendations for a city
   */
  getRestaurants(
    city: string,
    dietaryPreference?: ('veg' | 'non-veg' | 'jain' | 'vegan')[],
    cuisine?: string
  ): Observable<RestaurantRecommendation[]> {
    return of(this.getMockRestaurants(city, dietaryPreference));
  }

  /**
   * Get must-try local dishes for a region
   */
  getLocalSpecialties(city: string): string[] {
    const specialties: { [key: string]: string[] } = {
      // Uttarakhand
      'Haridwar': ['Aloo Puri', 'Kachori Sabzi', 'Chole Bhature', 'Lassi', 'Bedmi Puri'],
      'Rishikesh': ['Rajma Chawal', 'Garhwali Thali', 'Singodi', 'Bal Mithai', 'Aloo Ke Gutke'],
      'Nainital': ['Bhatt ki Churkani', 'Ras', 'Bal Mithai', 'Gulgula', 'Dubuk'],
      'Mussoorie': ['Maggi at Mall Road', 'Momos', 'Garhwal ka Fannah', 'Singori', 'Kandalee Ka Saag'],
      'Auli': ['Gahat ki Dal', 'Dubuk', 'Chainsoo', 'Kafuli', 'Jhangora ki Kheer'],
      'Almora': ['Bal Mithai', 'Singodi', 'Bhatt ki Churkani', 'Ras', 'Dubuk'],
      
      // Uttar Pradesh
      'Mathura': ['Mathura Peda', 'Aloo Tikki', 'Bedmi Puri', 'Kachori', 'Dahi Vada'],
      'Agra': ['Petha', 'Bedai', 'Dalmoth', 'Panchi Petha', 'Agra ka Parantha'],
      'Lucknow': ['Tunday Kababi', 'Biryani', 'Kulfi Faluda', 'Basket Chaat', 'Sheermal'],
      'Vrindavan': ['Makhan Mishri', 'Rabri', 'Peda', 'Kachori', 'Lassi'],
      'Varanasi': ['Kachori Sabzi', 'Tamatar Chaat', 'Malaiyo', 'Lassi', 'Banarasi Paan'],
      'Ayodhya': ['Ram Ladoo', 'Kachori', 'Pedha', 'Balushahi', 'Shrikhand'],
      
      // Madhya Pradesh
      'Khajuraho': ['Bhutte ka Kees', 'Poha Jalebi', 'Dal Bafla', 'Mawa Bati', 'Sabudana Khichdi'],
      'Bhopal': ['Bhopali Paan', 'Poha', 'Kebabs', 'Biryani', 'Jalebi'],
      'Gwalior': ['Poha', 'Dal Bafla', 'Kachori', 'Kusli', 'Jalebi'],
      'Ujjain': ['Poha', 'Sabudana Khichdi', 'Bhutta Kees', 'Dal Bafla', 'Mawa Bati'],
      
      // Rajasthan
      'Jaipur': ['Dal Baati Churma', 'Laal Maas', 'Ghewar', 'Pyaaz Kachori', 'Mirchi Vada'],
      'Ajmer': ['Sohan Halwa', 'Kachori', 'Dal Baati', 'Mawa Kachori', 'Milk Cake'],
      'Udaipur': ['Dal Baati Churma', 'Gatte ki Sabzi', 'Ker Sangri', 'Mirchi Vada', 'Malpua'],
      'Jaisalmer': ['Dal Baati Churma', 'Ker Sangri', 'Ghotua Ladoo', 'Pyaaz Kachori', 'Makhania Lassi'],
      'Jodhpur': ['Mirchi Vada', 'Makhaniya Lassi', 'Pyaaz Kachori', 'Mawa Kachori', 'Dal Baati Churma'],
      'Mount Abu': ['Dal Baati Churma', 'Gatte ki Sabzi', 'Rajasthani Thali', 'Dilkhushal', 'Churma Ladoo'],
      'Pushkar': ['Malpua', 'Kachori', 'Dal Baati Churma', 'Lassi', 'Gulab Jamun'],
      'Bikaner': ['Bikaneri Bhujia', 'Rasgulla', 'Kachori', 'Raj Kachori', 'Ghevar'],
      'Ranthambore': ['Dal Baati Churma', 'Laal Maas', 'Gatte ki Sabzi', 'Ker Sangri', 'Ghewar'],
      
      // Karnataka
      'Bangalore': ['Masala Dosa', 'Bisi Bele Bath', 'Ragi Mudde', 'Filter Coffee', 'Mysore Pak'],
      'Mysore': ['Mysore Pak', 'Mysore Masala Dosa', 'Ragi Mudde', 'Obbattu', 'Kesari Bath'],
      'Coorg': ['Pandi Curry', 'Kadambuttu', 'Noolputtu', 'Bamboo Shoot Curry', 'Paputtu'],
      'Hampi': ['Jolada Rotti', 'Bisi Bele Bath', 'Holige', 'Gojju', 'Coconut Chutney'],
      'Madikeri': ['Pandi Curry', 'Kadambuttu', 'Bamboo Shoot Pickle', 'Akki Otti', 'Paputtu'],
      'Shimoga (Shivamogga)': ['Jolada Rotti', 'Bisi Bele Bath', 'Holige', 'Neer Dosa', 'Kane Rava Fry'],
      
      // Tamil Nadu
      'Chennai': ['Idli-Sambar', 'Chettinad Chicken', 'Filter Coffee', 'Sundal', 'Pongal'],
      'Madurai': ['Jigarthanda', 'Paruthi Paal', 'Kari Dosa', 'Mutton Chukka', 'Kola Urundai'],
      'Rameshwaram': ['Fish Curry', 'Prawn Fry', 'Crab Masala', 'Idiyappam', 'Parotta'],
      'Kanyakumari': ['Fish Fry', 'Nandu Rasam', 'Banana Chips', 'Appam with Stew', 'Payasam'],
      'Ooty': ['Varkey', 'Homemade Chocolates', 'Eucalyptus Oil Candy', 'Nilgiri Tea', 'Mushroom Dishes'],
      'Thanjavur': ['Tanjore Ponni Rice', 'Chettinad Chicken', 'Dosai', 'Sambhar', 'Paal Payasam'],
      'Pondicherry': ['French Baguette', 'Crepes', 'Prawn Malai Curry', 'Croissants', 'Seafood Platter'],
      'Kodaikanal': ['Homemade Chocolates', 'Eucalyptus Oil Drops', 'Mushroom Dishes', 'Pears', 'Plums'],
      'Mahabalipuram': ['Seafood Platter', 'Fish Fry', 'Prawn Curry', 'Dosa', 'Filter Coffee'],
      
      // Kerala
      'Kochi': ['Appam with Stew', 'Fish Moilee', 'Kerala Sadya', 'Prawns Fry', 'Puttu'],
      'Munnar': ['Tea', 'Appam', 'Idiyappam', 'Puttu', 'Banana Chips'],
      'Alleppey': ['Karimeen Pollichathu', 'Appam', 'Fish Curry', 'Prawns Roast', 'Payasam'],
      'Kovalam': ['Fish Curry', 'Prawns Fry', 'Appam', 'Beef Fry', 'Banana Chips'],
      'Thekkady': ['Spice-infused Curry', 'Bamboo Rice', 'Appam', 'Karimeen Fry', 'Ela Ada'],
      'Wayanad': ['Bamboo Biriyani', 'Kappa with Fish Curry', 'Pazham Pori', 'Banana Halwa', 'Puttu'],
      'Poovar': ['Karimeen Pollichathu', 'Fish Moilee', 'Appam', 'Prawns Curry', 'Coconut Barfi'],
      'Varkala': ['Fish Curry', 'Prawns Fry', 'Banana Chips', 'Appam', 'Payasam'],
      
      // West Bengal
      'Kolkata': ['Rosogolla', 'Fish Curry', 'Kathi Rolls', 'Mishti Doi', 'Sandesh'],
      'Darjeeling': ['Momos', 'Thukpa', 'Darjeeling Tea', 'Churpee', 'Sel Roti'],
      'Digha': ['Fish Fry', 'Prawn Malai Curry', 'Crab Masala', 'Chingri Bhapa', 'Sandesh'],
      'Sundarbans': ['Fish Curry', 'Chingri Malai Curry', 'Hilsa Fry', 'Crab Curry', 'Panta Bhat'],
      
      // Bihar & Jharkhand
      'Bodh Gaya': ['Litti Chokha', 'Sattu Paratha', 'Khaja', 'Thekua', 'Dal Puri'],
      'Patna': ['Litti Chokha', 'Sattu Paratha', 'Fish Curry', 'Champaran Mutton', 'Khaja'],
      'Ranchi': ['Litti Chokha', 'Dhuska', 'Thekua', 'Arsa Roti', 'Pitha'],
      
      // Northeast India
      'Shillong': ['Jadoh', 'Dohkhlieh', 'Tungrymbai', 'Momos', 'Pukhlein'],
      'Agartala': ['Mui Borok', 'Gudok', 'Berma', 'Fish Curry', 'Bamboo Shoot Fry'],
      'Guwahati': ['Masor Tenga', 'Khar', 'Pitha', 'Duck Curry', 'Bamboo Shoot Curry'],
      'Gangtok': ['Momos', 'Thukpa', 'Gundruk', 'Kinema', 'Chhurpi'],
      'Cherrapunji': ['Jadoh', 'Dohkhlieh', 'Tungrymbai', 'Pukhlein', 'Momos'],
      'Tawang': ['Momos', 'Thukpa', 'Zan', 'Khapse', 'Butter Tea'],
      
      // Maharashtra
      'Mumbai': ['Vada Pav', 'Pav Bhaji', 'Bhel Puri', 'Bombay Duck', 'Misal Pav'],
      'Pune': ['Misal Pav', 'Vada Pav', 'Mastani', 'Puneri Bhakarwadi', 'Sabudana Khichdi'],
      'Lonavala': ['Chikki', 'Vada Pav', 'Corn Bhel', 'Maggi', 'Fudge'],
      'Nashik': ['Misal Pav', 'Zunka Bhakri', 'Poha', 'Sabudana Vada', 'Kothimbir Vadi'],
      'Shirdi': ['Prasad Ladoo', 'Sabudana Khichdi', 'Misal Pav', 'Puran Poli', 'Shrikhand'],
      'Matheran': ['Chikki', 'Vada Pav', 'Dabeli', 'Corn on Cob', 'Pav Bhaji'],
      'Mahabaleshwar': ['Strawberries', 'Chikki', 'Corn Pattice', 'Strawberry Cream', 'Vada Pav'],
      'Aurangabad': ['Naan Khaliya', 'Biryani', 'Sheermal', 'Dal Pakwan', 'Jalebi'],
      'Ajanta and Ellora Caves': ['Naan Khaliya', 'Biryani', 'Sheermal', 'Bhakri', 'Pitla'],
      'Alibaug': ['Seafood Platter', 'Sol Kadhi', 'Modak', 'Ukdiche Modak', 'Kokum Sherbet'],
      
      // Goa
      'Goa': ['Fish Curry Rice', 'Vindaloo', 'Xacuti', 'Bebinca', 'Feni'],
      
      // Himachal Pradesh
      'Shimla': ['Siddu', 'Chana Madra', 'Babru', 'Aktori', 'Patande'],
      'Dharamshala': ['Momos', 'Thukpa', 'Tingmo', 'Madra', 'Siddu'],
      'Mcleodganj': ['Momos', 'Thukpa', 'Tibetan Bread', 'Thenthuk', 'Butter Tea'],
      'Manali': ['Siddu', 'Trout Fish', 'Momos', 'Chana Madra', 'Aktori'],
      'Kasauli': ['Siddu', 'Chana Madra', 'Babru', 'Mittha', 'Himachali Khatta'],
      'Dalhousie': ['Madra', 'Siddu', 'Chha Gosht', 'Kullu Trout', 'Patande'],
      'Kullu': ['Siddu', 'Babru', 'Aktori', 'Chha Gosht', 'Tudkiya Bhath'],
      'Spiti': ['Thukpa', 'Momos', 'Skyu', 'Chutagi', 'Butter Tea'],
      'Kinnaur': ['Chilta', 'Aktori', 'Siddu', 'Patande', 'Chha Gosht'],
      'Chail': ['Siddu', 'Chana Madra', 'Trout Fish', 'Aktori', 'Madra'],
      'Nahan': ['Siddu', 'Chana Madra', 'Aktori', 'Patande', 'Madra'],
      
      // Jammu & Kashmir
      'Jammu': ['Rajma Chawal', 'Kalari Kulcha', 'Patisa', 'Cham Cham', 'Khatta Meat'],
      'Srinagar': ['Rogan Josh', 'Dum Aloo', 'Gushtaba', 'Kahwa', 'Modur Pulao'],
      'Leh': ['Thukpa', 'Momos', 'Skyu', 'Tigmo', 'Butter Tea'],
      'Amarnath': ['Rajma Chawal', 'Dum Aloo', 'Kahwa', 'Rogan Josh', 'Kheer'],
      'Pahalgam': ['Rogan Josh', 'Dum Aloo', 'Yakhni', 'Modur Pulao', 'Kahwa'],
      'Gulmarg': ['Rogan Josh', 'Gushtaba', 'Dum Aloo', 'Kahwa', 'Yakhni'],
      
      // Andhra Pradesh & Telangana
      'Hyderabad': ['Hyderabadi Biryani', 'Haleem', 'Irani Chai', 'Osmania Biscuits', 'Double Ka Meetha'],
      'Visakhapatnam': ['Bamboo Chicken', 'Pappu Charu', 'Gongura Pachadi', 'Boorelu', 'Pesarattu'],
      'Tirupati': ['Laddu Prasadam', 'Pulihora', 'Pongal', 'Vada', 'Sweet Pongal'],
      
      // Gujarat
      'Ahmedabad': ['Dhokla', 'Khandvi', 'Fafda-Jalebi', 'Thepla', 'Undhiyu'],
      'Dwarka': ['Gujarati Thali', 'Dhokla', 'Khandvi', 'Mohanthal', 'Shrikhand'],
      'Somnath': ['Gujarati Thali', 'Dhokla', 'Khandvi', 'Penda', 'Fafda'],
      'Kutch': ['Dabeli', 'Gujarati Thali', 'Kachori', 'Khaman', 'Jalebi'],
      
      // Odisha
      'Puri': ['Mahaprasad', 'Dahi Vada', 'Rasagola', 'Chhena Poda', 'Khicede'],
      'Bhubaneswar': ['Dahi Vada Aloo Dum', 'Chhena Poda', 'Rasagola', 'Pakhala Bhata', 'Khicede'],
      'Konark': ['Chhena Gaja', 'Rasagola', 'Chhena Poda', 'Santula', 'Khicede'],
      
      // Delhi NCR
      'Delhi': ['Butter Chicken', 'Chole Bhature', 'Paranthewali Gali Parathas', 'Kebabs', 'Chaat'],
      'Noida': ['Chole Bhature', 'Chaat', 'Momos', 'Butter Chicken', 'Kebabs'],
      'Gurgaon': ['Butter Chicken', 'Kebabs', 'Biryani', 'Chaat', 'Paratha'],
      
      // Punjab & Haryana
      'Amritsar': ['Amritsari Kulcha', 'Lassi', 'Sarson da Saag', 'Makki di Roti', 'Chole Bhature'],
      'Chandigarh': ['Chole Bhature', 'Rajma Chawal', 'Butter Chicken', 'Lassi', 'Kulfi'],
      
      // Andaman & Nicobar
      'Andaman': ['Fish Curry', 'Coconut Prawn Curry', 'Crab Masala', 'Grilled Lobster', 'Amritsari Kulcha'],
      
      // Lakshadweep
      'Lakshadweep': ['Fish Curry', 'Octopus Fry', 'Coconut Toddy', 'Tuna Cutlet', 'Lobster Dishes']
    };

    return specialties[city] || ['Local cuisine', 'Street food', 'Regional thali'];
  }

  private getMockRestaurants(city: string, dietary?: any[]): RestaurantRecommendation[] {
    const restaurants: { [key: string]: RestaurantRecommendation[] } = {
      'Delhi': [
        {
          name: 'Karim\'s',
          cuisine: 'Mughlai',
          specialty_dishes: ['Mutton Korma', 'Kebabs', 'Nihari'],
          price_range: '₹₹',
          dietary_options: ['non-veg', 'halal'],
          rating: 4.3,
          location: 'Jama Masjid',
          opening_hours: '7:00 AM - 12:00 AM',
          must_try: true,
          distance_km: 2.5,
          contact: '+91-11-2326-4981'
        },
        {
          name: 'Saravana Bhavan',
          cuisine: 'South Indian',
          specialty_dishes: ['Masala Dosa', 'Filter Coffee', 'Idli Sambar'],
          price_range: '₹',
          dietary_options: ['veg'],
          rating: 4.2,
          location: 'Connaught Place',
          opening_hours: '8:00 AM - 11:00 PM',
          must_try: true,
          distance_km: 1.0
        },
        {
          name: 'Indian Accent',
          cuisine: 'Modern Indian',
          specialty_dishes: ['Meetha Achaar Pork Ribs', 'Blue Cheese Naan'],
          price_range: '₹₹₹',
          dietary_options: ['veg', 'non-veg'],
          rating: 4.6,
          location: 'Lodhi Hotel, Golf Course',
          opening_hours: '12:00 PM - 3:00 PM, 7:00 PM - 11:30 PM',
          must_try: true,
          distance_km: 5.0
        }
      ],
      'Mumbai': [
        {
          name: 'Britannia & Co.',
          cuisine: 'Parsi',
          specialty_dishes: ['Berry Pulao', 'Dhansak', 'Caramel Custard'],
          price_range: '₹₹',
          dietary_options: ['non-veg'],
          rating: 4.3,
          location: 'Ballard Estate',
          opening_hours: '11:30 AM - 4:00 PM',
          must_try: true,
          distance_km: 3.0
        },
        {
          name: 'Trishna',
          cuisine: 'Seafood',
          specialty_dishes: ['Butter Garlic Crab', 'Koliwada Prawns', 'Bombil Fry'],
          price_range: '₹₹₹',
          dietary_options: ['non-veg'],
          rating: 4.5,
          location: 'Kala Ghoda',
          opening_hours: '12:00 PM - 3:30 PM, 7:00 PM - 11:30 PM',
          must_try: true,
          distance_km: 2.0
        },
        {
          name: 'Cafe Madras',
          cuisine: 'South Indian',
          specialty_dishes: ['Masala Dosa', 'Filter Coffee', 'Idli'],
          price_range: '₹',
          dietary_options: ['veg'],
          rating: 4.2,
          location: 'Matunga',
          opening_hours: '7:00 AM - 10:30 PM',
          must_try: true,
          distance_km: 5.0
        }
      ],
      'Bangalore': [
        {
          name: 'MTR (Mavalli Tiffin Room)',
          cuisine: 'South Indian',
          specialty_dishes: ['Masala Dosa', 'Rava Idli', 'Filter Coffee'],
          price_range: '₹₹',
          dietary_options: ['veg'],
          rating: 4.4,
          location: 'Lalbagh Road',
          opening_hours: '6:30 AM - 11:00 AM, 12:30 PM - 8:30 PM',
          must_try: true,
          distance_km: 3.0,
          contact: '+91-80-2222-0022'
        },
        {
          name: 'Vidyarthi Bhavan',
          cuisine: 'South Indian',
          specialty_dishes: ['Masala Dosa', 'Kesari Bath', 'Coffee'],
          price_range: '₹',
          dietary_options: ['veg'],
          rating: 4.3,
          location: 'Basavanagudi',
          opening_hours: '6:30 AM - 11:00 AM, 2:30 PM - 7:30 PM',
          must_try: true,
          distance_km: 4.0
        }
      ],
      'Chennai': [
        {
          name: 'Murugan Idli Shop',
          cuisine: 'South Indian',
          specialty_dishes: ['Podi Idli', 'Ghee Podi Idli', 'Filter Coffee'],
          price_range: '₹',
          dietary_options: ['veg'],
          rating: 4.4,
          location: 'Besant Nagar',
          opening_hours: '6:00 AM - 10:00 PM',
          must_try: true,
          distance_km: 5.0
        },
        {
          name: 'Saravana Bhavan',
          cuisine: 'South Indian',
          specialty_dishes: ['Masala Dosa', 'Pongal', 'Sambhar Vada'],
          price_range: '₹',
          dietary_options: ['veg'],
          rating: 4.3,
          location: 'Anna Salai',
          opening_hours: '7:00 AM - 11:00 PM',
          must_try: true,
          distance_km: 3.0
        }
      ],
      'Kolkata': [
        {
          name: 'Peter Cat',
          cuisine: 'Continental & Indian',
          specialty_dishes: ['Chelo Kebab', 'Biryani', 'Steak'],
          price_range: '₹₹₹',
          dietary_options: ['non-veg'],
          rating: 4.4,
          location: 'Park Street',
          opening_hours: '11:00 AM - 11:00 PM',
          must_try: true,
          distance_km: 2.0
        },
        {
          name: 'Flurys',
          cuisine: 'Bakery',
          specialty_dishes: ['Pastries', 'Tea Cakes', 'Breakfast'],
          price_range: '₹₹',
          dietary_options: ['veg'],
          rating: 4.3,
          location: 'Park Street',
          opening_hours: '7:00 AM - 8:00 PM',
          must_try: true,
          distance_km: 2.0
        }
      ],
      'Hyderabad': [
        {
          name: 'Paradise Restaurant',
          cuisine: 'Hyderabadi',
          specialty_dishes: ['Hyderabadi Biryani', 'Haleem', 'Kebabs'],
          price_range: '₹₹₹',
          dietary_options: ['non-veg', 'halal'],
          rating: 4.5,
          location: 'Secunderabad',
          opening_hours: '11:00 AM - 11:00 PM',
          must_try: true,
          distance_km: 3.0
        },
        {
          name: 'Cafe Niloufer',
          cuisine: 'Bakery',
          specialty_dishes: ['Irani Chai', 'Osmania Biscuits', 'Bun Maska'],
          price_range: '₹',
          dietary_options: ['veg'],
          rating: 4.3,
          location: 'Lakdikapul',
          opening_hours: '6:00 AM - 11:30 PM',
          must_try: true,
          distance_km: 2.0
        }
      ],
      'Kochi': [
        {
          name: 'Dhe Puttu',
          cuisine: 'Kerala',
          specialty_dishes: ['Puttu Varieties', 'Kadala Curry', 'Coconut Chutney'],
          price_range: '₹₹',
          dietary_options: ['veg', 'non-veg'],
          rating: 4.4,
          location: 'Panampilly Nagar',
          opening_hours: '7:00 AM - 10:00 PM',
          must_try: true,
          distance_km: 3.0
        },
        {
          name: 'Fort House Restaurant',
          cuisine: 'Seafood',
          specialty_dishes: ['Fish Moilee', 'Karimeen Pollichathu', 'Prawns Fry'],
          price_range: '₹₹₹',
          dietary_options: ['non-veg'],
          rating: 4.3,
          location: 'Fort Kochi',
          opening_hours: '12:00 PM - 10:30 PM',
          must_try: true,
          distance_km: 5.0
        }
      ],
      'Jaipur': [
        {
          name: 'Laxmi Mishthan Bhandar (LMB)',
          cuisine: 'Rajasthani',
          specialty_dishes: ['Rajasthani Thali', 'Pyaaz Kachori', 'Ghewar'],
          price_range: '₹₹',
          dietary_options: ['veg', 'jain'],
          rating: 4.3,
          location: 'Johari Bazaar',
          opening_hours: '8:00 AM - 11:00 PM',
          must_try: true,
          distance_km: 1.5
        },
        {
          name: 'Handi Restaurant',
          cuisine: 'Rajasthani',
          specialty_dishes: ['Laal Maas', 'Dal Baati Churma', 'Gatte ki Sabzi'],
          price_range: '₹₹',
          dietary_options: ['veg', 'non-veg'],
          rating: 4.2,
          location: 'MI Road',
          opening_hours: '11:00 AM - 11:00 PM',
          must_try: true,
          distance_km: 2.0
        }
      ],
      'Agra': [
        {
          name: 'Peshawri',
          cuisine: 'North Indian',
          specialty_dishes: ['Dal Bukhara', 'Sikandari Raan'],
          price_range: '₹₹₹',
          dietary_options: ['veg', 'non-veg'],
          rating: 4.4,
          location: 'ITC Mughal',
          opening_hours: '7:00 PM - 11:45 PM',
          must_try: true,
          distance_km: 4.0
        },
        {
          name: 'Pinch of Spice',
          cuisine: 'North Indian',
          specialty_dishes: ['Paneer Tikka', 'Butter Chicken'],
          price_range: '₹₹',
          dietary_options: ['veg', 'non-veg'],
          rating: 4.1,
          location: 'Fatehabad Road',
          opening_hours: '11:00 AM - 11:00 PM',
          must_try: false,
          distance_km: 2.5
        }
      ],
      'Pune': [
        {
          name: 'Vaishali Restaurant',
          cuisine: 'South Indian',
          specialty_dishes: ['Masala Dosa', 'Uttapam', 'Filter Coffee'],
          price_range: '₹',
          dietary_options: ['veg'],
          rating: 4.2,
          location: 'FC Road',
          opening_hours: '7:00 AM - 11:00 PM',
          must_try: true,
          distance_km: 2.0
        },
        {
          name: 'Shabree',
          cuisine: 'Maharashtrian',
          specialty_dishes: ['Misal Pav', 'Puran Poli', 'Zunka Bhakri'],
          price_range: '₹₹',
          dietary_options: ['veg'],
          rating: 4.3,
          location: 'Deccan',
          opening_hours: '11:30 AM - 11:00 PM',
          must_try: true,
          distance_km: 3.0
        }
      ],
  'Goa': [
  {
    name: 'Pousada by the Beach',
    cuisine: 'Goan Seafood',
    specialty_dishes: ['Butter Garlic Crab', 'Kingfish Fry', 'Serradura'],
    price_range: '₹₹₹',
    dietary_options: ['veg', 'non-veg'],
    rating: 4.6,
    location: 'Calangute',
    opening_hours: '12:00 PM - 10:30 PM',
    must_try: true,
    distance_km: 3.1
  },
  {
    name: 'Mum’s Kitchen',
    cuisine: 'Authentic Goan',
    specialty_dishes: ['Pork Vindaloo', 'Chicken Cafreal', 'Bebinca'],
    price_range: '₹₹₹',
    dietary_options: ['veg', 'non-veg'],
    rating: 4.5,
    location: 'Panjim',
    opening_hours: '12:00 PM - 3:30 PM, 7:00 PM - 11:00 PM',
    must_try: true,
    distance_km: 6.0
  },
  {
    name: 'Martin’s Corner',
    cuisine: 'Goan',
    specialty_dishes: ['Prawn Curry', 'Crab Xec Xec', 'Fish Thali'],
    price_range: '₹₹₹',
    dietary_options: ['non-veg'],
    rating: 4.6,
    location: 'Betalbatim',
    opening_hours: '11:30 AM - 11:00 PM',
    must_try: true,
    distance_km: 4.7
  },
  {
    name: 'Gunpowder',
    cuisine: 'South Indian',
    specialty_dishes: ['Appam', 'Pork Curry', 'Kerala Fish Curry'],
    price_range: '₹₹₹',
    dietary_options: ['veg', 'non-veg'],
    rating: 4.6,
    location: 'Assagao',
    opening_hours: '12:00 PM - 3:30 PM, 7:00 PM - 11:00 PM',
    must_try: true,
    distance_km: 5.2
  },
  {
    name: 'Thalassa',
    cuisine: 'Greek',
    specialty_dishes: ['Souvlaki', 'Greek Salad', 'Baklava'],
    price_range: '₹₹₹',
    dietary_options: ['veg', 'non-veg'],
    rating: 4.5,
    location: 'Vagator',
    opening_hours: '5:00 PM - 11:30 PM',
    must_try: true,
    distance_km: 4.3
  },
  {
    name: 'Ritz Classic',
    cuisine: 'Goan',
    specialty_dishes: ['Fish Thali', 'Prawn Fry', 'Sol Kadhi'],
    price_range: '₹₹',
    dietary_options: ['veg', 'non-veg'],
    rating: 4.4,
    location: 'Panjim',
    opening_hours: '12:00 PM - 4:00 PM, 7:00 PM - 11:00 PM',
    must_try: true,
    distance_km: 6.4
  },
  {
    name: 'Anand Bar & Restaurant',
    cuisine: 'Seafood',
    specialty_dishes: ['Lobster Fry', 'Squid Masala', 'Fish Curry Rice'],
    price_range: '₹₹',
    dietary_options: ['non-veg'],
    rating: 4.3,
    location: 'Anjuna',
    opening_hours: '11:30 AM - 10:30 PM',
    must_try: false,
    distance_km: 3.9
  },
  {
    name: 'The Black Sheep Bistro',
    cuisine: 'Modern Goan',
    specialty_dishes: ['Goan Chorizo Pizza', 'Duck Confit', 'Cheesecake'],
    price_range: '₹₹₹',
    dietary_options: ['veg', 'non-veg'],
    rating: 4.5,
    location: 'Panjim',
    opening_hours: '12:30 PM - 3:30 PM, 7:00 PM - 11:00 PM',
    must_try: true,
    distance_km: 6.2
  },
  {
    name: 'Zeebop',
    cuisine: 'Goan Seafood',
    specialty_dishes: ['Grilled Kingfish', 'Prawn Balchao', 'Crab Curry'],
    price_range: '₹₹₹',
    dietary_options: ['non-veg'],
    rating: 4.4,
    location: 'Utorda',
    opening_hours: '12:00 PM - 11:00 PM',
    must_try: true,
    distance_km: 4.8
  },
  {
    name: 'Fat Fish',
    cuisine: 'Seafood',
    specialty_dishes: ['Seafood Platter', 'Fish Recheado', 'Prawn Curry'],
    price_range: '₹₹',
    dietary_options: ['non-veg'],
    rating: 4.2,
    location: 'Baga',
    opening_hours: '12:00 PM - 11:00 PM',
    must_try: false,
    distance_km: 3.4
  }
]
,

      'Lucknow': [
        {
          name: 'Tunday Kababi',
          cuisine: 'Awadhi',
          specialty_dishes: ['Galouti Kebab', 'Biryani', 'Shami Kebab'],
          price_range: '₹₹',
          dietary_options: ['non-veg', 'halal'],
          rating: 4.5,
          location: 'Aminabad',
          opening_hours: '11:00 AM - 11:00 PM',
          must_try: true,
          distance_km: 2.0
        },
        {
          name: 'Prakash Kulfi',
          cuisine: 'Desserts',
          specialty_dishes: ['Kulfi', 'Falooda', 'Ice Cream'],
          price_range: '₹',
          dietary_options: ['veg'],
          rating: 4.4,
          location: 'Aminabad',
          opening_hours: '11:00 AM - 11:00 PM',
          must_try: true,
          distance_km: 2.0
        }
      ],
      'Amritsar': [
        {
          name: 'Kesar Da Dhaba',
          cuisine: 'Punjabi',
          specialty_dishes: ['Amritsari Kulcha', 'Dal Makhani', 'Lassi'],
          price_range: '₹',
          dietary_options: ['veg'],
          rating: 4.3,
          location: 'Passian Chowk',
          opening_hours: '7:00 AM - 11:00 PM',
          must_try: true,
          distance_km: 1.5
        },
        {
          name: 'Bharawan Da Dhaba',
          cuisine: 'Punjabi',
          specialty_dishes: ['Chole Kulche', 'Lassi', 'Rabri'],
          price_range: '₹',
          dietary_options: ['veg'],
          rating: 4.4,
          location: 'Town Hall',
          opening_hours: '8:00 AM - 11:00 PM',
          must_try: true,
          distance_km: 2.0
        }
      ],
      'Varanasi': [
        {
          name: 'Deena Chaat Bhandar',
          cuisine: 'Street Food',
          specialty_dishes: ['Tamatar Chaat', 'Gol Gappa', 'Aloo Tikki'],
          price_range: '₹',
          dietary_options: ['veg'],
          rating: 4.2,
          location: 'Dashashwamedh Ghat',
          opening_hours: '11:00 AM - 10:00 PM',
          must_try: true,
          distance_km: 1.0
        },
        {
          name: 'Kashi Chat Bhandar',
          cuisine: 'Chaat',
          specialty_dishes: ['Kachori Sabzi', 'Tamatar Chaat', 'Dahi Vada'],
          price_range: '₹',
          dietary_options: ['veg'],
          rating: 4.3,
          location: 'Godowlia',
          opening_hours: '10:00 AM - 10:00 PM',
          must_try: true,
          distance_km: 0.8
        }
      ],
      'Udaipur': [
        {
          name: 'Ambrai Restaurant',
          cuisine: 'Rajasthani',
          specialty_dishes: ['Laal Maas', 'Gatte ki Sabzi', 'Dal Baati Churma'],
          price_range: '₹₹₹',
          dietary_options: ['veg', 'non-veg'],
          rating: 4.5,
          location: 'Amet Haveli, Lake Pichola',
          opening_hours: '12:00 PM - 11:00 PM',
          must_try: true,
          distance_km: 1.0
        },
        {
          name: 'Natraj Dining Hall',
          cuisine: 'Vegetarian',
          specialty_dishes: ['Rajasthani Thali', 'Dal Baati', 'Ghewar'],
          price_range: '₹',
          dietary_options: ['veg', 'jain'],
          rating: 4.2,
          location: 'City Palace Road',
          opening_hours: '11:00 AM - 11:00 PM',
          must_try: true,
          distance_km: 0.5
        }
      ],
      'Srinagar': [
        {
          name: 'Ahdoos Restaurant',
          cuisine: 'Kashmiri',
          specialty_dishes: ['Rogan Josh', 'Gushtaba', 'Wazwan'],
          price_range: '₹₹₹',
          dietary_options: ['non-veg', 'halal'],
          rating: 4.4,
          location: 'Residency Road',
          opening_hours: '11:00 AM - 11:00 PM',
          must_try: true,
          distance_km: 1.0
        },
        {
          name: 'Mughal Darbar',
          cuisine: 'Kashmiri',
          specialty_dishes: ['Wazwan', 'Rogan Josh', 'Tabak Maaz'],
          price_range: '₹₹',
          dietary_options: ['non-veg', 'halal'],
          rating: 4.3,
          location: 'Residency Road',
          opening_hours: '11:00 AM - 10:30 PM',
          must_try: true,
          distance_km: 1.2
        }
      ],
      'Darjeeling': [
        {
          name: 'Glenary\'s',
          cuisine: 'Bakery & Continental',
          specialty_dishes: ['Pastries', 'Breakfast', 'Continental'],
          price_range: '₹₹',
          dietary_options: ['veg', 'non-veg'],
          rating: 4.3,
          location: 'Nehru Road',
          opening_hours: '8:00 AM - 8:00 PM',
          must_try: true,
          distance_km: 1.0
        },
        {
          name: 'Kunga Restaurant',
          cuisine: 'Tibetan',
          specialty_dishes: ['Momos', 'Thukpa', 'Tingmo'],
          price_range: '₹',
          dietary_options: ['veg', 'non-veg'],
          rating: 4.2,
          location: 'Gandhi Road',
          opening_hours: '9:00 AM - 9:00 PM',
          must_try: true,
          distance_km: 0.8
        }
      ],
      'Shimla': [
        {
          name: 'Ashiana Restaurant',
          cuisine: 'North Indian',
          specialty_dishes: ['Chana Madra', 'Chicken Anardana', 'Kadhi'],
          price_range: '₹₹',
          dietary_options: ['veg', 'non-veg'],
          rating: 4.2,
          location: 'The Ridge',
          opening_hours: '11:00 AM - 11:00 PM',
          must_try: true,
          distance_km: 1.0
        },
        {
          name: 'Cafe Simla Times',
          cuisine: 'Cafe',
          specialty_dishes: ['Coffee', 'Sandwiches', 'Pasta'],
          price_range: '₹₹',
          dietary_options: ['veg'],
          rating: 4.1,
          location: 'Mall Road',
          opening_hours: '9:00 AM - 10:00 PM',
          must_try: false,
          distance_km: 0.5
        }
      ],
      'Manali': [
        {
          name: 'Johnson\'s Cafe',
          cuisine: 'Multi-cuisine',
          specialty_dishes: ['Trout Fish', 'Continental', 'Indian'],
          price_range: '₹₹₹',
          dietary_options: ['veg', 'non-veg'],
          rating: 4.3,
          location: 'Circuit House Road',
          opening_hours: '8:00 AM - 11:00 PM',
          must_try: true,
          distance_km: 1.0
        },
        {
          name: 'Chopsticks',
          cuisine: 'Asian',
          specialty_dishes: ['Momos', 'Noodles', 'Chinese'],
          price_range: '₹₹',
          dietary_options: ['veg', 'non-veg'],
          rating: 4.2,
          location: 'Mall Road',
          opening_hours: '11:00 AM - 11:00 PM',
          must_try: true,
          distance_km: 0.5
        }
      ],
      'Pondicherry': [
        {
          name: 'Villa Shanti',
          cuisine: 'French & Italian',
          specialty_dishes: ['French Cuisine', 'Pasta', 'Seafood'],
          price_range: '₹₹₹',
          dietary_options: ['veg', 'non-veg'],
          rating: 4.4,
          location: 'Suffren Street',
          opening_hours: '11:00 AM - 11:00 PM',
          must_try: true,
          distance_km: 1.0
        },
        {
          name: 'Cafe des Arts',
          cuisine: 'French Cafe',
          specialty_dishes: ['Crepes', 'Croissants', 'Coffee'],
          price_range: '₹₹',
          dietary_options: ['veg'],
          rating: 4.3,
          location: 'Rue Suffren',
          opening_hours: '8:00 AM - 10:00 PM',
          must_try: true,
          distance_km: 0.8
        }
      ],
      'Madurai': [
        {
          name: 'Kumar Mess',
          cuisine: 'Chettinad',
          specialty_dishes: ['Mutton Chukka', 'Kola Urundai', 'Parotta'],
          price_range: '₹',
          dietary_options: ['non-veg'],
          rating: 4.4,
          location: 'Town Hall Road',
          opening_hours: '11:00 AM - 10:00 PM',
          must_try: true,
          distance_km: 2.0
        },
        {
          name: 'Famous Jigarthanda',
          cuisine: 'Beverages',
          specialty_dishes: ['Jigarthanda', 'Badam Milk', 'Ice Cream'],
          price_range: '₹',
          dietary_options: ['veg'],
          rating: 4.5,
          location: 'Vilakkuthoon',
          opening_hours: '9:00 AM - 11:00 PM',
          must_try: true,
          distance_km: 1.5
        }
      ],
      'Mysore': [
        {
          name: 'RRR Restaurant',
          cuisine: 'South Indian',
          specialty_dishes: ['Mysore Masala Dosa', 'Ragi Mudde', 'Obbattu'],
          price_range: '₹',
          dietary_options: ['veg'],
          rating: 4.2,
          location: 'Gandhi Square',
          opening_hours: '6:30 AM - 10:00 PM',
          must_try: true,
          distance_km: 1.0
        },
        {
          name: 'Guru Sweets',
          cuisine: 'Sweets',
          specialty_dishes: ['Mysore Pak', 'Sweets', 'Snacks'],
          price_range: '₹',
          dietary_options: ['veg'],
          rating: 4.3,
          location: 'Sayaji Rao Road',
          opening_hours: '8:00 AM - 10:00 PM',
          must_try: true,
          distance_km: 2.0
        }
      ],
      'Ahmedabad': [
        {
          name: 'Agashiye',
          cuisine: 'Gujarati',
          specialty_dishes: ['Gujarati Thali', 'Dhokla', 'Kadhi'],
          price_range: '₹₹₹',
          dietary_options: ['veg', 'jain'],
          rating: 4.5,
          location: 'House of MG',
          opening_hours: '7:00 PM - 11:00 PM',
          must_try: true,
          distance_km: 2.0
        },
        {
          name: 'Swati Snacks',
          cuisine: 'Gujarati Snacks',
          specialty_dishes: ['Pani Puri', 'Dhokla', 'Khandvi'],
          price_range: '₹',
          dietary_options: ['veg'],
          rating: 4.3,
          location: 'C.G. Road',
          opening_hours: '11:00 AM - 11:00 PM',
          must_try: true,
          distance_km: 3.0
        }
      ]
    };

    let results = restaurants[city] || this.getGenericRestaurants(city);

    // Filter by dietary preference
    if (dietary && dietary.length > 0) {
      results = results.filter(r => 
        r.dietary_options.some(opt => dietary.includes(opt))
      );
    }

    return results;
  }

  private getGenericRestaurants(city: string): RestaurantRecommendation[] {
    return [
      {
        name: `${city} Famous Restaurant`,
        cuisine: 'Multi-cuisine',
        specialty_dishes: ['Local specialties', 'North Indian', 'Chinese'],
        price_range: '₹₹',
        dietary_options: ['veg', 'non-veg'],
        rating: 4.0,
        location: 'City Center',
        opening_hours: '11:00 AM - 11:00 PM',
        must_try: false
      },
      {
        name: `${city} Vegetarian Delight`,
        cuisine: 'Pure Veg',
        specialty_dishes: ['Thali', 'South Indian', 'Gujarati'],
        price_range: '₹',
        dietary_options: ['veg', 'jain'],
        rating: 3.9,
        location: 'Main Market',
        opening_hours: '8:00 AM - 10:00 PM',
        must_try: false
      },
      {
        name: `${city} Street Food Corner`,
        cuisine: 'Street Food',
        specialty_dishes: ['Chaat', 'Momos', 'Local Snacks'],
        price_range: '₹',
        dietary_options: ['veg'],
        rating: 4.1,
        location: 'Market Area',
        opening_hours: '10:00 AM - 10:00 PM',
        must_try: true
      }
    ];
  }
}