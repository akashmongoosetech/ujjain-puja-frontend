import type { LocalTaxiServiceType } from '../types/travel';

export const TRAVEL_IMAGES = {
  taxiHero: '/assets/taxi/taxi-hero-ujjain.jpg',
  ujjainDarshan: '/assets/taxi/ujjain-darshan.jpg',
  nalkhedaDarshan: '/assets/taxi/nalkheda-darshan.jpg',
  omkareshwarDarshan: '/assets/taxi/omkareshwar-darshan.jpg',
  indoreVisiting: '/assets/taxi/indore-visiting.jpg',
  cabHighwayHero: '/assets/taxi/cab-highway-hero.jpg',
} as const;

export interface LocalTaxiDestinationConfig {
  serviceType: LocalTaxiServiceType;
  slug: string;
  route: string;
  title: string;
  shortTitle: string;
  seoTitle: string;
  seoDescription: string;
  defaultDestination: string;
  image: string;
  imageAlt: string;
  tagline: string;
  heroSummary: string;
  overviewParagraphs: string[];
  placesToVisit: { name: string; description: string }[];
  travelTips: string[];
  faqs: { id: string; question: string; answer: string }[];
}

export const LOCAL_TAXI_DESTINATIONS: Record<LocalTaxiServiceType, LocalTaxiDestinationConfig> = {
  UJJAIN_DARSHAN: {
    serviceType: 'UJJAIN_DARSHAN',
    slug: 'ujjain-darshan',
    route: '/taxi-booking/ujjain-darshan',
    title: 'Ujjain Darshan Taxi',
    shortTitle: 'Ujjain Darshan',
    seoTitle: 'Ujjain Darshan Taxi Booking – Local Temple Sightseeing',
    seoDescription:
      'Request a local sightseeing taxi for Ujjain Darshan covering Mahakaleshwar corridor, Harsiddhi Mata, Kal Bhairav, Sandipani Ashram, Mangalnath, and Ram Ghat.',
    defaultDestination: 'Ujjain Temple Darshan Circuit',
    image: TRAVEL_IMAGES.ujjainDarshan,
    imageAlt: 'Grand carved sandstone temple corridor overlooking the serene Shipra river ghat in Ujjain at golden morning light',
    tagline: 'Sacred Temple Circuit & River Ghats',
    heroSummary:
      'Comfortable local sightseeing taxi for families and pilgrims visiting the historic temples and ghats of Avantikapuri at an unhurried pace.',
    overviewParagraphs: [
      'Ujjain is home to one of the twelve sacred Jyotirlingas and dozens of ancient Shakti, Shiva, and heritage shrines spread across old Avantika and the Shipra riverfront. Navigating narrow lanes and multiple temple stops between morning darshan and evening aarti is far calmer with a dedicated local driver.',
      'Our Ujjain Darshan taxi service lets your family submit a personalized sightseeing itinerary — whether you are arriving for a single-day temple circuit, attending Bhasma Aarti, or combining temple darshan with a scheduled puja sankalp.',
    ],
    placesToVisit: [
      {
        name: 'Shri Mahakaleshwar Temple & Mahakal Lok',
        description: 'The revered Jyotirlinga shrine and expansive carved sandstone corridor illuminating sacred stories.',
      },
      {
        name: 'Harsiddhi Mata Shakti Peeth',
        description: 'Ancient temple known for its twin deepstambh lamp pillars lit during evening prayers.',
      },
      {
        name: 'Kal Bhairav Temple',
        description: 'Historic guardian shrine of Ujjain situated near the banks of the Shipra river.',
      },
      {
        name: 'Ram Ghat & Shipra Riverfront',
        description: 'Quiet stone steps hosting traditional dawn bathing rituals and evening Shipra Aarti.',
      },
      {
        name: 'Mangalnath Temple',
        description: 'Traditional hilltop shrine overlooking the Shipra valley, widely visited for Mangal rituals.',
      },
      {
        name: 'Sandipani Ashram & Bade Ganeshji',
        description: 'Revered learning hermitage associated with Shri Krishna and the monumental Ganesh shrine.',
      },
    ],
    travelTips: [
      'Early morning pickups help avoid temple-zone congestion and peak afternoon heat.',
      'Vehicle drop-offs near Mahakal Lok follow local temple traffic guidelines; our coordinator will guide your exact meeting gate.',
      'If attending Bhasma Aarti or combining with a scheduled puja, mention your confirmed ritual timing in Additional Requirements.',
      'No advance online payment is required here — our team calls you to confirm availability and fare.',
    ],
    faqs: [
      {
        id: 'ujj-1',
        question: 'Can we customize the temples included in Ujjain Darshan?',
        answer: 'Yes. Mention the specific temples, ashrams, or puja venues you wish to visit in the Additional Requirements field when submitting your request.',
      },
      {
        id: 'ujj-2',
        question: 'Is online payment required to request this taxi?',
        answer: 'No. Submit your booking request free of online payment. Our coordinator will contact you to confirm vehicle availability and trip details.',
      },
      {
        id: 'ujj-3',
        question: 'Can you pick us up from Ujjain Railway Station or our hotel?',
        answer: 'Yes. Enter your railway station, bus stand, hotel, or home address in the Pickup Location field.',
      },
    ],
  },
  NALKHEDA_DARSHAN: {
    serviceType: 'NALKHEDA_DARSHAN',
    slug: 'nalkheda-darshan',
    route: '/taxi-booking/nalkheda-darshan',
    title: 'Nalkheda Darshan Taxi',
    shortTitle: 'Nalkheda Darshan',
    seoTitle: 'Nalkheda Darshan Taxi – Maa Baglamukhi Temple Visit',
    seoDescription:
      'Request a dedicated sightseeing taxi for Maa Baglamukhi Devi Temple Darshan in Nalkheda, Madhya Pradesh. Submit your trip details and confirm directly with our coordinator.',
    defaultDestination: 'Maa Baglamukhi Devi Temple, Nalkheda',
    image: TRAVEL_IMAGES.nalkhedaDarshan,
    imageAlt: 'Ornate sandstone entrance courtyard of a traditional Shakti Devi temple adorned with marigold garlands and saffron flags at dawn',
    tagline: 'Maa Baglamukhi Devi Pilgrimage',
    heroSummary:
      'Dedicated devotional travel to the renowned Maa Baglamukhi Devi Siddh Peeth on the tranquil banks of the Lakhundar river in Nalkheda.',
    overviewParagraphs: [
      'Situated in Agar Malwa district beside the peaceful Lakhundar river, the Maa Baglamukhi Devi Temple in Nalkheda draws devotees from across India for traditional Devi darshan, havan, and anushthan observances.',
      'Because many devotees travel with elders, puja samagri, or fixed morning ritual slots, our Nalkheda Darshan taxi request gives you door-to-door scheduling with clear pickup coordination and optional multi-day planning.',
    ],
    placesToVisit: [
      {
        name: 'Maa Baglamukhi Devi Sanctum',
        description: 'The revered Siddh Peeth shrine visited by devotees for Devi darshan and traditional yellow-flower offerings.',
      },
      {
        name: 'Lakhundar River Bank & Ghats',
        description: 'Serene riverside backdrop flanking the temple complex, ideal for quiet reflection before or after darshan.',
      },
      {
        name: 'Yagyashala & Havan Mandap',
        description: 'Traditional courtyard spaces designated for pre-arranged Vedic havan and sankalp rituals.',
      },
      {
        name: 'Adjacent Shiva & Hanuman Shrines',
        description: 'Historic surrounding shrines within walking distance inside the traditional temple precinct.',
      },
    ],
    travelTips: [
      'Devotees attending scheduled havan or special Devi rituals are encouraged to choose an early departure time.',
      'Carry any specific puja materials safely in the luggage compartment and mention extra baggage needs in your notes.',
      'Yellow attire and marigold offerings are traditionally customary at Nalkheda temple visits.',
      'If you require an intercity one-way drop between Ujjain, Indore, and Nalkheda, use our dedicated Long-Distance Cab Booking page.',
    ],
    faqs: [
      {
        id: 'nal-1',
        question: 'Does the taxi wait while we complete darshan and havan?',
        answer: 'Yes, mention your expected ritual duration in Additional Requirements so our coordinator arranges the right local waiting schedule.',
      },
      {
        id: 'nal-2',
        question: 'What if we only need a one-way drop to Nalkheda?',
        answer: 'For one-way or custom intercity drop journeys, please submit your request on our Long-Distance Cab Booking page (/cab-booking).',
      },
      {
        id: 'nal-3',
        question: 'How is my Nalkheda taxi booking confirmed?',
        answer: 'After submitting your request, it starts with PENDING status. Our admin team will call or message you on WhatsApp to confirm availability.',
      },
    ],
  },
  OMKARESHWAR_DARSHAN: {
    serviceType: 'OMKARESHWAR_DARSHAN',
    slug: 'omkareshwar-darshan',
    route: '/taxi-booking/omkareshwar-darshan',
    title: 'Omkareshwar Darshan Taxi',
    shortTitle: 'Omkareshwar Darshan',
    seoTitle: 'Omkareshwar Darshan Taxi – Narmada Island Jyotirlinga Visit',
    seoDescription:
      'Request a dedicated sightseeing taxi for Omkareshwar Jyotirlinga, Mamleshwar Temple, and Narmada ghats. Submit your date and passenger details online.',
    defaultDestination: 'Omkareshwar & Mamleshwar Jyotirlinga Circuit',
    image: TRAVEL_IMAGES.omkareshwarDarshan,
    imageAlt: 'Sacred island temple complex rising over the emerald Narmada river in Omkareshwar connected by a curved stone bridge at sunrise',
    tagline: 'Sacred Narmada Island Jyotirlinga',
    heroSummary:
      'Thoughtful pilgrimage travel to the sacred Om-shaped island of Omkareshwar and the serene stone ghats along the Narmada river.',
    overviewParagraphs: [
      'Nestled where the Narmada and Kaveri rivers meet, Omkareshwar holds one of the twelve sacred Jyotirlingas across two revered banks — Shri Omkareshwar on the Mandhata island and Shri Mamleshwar on the southern shore.',
      'A dedicated sightseeing taxi ensures comfortable travel through scenic Narmada valley roads, flexible waiting while you cross the river bridge and perform parikrama, and reliable pickup timing for seniors and families.',
    ],
    placesToVisit: [
      {
        name: 'Shri Omkareshwar Jyotirlinga',
        description: 'The revered island temple perched above the Narmada, reached via the pedestrian bridge or riverside boats.',
      },
      {
        name: 'Shri Mamleshwar (Amareshwar) Temple',
        description: 'Ancient carved stone temple on the southern riverbank traditionally visited alongside Omkareshwar.',
      },
      {
        name: 'Narmada Parikrama Path',
        description: 'Scenic circumambulation trail wrapping around Mandhata island with elevated river viewpoints.',
      },
      {
        name: 'Kedareshwar & Sangam Ghat',
        description: 'Peaceful ghats welcoming morning prayers, sacred Narmada snan, and evening diya offerings.',
      },
      {
        name: 'Gauri Somnath & Siddhanath Shrines',
        description: 'Quiet heritage temples along the hilltop offering calm architectural surroundings.',
      },
    ],
    travelTips: [
      'Wear comfortable footwear suited for bridge steps and parikrama pathways.',
      'Allow extra time during Shravan Mondays, Mahashivratri, and major festival weekends.',
      'Mention elderly passengers or mobility needs in Additional Requirements so the driver drops closest to the designated parking approach.',
      'Our team confirms exact pickup timing and trip details directly after reviewing your submitted request.',
    ],
    faqs: [
      {
        id: 'omk-1',
        question: 'Can we cover both Omkareshwar and Mamleshwar in one trip?',
        answer: 'Yes. Traditional pilgrimage visits include both temples; mention your preferred arrival time and whether you plan to walk the parikrama trail.',
      },
      {
        id: 'omk-2',
        question: 'Can we extend our trip for an overnight stay?',
        answer: 'Yes. Simply select the appropriate Number of Days in the booking form and add your stay details in Additional Requirements.',
      },
      {
        id: 'omk-3',
        question: 'Will a fare be charged immediately online?',
        answer: 'No. Online payment is not collected on this site. Our team will speak with you directly before confirming.',
      },
    ],
  },
  INDORE_VISITING: {
    serviceType: 'INDORE_VISITING',
    slug: 'indore-visiting',
    route: '/taxi-booking/indore-visiting',
    title: 'Indore Visiting Taxi',
    shortTitle: 'Indore Visiting',
    seoTitle: 'Indore Visiting Taxi – City Sightseeing & Temple Tour',
    seoDescription:
      'Request a local sightseeing taxi for Indore covering Rajwada Palace, Lal Bagh Palace, Khajrana Ganesh Mandir, Annapurna Temple, and iconic heritage spots.',
    defaultDestination: 'Indore City & Heritage Sightseeing',
    image: TRAVEL_IMAGES.indoreVisiting,
    imageAlt: 'Grand seven-story historic Maratha-Malwa palace facade in Indore warmly lit during calm twilight evening',
    tagline: 'Malwa Heritage, Temples & City Tour',
    heroSummary:
      'Explore Indore’s iconic Maratha palaces, revered city temples, and famous culinary landmarks with a clean local taxi and flexible stops.',
    overviewParagraphs: [
      'Known across India for its heritage architecture, clean streets, revered temples, and welcoming Malwa hospitality, Indore offers rich sightseeing for visiting families, business guests, and pilgrims arriving through Devi Ahilya Bai Holkar Airport or Indore Junction.',
      'Our Indore Visiting taxi request accommodates customized full-day city tours, temple darshan stops, shopping plazas, and evening visits to iconic culinary streets without the stress of city parking or multiple cab hops.',
    ],
    placesToVisit: [
      {
        name: 'Rajwada Palace',
        description: 'Seven-story historic Holkar palace showcasing classical Maratha, Mughal, and French architectural details.',
      },
      {
        name: 'Khajrana Ganesh Mandir',
        description: 'One of central India’s most visited Lord Ganesha temples known for calm morning prayers and community kitchens.',
      },
      {
        name: 'Lal Bagh Palace',
        description: 'Grand heritage estate with stately courtyards, landscaped gardens, and historical interiors.',
      },
      {
        name: 'Annapurna Temple',
        description: 'Strikingly sculpted temple complex featuring towering ornate gateways and serene marble halls.',
      },
      {
        name: 'Sarafa Bazaar & Chappan Dukan',
        description: 'Indore’s celebrated evening street-food landmarks ideal for winding down after city sightseeing.',
      },
    ],
    travelTips: [
      'If you wish to include Sarafa Bazaar in the evening, note your preferred return hour in Additional Requirements.',
      'For direct airport or railway transfers between Indore and Ujjain, please use our Long-Distance Cab Booking page.',
      'List all preferred stops or family shopping needs so our coordinator can plan the best vehicle size.',
      'Confirmation and fare discussions happen directly by phone or WhatsApp after request submission.',
    ],
    faqs: [
      {
        id: 'ind-1',
        question: 'Can we start Indore Visiting taxi from the airport or railway station?',
        answer: 'Yes. Provide your arrival terminal, hotel, or pickup landmark in the Pickup Location field.',
      },
      {
        id: 'ind-2',
        question: 'Can we visit Indore temples and palaces on the same day?',
        answer: 'Yes. Let us know your preferred mix of temples, palaces, and markets in the Additional Requirements box.',
      },
      {
        id: 'ind-3',
        question: 'Is there a cancellation fee when submitting this request?',
        answer: 'No online payment is taken during booking submission. You can coordinate any schedule changes directly with our admin team.',
      },
    ],
  },
};

export const LOCAL_TAXI_LIST: LocalTaxiDestinationConfig[] = [
  LOCAL_TAXI_DESTINATIONS.UJJAIN_DARSHAN,
  LOCAL_TAXI_DESTINATIONS.NALKHEDA_DARSHAN,
  LOCAL_TAXI_DESTINATIONS.OMKARESHWAR_DARSHAN,
  LOCAL_TAXI_DESTINATIONS.INDORE_VISITING,
];

export const HUB_CITY_OPTIONS = ['Ujjain', 'Indore', 'Nalkheda', 'Omkareshwar'] as const;

export interface PopularCabRoute {
  from: string;
  to: string;
  label: string;
  summary: string;
}

export const POPULAR_CAB_ROUTES: PopularCabRoute[] = [
  {
    from: 'Ujjain',
    to: 'Indore',
    label: 'Ujjain → Indore',
    summary: 'Ideal for airport drops, railway station transfers, business travel, and family visits.',
  },
  {
    from: 'Indore',
    to: 'Ujjain',
    label: 'Indore → Ujjain',
    summary: 'Convenient pickup from Indore Airport, Junction, or city hotels directly to Ujjain.',
  },
  {
    from: 'Ujjain',
    to: 'Nalkheda',
    label: 'Ujjain → Nalkheda',
    summary: 'Direct outstation cab request to Maa Baglamukhi Devi Temple and nearby towns.',
  },
  {
    from: 'Nalkheda',
    to: 'Ujjain',
    label: 'Nalkheda → Ujjain',
    summary: 'Comfortable return transfer back to Ujjain temples, hotels, or railway station.',
  },
  {
    from: 'Ujjain',
    to: 'Omkareshwar',
    label: 'Ujjain → Omkareshwar',
    summary: 'Intercity pilgrimage transfer connecting the two revered Madhya Pradesh Jyotirlingas.',
  },
  {
    from: 'Omkareshwar',
    to: 'Ujjain',
    label: 'Omkareshwar → Ujjain',
    summary: 'Reliable return cab from Omkareshwar Narmada ghats back to Ujjain.',
  },
];

export const TRAVEL_WHY_CHOOSE = [
  {
    title: 'Clear Separation of Trips',
    description:
      'Dedicated forms for local sightseeing tours and point-to-point intercity cab transfers keep scheduling accurate.',
  },
  {
    title: 'No Advance Online Payment',
    description:
      'Submit your travel request without card details or checkout redirects. Confirm directly with our team.',
  },
  {
    title: 'Direct Admin Coordination',
    description:
      'Every request receives a unique reference number and direct Call or WhatsApp access to our coordinator.',
  },
  {
    title: 'Private Dashboard Tracking',
    description:
      'Logged-in travelers can track every submitted request from Pending through Contacted, Confirmed, and Completed.',
  },
  {
    title: 'Flexible Custom Routes',
    description:
      'Need Indore to Omkareshwar or Nalkheda to Indore? Enter any valid pickup and drop location freely.',
  },
  {
    title: 'Regional Temple Familiarity',
    description:
      'Built for families visiting Ujjain, Nalkheda, Omkareshwar, and Indore for darshan, pujas, and heritage visits.',
  },
];

export const TRAVEL_HOW_IT_WORKS = [
  {
    step: '1',
    title: 'Choose Taxi or Cab',
    description: 'Select Local Sightseeing Taxi for temple/city tours or Long-Distance Cab for city-to-city travel.',
  },
  {
    step: '2',
    title: 'Sign In & Submit Details',
    description: 'Log in to your devotee account, review prefilled contact fields, and send your travel request.',
  },
  {
    step: '3',
    title: 'Receive Booking Reference',
    description: 'Your request is saved in MongoDB with status PENDING and a unique TXI or CAB reference code.',
  },
  {
    step: '4',
    title: 'Confirm Directly with Admin',
    description: 'Call or WhatsApp our coordinator anytime. Only authorized admins update and confirm your booking.',
  },
];

export const TAXI_HUB_FAQS = [
  {
    id: 'tax-faq-1',
    question: 'What is the difference between Local Sightseeing Taxi and Long-Distance Cab Booking?',
    answer:
      'Local Sightseeing Taxi is designed for temple darshan circuits and city visiting (Ujjain Darshan, Nalkheda Darshan, Omkareshwar Darshan, Indore Visiting). Long-Distance Cab Booking is designed for point-to-point intercity transfers with exact pickup and drop addresses plus optional return journeys.',
  },
  {
    id: 'tax-faq-2',
    question: 'Do I need to pay online to book a taxi or cab?',
    answer:
      'No. This travel service does not collect online payments or trigger any payment gateway. You simply submit a booking request, and our administrator coordinates availability and fare details directly.',
  },
  {
    id: 'tax-faq-3',
    question: 'Is my booking automatically confirmed when I submit the form?',
    answer:
      'No. Newly submitted requests start in PENDING status. Our team reviews every request and contacts you before updating the status to CONTACTED and CONFIRMED.',
  },
  {
    id: 'tax-faq-4',
    question: 'Can I book a cab between locations other than the six popular routes?',
    answer:
      'Yes. On the Long-Distance Cab Booking page (/cab-booking), you can pick Indore to Omkareshwar, Nalkheda to Indore, or type any other valid pickup and drop city.',
  },
  {
    id: 'tax-faq-5',
    question: 'Why do I need to sign in before submitting a taxi or cab request?',
    answer:
      'Signing in protects your phone number, pickup address, and travel itinerary, links your booking reference securely to your account, and lets you view booking updates privately in My Taxi & Cab Bookings.',
  },
  {
    id: 'tax-faq-6',
    question: 'How can I contact the administrator after submitting my request?',
    answer:
      'Right after submission (and inside your booking details modal in the dashboard), you will see prominent Call Admin and WhatsApp buttons with your booking reference prefilled.',
  },
];
