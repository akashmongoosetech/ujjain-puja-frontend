import { addDays, format, subDays } from 'date-fns';
import type {
  AdminAccount,
  AppNotification,
  BookingWorkflowStatus,
  ManagedBooking,
  PanditRecord,
  PlatformSettings,
  UserAccount,
} from '../auth/authTypes';
import { hashDemoPassword } from '../auth/passwordService';
import { ALL_PUJAS } from './pujas';
import { IMAGES } from './images';
import { buildStandardPackages } from './packages';
import type { Puja } from '../types';
import { getDefaultModeConfig, getModePackagePrice } from '../utils/pujaMode';
import { BUSINESS } from '../config/business';

export const EXTRA_PUJAS: Puja[] = [
  {
    id: 'puja-ganesh',
    slug: 'ganesh-puja',
    name: 'Ganesh Puja',
    sanskritName: 'श्री गणेश पूजन',
    category: 'daily-special-rituals',
    shortDescription:
      'Auspicious invocation honoring Lord Ganesha before new beginnings, family events, and pilgrimages.',
    intro:
      'Every traditional Hindu ceremony begins with Lord Ganesha—the revered symbol of wisdom, clarity, and gentle beginnings.',
    image: IMAGES.pujaSamagri,
    imageAlt: 'Traditional brass lamp and copper kalash prepared for Ganesh Puja',
    startingPrice: 2100,
    duration: '1 – 1.5 Hours',
    popularity: 89,
    location: 'Dedicated Family Pavilion, Ujjain',
    recommendedDays: 'Wednesdays, Sankashti Chaturthi & auspicious family milestones',
    muhuratNote: 'Morning hours are traditionally favored for Sankalp and Ganesh Atharvashirsha.',
    about: [
      'Families visiting Ujjain for a fresh start, business opening, or family milestone often begin with Ganesh Puja accompanied by durva grass, modak, and Vedic hymns.',
    ],
    significance: 'Invoking Ganesha nurtures calm discernment, humility, and gratitude.',
    whyPerformed: ['Prior to new ventures, weddings, or home milestones', 'During Chaturthi observances'],
    whoShouldConsider: ['Families seeking a warm, welcoming 1-hour ritual in Ujjain'],
    traditionalBenefits: ['Fosters clarity and grateful beginnings in tradition'],
    vidhiSteps: [
      { title: 'Sankalp & Shuddhi', detail: 'Purification and formal intention.' },
      { title: 'Ganesh Avahan & Durva Archana', detail: 'Traditional 21 durva blade offerings.' },
      { title: 'Atharvashirsha & Aarti', detail: 'Recitation, modak prasad, and concluding lamp ceremony.' },
    ],
    samagri: ['Durva grass, red hibiscus, kumkum & modak prasad', 'Copper kalash, coconut & brass diya'],
    includedInBooking: ['Experienced Ujjain Vedic pandit', 'Complete fresh samagri & prasad'],
    packages: buildStandardPackages(2100, '1 – 1.5 Hours'),
    faqs: [{ question: 'Is modak prasad included?', answer: 'Yes, traditional sattvic sweet prasad is arranged.' }],
    reviews: [],
    relatedSlugs: ['satyanarayan-puja', 'lakshmi-puja', 'navgraha-shanti-puja'],
  },
  {
    id: 'puja-lakshmi',
    slug: 'lakshmi-puja',
    name: 'Lakshmi Puja',
    sanskritName: 'श्री लक्ष्मी पूजन',
    category: 'daily-special-rituals',
    shortDescription:
      'Graceful Vedic thanksgiving honoring Maa Lakshmi with lotus offerings, Sri Suktam chanting, and lamps.',
    intro:
      'Performed in gratitude for abundance, warmth, and righteous livelihood, Lakshmi Puja honors Maa Lakshmi with flickering brass diyas and serene Sri Suktam chants.',
    image: IMAGES.pujaSamagri,
    imageAlt: 'Brass diya, marigold flowers, and saffron offerings prepared for Lakshmi Puja',
    startingPrice: 2900,
    duration: '1.5 – 2 Hours',
    popularity: 86,
    location: 'Dedicated Family Pavilion, Ujjain',
    recommendedDays: 'Fridays, Purnima, Akshaya Tritiya & Diwali',
    muhuratNote: 'Evening Pradosh / Sandhya hours are especially cherished for lamp offerings.',
    about: [
      'Rooted in gratitude and mindful stewardship, Lakshmi Puja celebrates spiritual richness alongside household harmony—never promising guaranteed financial returns.',
    ],
    significance: 'Sri Suktam hymns from the Rigveda celebrate generosity, cleanliness, and grace.',
    whyPerformed: ['For annual family thanksgiving', 'On auspicious Fridays or festive evenings'],
    whoShouldConsider: ['Families and couples seeking a serene lamp-lit gratitude ritual'],
    traditionalBenefits: ['Cultivates gratitude, harmony, and generosity in tradition'],
    vidhiSteps: [
      { title: 'Ganesh & Kalash Sthapan', detail: 'Opening prayers establishing serene intent.' },
      { title: 'Lotus & Kumkum Archana', detail: 'Traditional floral worship.' },
      { title: 'Sri Suktam & Aarti', detail: 'Sacred Rigvedic chanting and lamp aarti.' },
    ],
    samagri: ['Lotus/marigold flowers, kumkum, turmeric & pure ghee lamps', 'Seasonal fruits & sattvic prasad'],
    includedInBooking: ['Experienced Ujjain Vedic pandit', 'Complete fresh samagri & prasad'],
    packages: buildStandardPackages(2900, '1.5 – 2 Hours'),
    faqs: [{ question: 'Does this guarantee financial gain?', answer: 'No. Hindu rituals are sincere expressions of gratitude and tradition.' }],
    reviews: [],
    relatedSlugs: ['ganesh-puja', 'satyanarayan-puja', 'navgraha-shanti-puja'],
  },
];

export const SEED_PUJAS: Puja[] = [...ALL_PUJAS, ...EXTRA_PUJAS].map((puja) => ({
  ...puja,
  modeConfig: puja.modeConfig ?? getDefaultModeConfig(puja),
}));

function makeUser(
  index: number,
  firstName: string,
  lastName: string,
  username: string,
  email: string,
  mobile: string,
  address: string,
  rawPassword: string,
  daysAgo: number,
  status: 'ACTIVE' | 'INACTIVE' = 'ACTIVE'
): UserAccount {
  const salt = `usr_${index}_ujp`;
  const created = subDays(new Date(), daysAgo).toISOString();
  return {
    id: `USR-${String(1000 + index)}`,
    username,
    firstName,
    lastName,
    email,
    mobile,
    address,
    role: 'USER',
    status,
    salt,
    passwordHash: hashDemoPassword(rawPassword, salt),
    createdAt: created,
    updatedAt: created,
  };
}

// Seed users with official business domain emails
export const SEED_USERS: UserAccount[] = [
  makeUser(
    1,
    'Aarav',
    'Sharma',
    'demo_user',
    'user@sosapient.in',
    '9876543210',
    '42 Vijay Nagar, Indore, Madhya Pradesh 452010',
    'User@123',
    65
  ),
  makeUser(2, 'Priya', 'Kulkarni', 'priya_k', 'priya.kulkarni@sosapient.in', '9820123402', '18 Kothrud, Pune, Maharashtra', 'DemoPass@2', 58),
  makeUser(3, 'Rohan', 'Deshmukh', 'rohan_d', 'rohan.deshmukh@sosapient.in', '9820123403', '9 Civil Lines, Nagpur, Maharashtra', 'DemoPass@3', 50),
  makeUser(4, 'Meera', 'Joshi', 'meera_j', 'meera.joshi@sosapient.in', '9820123404', '27 Malviya Nagar, Jaipur, Rajasthan', 'DemoPass@4', 44),
  makeUser(5, 'Siddharth', 'Verma', 'siddharth_v', 'siddharth.verma@sosapient.in', '9820123405', '12 Navrangpura, Ahmedabad, Gujarat', 'DemoPass@5', 38),
  makeUser(6, 'Kavita', 'Rao', 'kavita_r', 'kavita.rao@sosapient.in', '9820123406', '5 Banjara Hills, Hyderabad, Telangana', 'DemoPass@6', 31),
  makeUser(7, 'Vikramjit', 'Singh', 'vikram_s', 'vikramjit.singh@sosapient.in', '9820123407', '81 Sector 17, Chandigarh', 'DemoPass@7', 25),
  makeUser(8, 'Ananya', 'Patel', 'ananya_p', 'ananya.patel@sosapient.in', '9820123408', '33 Alkapuri, Vadodara, Gujarat', 'DemoPass@8', 18),
  makeUser(9, 'Rajesh', 'Tiwari', 'rajesh_t', 'rajesh.tiwari@sosapient.in', '9820123409', '14 Arera Colony, Bhopal, Madhya Pradesh', 'DemoPass@9', 11),
  makeUser(10, 'Neha', 'Gupta', 'neha_g', 'neha.gupta@sosapient.in', '9820123410', '66 Gomti Nagar, Lucknow, Uttar Pradesh', 'DemoPass@10', 5, 'INACTIVE'),
];

export const SEED_ADMINS: AdminAccount[] = [
  {
    id: 'ADM-001',
    username: 'admin',
    fullName: 'Pt. Govind Narayan Sharma',
    email: BUSINESS.email.primary,
    mobile: BUSINESS.phone.raw,
    title: 'Chief Coordinator & Administrator',
    role: 'ADMIN',
    status: 'ACTIVE',
    salt: 'adm_1_ujp',
    passwordHash: hashDemoPassword('Admin@123', 'adm_1_ujp'),
    createdAt: subDays(new Date(), 180).toISOString(),
  },
  {
    id: 'ADM-002',
    username: 'ops_admin',
    fullName: 'Sunita Shastri',
    email: BUSINESS.email.support,
    mobile: BUSINESS.phone.raw,
    title: 'Ritual Operations Manager',
    role: 'ADMIN',
    status: 'ACTIVE',
    salt: 'adm_2_ujp',
    passwordHash: hashDemoPassword('Admin@123', 'adm_2_ujp'),
    createdAt: subDays(new Date(), 120).toISOString(),
  },
];

export const SEED_PANDITS: PanditRecord[] = [
  {
    id: 'PND-001',
    name: 'Acharya Devendra Shastri',
    avatarUrl: IMAGES.vedicPandits,
    experienceYears: 18,
    specialization: ['Mangal Dosh Puja', 'Bhat Puja', 'Maha Mangal Puja'],
    languages: ['Sanskrit', 'Hindi'],
    mobile: BUSINESS.phone.raw,
    address: 'Mangalnath Road, Ujjain, MP',
    availability: 'AVAILABLE',
    status: 'ACTIVE',
    bio: 'Trained in Shukla Yajurveda traditions with deep familiarity in Mangalnath and Shipra bank rituals.',
    createdAt: subDays(new Date(), 300).toISOString(),
  },
  {
    id: 'PND-002',
    name: 'Pt. Raghavendra Joshi',
    avatarUrl: IMAGES.vedicPandits,
    experienceYears: 15,
    specialization: ['Navgraha Shanti Puja', 'Grah Dosh Puja', 'Kaal Sarp Dosh Puja'],
    languages: ['Sanskrit', 'Hindi', 'English'],
    mobile: BUSINESS.phone.raw,
    address: 'Harsiddhi Marg, Ujjain, MP',
    availability: 'AVAILABLE',
    status: 'ACTIVE',
    bio: 'Renowned for explaining Vedic mandala symbolism warmly to families and international pilgrims.',
    createdAt: subDays(new Date(), 280).toISOString(),
  },
  {
    id: 'PND-003',
    name: 'Pt. Kailash Narayan Dubey',
    avatarUrl: IMAGES.vedicPandits,
    experienceYears: 22,
    specialization: ['Rudrabhishek Puja', 'Laghu Rudrabhishek', 'Mahamrityunjaya Jaap'],
    languages: ['Sanskrit', 'Hindi', 'Marathi'],
    mobile: BUSINESS.phone.raw,
    address: 'Ram Ghat Precinct, Ujjain, MP',
    availability: 'BUSY',
    status: 'ACTIVE',
    bio: 'Senior Shaiva scholar specializing in synchronized Sri Rudram chanting and Mahamrityunjaya anushthan.',
    createdAt: subDays(new Date(), 260).toISOString(),
  },
  {
    id: 'PND-004',
    name: 'Pt. Omprakash Upadhyay',
    avatarUrl: IMAGES.vedicPandits,
    experienceYears: 14,
    specialization: ['Pitra Dosh Puja', 'Kaal Sarp Dosh Puja'],
    languages: ['Sanskrit', 'Hindi', 'Gujarati'],
    mobile: BUSINESS.phone.raw,
    address: 'Siddhwat Ghat Road, Ujjain, MP',
    availability: 'AVAILABLE',
    status: 'ACTIVE',
    bio: 'Calmly guides ancestral tarpan and Shipra riverfront remembrance ceremonies.',
    createdAt: subDays(new Date(), 240).toISOString(),
  },
  {
    id: 'PND-005',
    name: 'Acharya Harishchandra Mishra',
    avatarUrl: IMAGES.vedicPandits,
    experienceYears: 20,
    specialization: ['Sarva Dosh Nivaran Puja', 'Angarak Dosh Puja', 'Shani Dosh Puja'],
    languages: ['Sanskrit', 'Hindi'],
    mobile: BUSINESS.phone.raw,
    address: 'Mahakal Lok Colony, Ujjain, MP',
    availability: 'AVAILABLE',
    status: 'ACTIVE',
    bio: 'Experienced multi-pandit lead for comprehensive family dosh nivaran ceremonies.',
    createdAt: subDays(new Date(), 210).toISOString(),
  },
  {
    id: 'PND-006',
    name: 'Pt. Vinod Kumar Trivedi',
    avatarUrl: IMAGES.vedicPandits,
    experienceYears: 11,
    specialization: ['Satyanarayan Puja', 'Ganesh Puja', 'Lakshmi Puja'],
    languages: ['Sanskrit', 'Hindi', 'English'],
    mobile: BUSINESS.phone.raw,
    address: 'Freeganj, Ujjain, MP',
    availability: 'AVAILABLE',
    status: 'ACTIVE',
    bio: 'Welcoming storyteller for family Satyanarayan Vrat Katha and festive household ceremonies.',
    createdAt: subDays(new Date(), 190).toISOString(),
  },
  {
    id: 'PND-007',
    name: 'Pt. Maheshwar Pathak',
    avatarUrl: IMAGES.vedicPandits,
    experienceYears: 16,
    specialization: ['Kaal Bhairav Puja', 'Maa Baglamukhi Puja'],
    languages: ['Sanskrit', 'Hindi'],
    mobile: BUSINESS.phone.raw,
    address: 'Bhairavgarh Road, Ujjain, MP',
    availability: 'ON_LEAVE',
    status: 'ACTIVE',
    bio: 'Sattvic Shakta and Bhairav tradition scholar rooted in ancient Avantika customs.',
    createdAt: subDays(new Date(), 160).toISOString(),
  },
  {
    id: 'PND-008',
    name: 'Pt. Ashok Vyas',
    avatarUrl: IMAGES.vedicPandits,
    experienceYears: 13,
    specialization: ['Mangalnath Puja', 'Bhat Puja', 'Mangal Dosh Puja'],
    languages: ['Sanskrit', 'Hindi', 'Marathi'],
    mobile: BUSINESS.phone.raw,
    address: 'Ankpat Marg, Ujjain, MP',
    availability: 'AVAILABLE',
    status: 'ACTIVE',
    bio: 'Devoted to cooling Bhat shringar offerings and patient ceremony instruction.',
    createdAt: subDays(new Date(), 140).toISOString(),
  },
  {
    id: 'PND-009',
    name: 'Pt. Prakash Chandra Dixit',
    avatarUrl: IMAGES.vedicPandits,
    experienceYears: 19,
    specialization: ['Shiva Shringar & Sankalp', 'Rudrabhishek Puja'],
    languages: ['Sanskrit', 'Hindi'],
    mobile: BUSINESS.phone.raw,
    address: 'Patni Bazar, Ujjain, MP',
    availability: 'AVAILABLE',
    status: 'ACTIVE',
    bio: 'Specializes in evening floral shringar and Sandhya aarti traditions.',
    createdAt: subDays(new Date(), 110).toISOString(),
  },
  {
    id: 'PND-010',
    name: 'Pt. Rameshwaram Dwivedi',
    avatarUrl: IMAGES.vedicPandits,
    experienceYears: 9,
    specialization: ['Navgraha Shanti Puja', 'Shani Dosh Puja'],
    languages: ['Sanskrit', 'Hindi'],
    mobile: BUSINESS.phone.raw,
    address: 'Nanakheda, Ujjain, MP',
    availability: 'AVAILABLE',
    status: 'INACTIVE',
    bio: 'Currently inactive profile for directory filter testing.',
    createdAt: subDays(new Date(), 80).toISOString(),
  },
];

function makeSeedBooking(
  num: number,
  user: UserAccount,
  pujaIndex: number,
  status: BookingWorkflowStatus,
  daysOffsetFromToday: number,
  slot: 'Morning' | 'Afternoon' | 'Evening',
  panditId?: string,
  customerRemarks = '',
  internalNotes = '',
  explicitMode?: 'ONLINE' | 'OFFLINE' | 'LEGACY'
): ManagedBooking {
  const puja = SEED_PUJAS[pujaIndex % SEED_PUJAS.length];
  const pkg = puja.packages[num % puja.packages.length];
  const isLegacy = explicitMode === 'LEGACY';
  const cfg = puja.modeConfig ?? getDefaultModeConfig(puja);
  const resolvedMode: 'ONLINE' | 'OFFLINE' | undefined = isLegacy
    ? undefined
    : explicitMode ??
      (cfg.onlineEnabled && cfg.offlineEnabled
        ? num % 2 === 0
          ? 'ONLINE'
          : 'OFFLINE'
        : cfg.onlineEnabled
        ? 'ONLINE'
        : 'OFFLINE');

  const baseAmount = resolvedMode
    ? getModePackagePrice(puja, pkg, resolvedMode)
    : pkg.price;
  const arrangementFee = resolvedMode === 'ONLINE' ? 151 : 251;
  const taxAmount = Math.round((baseAmount + arrangementFee) * 0.05);
  const amount = baseAmount + arrangementFee + taxAmount;
  const preferredDate = format(addDays(new Date(), daysOffsetFromToday), 'yyyy-MM-dd');
  const createdAt = subDays(new Date(), Math.max(1, 35 - num)).toISOString();
  const isAssigned = ['PANDIT_ASSIGNED', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED'].includes(status);
  const isAuthorized = ['CONFIRMED', 'PANDIT_ASSIGNED', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED'].includes(status);

  const timeline = [
    {
      id: `tl-${num}-1`,
      status: 'PENDING' as BookingWorkflowStatus,
      timestamp: createdAt,
      actor: `${user.firstName} ${user.lastName}`,
      remark: 'Booking request submitted online (Demo).',
    },
  ];
  if (status !== 'PENDING') {
    timeline.push({
      id: `tl-${num}-2`,
      status,
      timestamp: subDays(new Date(), Math.max(0, 12 - (num % 10))).toISOString(),
      actor: 'Administrator',
      remark: customerRemarks || `Status updated to ${status.replace('_', ' ')}.`,
    });
  }

  return {
    bookingId: `UJP-26-${String(2000 + num)}`,
    userId: user.id,
    userName: `${user.firstName} ${user.lastName}`,
    pujaId: puja.id,
    pujaSlug: puja.slug,
    pujaName: puja.name,
    packageId: pkg.id,
    packageName: pkg.name,
    pujaMode: resolvedMode,
    pujaModeLabel: resolvedMode === 'ONLINE' ? 'Online Puja' : resolvedMode === 'OFFLINE' ? 'Offline Puja' : undefined,
    preferredDate,
    preferredTime: slot,
    devoteeDetails: {
      fullName: `${user.firstName} ${user.lastName}`,
      mobile: user.mobile,
      whatsapp: user.mobile,
      email: user.email,
      gotra: num % 2 === 0 ? 'Bharadwaj' : 'Kashyap',
      city: user.address.split(',').slice(-2, -1)[0]?.trim() || 'Indore',
      state: 'Madhya Pradesh',
      country: 'India',
      devoteeCount: resolvedMode === 'ONLINE' ? 1 : (num % 4) + 1,
      locationPreference:
        resolvedMode === 'ONLINE'
          ? 'Online Sankalp Participation'
          : num % 3 === 0
          ? 'Shipra Ghat Pavilion'
          : 'Temple Courtyard (Ujjain)',
      priestPreference: 'Hindi Speaking Pandit',
      specialRequirements: num % 5 === 0 ? 'Chair seating for elderly parents.' : '',
    },
    onlineDetails:
      resolvedMode === 'ONLINE'
        ? {
            meetingLink: isAuthorized
              ? `https://meet.google.com/ujp-${2000 + num}-puja`
              : undefined,
            streamingPlatform: num % 4 === 0 ? 'Zoom Live' : 'Google Meet',
            instructions: cfg.onlineInstructions,
            onlineStatus:
              status === 'COMPLETED'
                ? 'COMPLETED'
                : status === 'IN_PROGRESS'
                ? 'LIVE'
                : isAuthorized
                ? 'LINK_SHARED'
                : 'NOT_STARTED',
          }
        : undefined,
    offlineDetails:
      resolvedMode === 'OFFLINE'
        ? {
            locationDetails: cfg.offlineLocation,
            attendanceStatus:
              status === 'COMPLETED'
                ? 'COMPLETED'
                : status === 'IN_PROGRESS'
                ? 'CHECKED_IN'
                : 'EXPECTED',
            physicalInstructions: 'Please report 15 minutes before Muhurat with family Gotra details.',
          }
        : undefined,
    status,
    assignedPanditId: isAssigned ? panditId : undefined,
    confirmedDate: isAuthorized ? preferredDate : undefined,
    confirmedTime: isAuthorized
      ? slot === 'Morning'
        ? '07:30 AM'
        : slot === 'Afternoon'
        ? '12:00 PM'
        : '05:30 PM'
      : undefined,
    baseAmount,
    arrangementFee,
    taxAmount,
    amount,
    paymentStatus:
      status === 'CANCELLED' || status === 'REJECTED'
        ? 'DEMO_REFUNDED'
        : status === 'PENDING'
        ? 'DEMO_PENDING'
        : 'DEMO_PAID',
    paymentMethod:
      resolvedMode === 'ONLINE'
        ? num % 4 === 0
          ? 'CARD'
          : 'UPI'
        : num % 3 === 0
        ? 'CASH_AT_TEMPLE'
        : 'UPI',
    customerRemarks,
    internalNotes,
    timeline,
    createdAt,
    updatedAt: timeline[timeline.length - 1].timestamp,
  };
}

export const SEED_BOOKINGS: ManagedBooking[] = [
  makeSeedBooking(1, SEED_USERS[0], 0, 'PANDIT_ASSIGNED', 4, 'Morning', 'PND-001', 'Please arrive 15 minutes early near Mangalnath gate.', 'VIP family seating reserved.', 'OFFLINE'),
  makeSeedBooking(2, SEED_USERS[0], 7, 'SCHEDULED', 9, 'Evening', 'PND-003', 'Online Rudrabhishek streaming session confirmed.', 'Check microphone and lighting in pavilion.', 'ONLINE'),
  makeSeedBooking(3, SEED_USERS[0], 4, 'PENDING', 14, 'Morning', undefined, '', 'New demo request awaiting review.', 'ONLINE'),
  makeSeedBooking(4, SEED_USERS[0], 1, 'COMPLETED', -8, 'Morning', 'PND-008', 'Thank you for participating with family.', 'Legacy record without pujaMode.', 'LEGACY'),
  makeSeedBooking(5, SEED_USERS[1], 2, 'UNDER_REVIEW', 6, 'Morning', undefined, 'Reviewing preferred Amavasya date.', 'Check Ram Ghat pavilion slot.'),
  makeSeedBooking(6, SEED_USERS[2], 3, 'CONFIRMED', 7, 'Evening', undefined, 'Slot confirmed; pandit assignment soon.', 'Assign Pt. Dixit or Mishra.'),
  makeSeedBooking(7, SEED_USERS[3], 5, 'PENDING', 10, 'Morning', undefined, '', 'Awaiting initial call.'),
  makeSeedBooking(8, SEED_USERS[4], 6, 'SCHEDULED', 5, 'Morning', 'PND-005', 'Extended multi-pandit arrangement confirmed.', 'Requires 5 acharyas.'),
  makeSeedBooking(9, SEED_USERS[5], 8, 'IN_PROGRESS', 0, 'Morning', 'PND-003', 'Morning jaap session underway.', 'Day 1 of mantra jaap.'),
  makeSeedBooking(10, SEED_USERS[6], 9, 'COMPLETED', -14, 'Morning', 'PND-004', 'Pitru remembrance completed gracefully.', 'Archive receipt.'),
  makeSeedBooking(11, SEED_USERS[7], 10, 'CONFIRMED', 11, 'Morning', undefined, 'Morning muhurat reserved.', 'Confirm flowers.'),
  makeSeedBooking(12, SEED_USERS[8], 11, 'PANDIT_ASSIGNED', 8, 'Morning', 'PND-001', 'Assigned Acharya Devendra Shastri.', 'Confirm coconut count.'),
  makeSeedBooking(13, SEED_USERS[1], 12, 'PENDING', 16, 'Afternoon', undefined, '', 'Needs review.'),
  makeSeedBooking(14, SEED_USERS[2], 13, 'COMPLETED', -22, 'Morning', 'PND-003', 'Laghu Rudrabhishek concluded with aarti.', 'Positive family feedback.'),
  makeSeedBooking(15, SEED_USERS[3], 14, 'REJECTED', 3, 'Evening', undefined, 'Requested evening slot unavailable; please pick another date.', 'Pavilion booked for festival.'),
  makeSeedBooking(16, SEED_USERS[4], 15, 'CANCELLED', 12, 'Morning', undefined, 'Cancelled by devotee due to travel change.', 'Demo refund marked.'),
  makeSeedBooking(17, SEED_USERS[5], 16, 'SCHEDULED', 15, 'Morning', 'PND-007', 'Yellow vastra & turmeric offerings prepared.', 'Double check PND-007 leave status.'),
  makeSeedBooking(18, SEED_USERS[6], 17, 'COMPLETED', -5, 'Evening', 'PND-009', 'Evening floral shringar completed.', 'Completed.'),
  makeSeedBooking(19, SEED_USERS[7], 18, 'UNDER_REVIEW', 19, 'Morning', undefined, 'Checking preferred Wednesday slot.', 'Review.'),
  makeSeedBooking(20, SEED_USERS[8], 19, 'CONFIRMED', 21, 'Evening', undefined, 'Evening Lakshmi Puja slot confirmed.', 'Assign Pt. Trivedi.'),
];

export const SEED_NOTIFICATIONS: AppNotification[] = Array.from({ length: 15 }).map((_, idx) => {
  const isAdminNotif = idx % 3 === 0;
  const booking = SEED_BOOKINGS[idx % SEED_BOOKINGS.length];
  return {
    id: `NTF-${String(300 + idx)}`,
    recipientRole: isAdminNotif ? 'ADMIN' : 'USER',
    recipientId: isAdminNotif ? 'ALL_ADMINS' : idx < 8 ? SEED_USERS[0].id : booking.userId,
    title: isAdminNotif
      ? `Booking update: ${booking.bookingId}`
      : idx % 2 === 0
      ? `Pandit assigned for ${booking.pujaName}`
      : `Status updated: ${booking.status.replace('_', ' ')}`,
    message: isAdminNotif
      ? `${booking.userName} has a ${booking.status.replace('_', ' ')} request for ${booking.pujaName}.`
      : `Your ${booking.pujaName} booking (${booking.bookingId}) is currently ${booking.status.replace('_', ' ')}.`,
    bookingId: booking.bookingId,
    read: idx > 6,
    createdAt: subDays(new Date(), idx).toISOString(),
  };
});

export const SEED_SETTINGS: PlatformSettings = {
  platformName: BUSINESS.brandName,
  supportPhone: BUSINESS.phone.display,
  supportEmail: BUSINESS.email.primary,
  taxRatePercent: 5,
  arrangementFeeInr: 251,
  maintenanceMode: false,
  allowNewRegistrations: true,
  announcementBanner: BUSINESS.tagline,
};
