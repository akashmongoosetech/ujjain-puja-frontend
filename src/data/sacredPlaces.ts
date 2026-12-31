import type { SacredPlace } from '../types';
import { IMAGES } from './images';

export const SACRED_PLACES: SacredPlace[] = [
  {
    name: 'Shri Mahakaleshwar Temple',
    sanskritName: 'श्री महाकालेश्वर ज्योतिर्लिंग',
    subtitle: 'One of the twelve revered Jyotirlingas',
    description:
      'The spiritual heart of Ujjain and the only south-facing (Dakshinamukhi) Jyotirlinga, revered for centuries of unbroken Shiva devotion, Vedic chanting, and sacred Bhasma Aarti traditions.',
    image: IMAGES.heroTemple,
    imageAlt: 'Carved sandstone spires of a grand temple complex in Ujjain at golden sunrise',
    distance: 'Central Ujjain · Old City',
  },
  {
    name: 'Sacred Shipra River & Ram Ghat',
    sanskritName: 'मोक्षदायिनी शिप्रा नदी',
    subtitle: 'Historic ghats of ancestral prayer & Simhastha Kumbh',
    description:
      'Winding gently along Ujjain’s eastern edge, the Shipra River welcomes devotees for sunrise snan, Pitru tarpan ceremonies, and glowing evening aarti lamps reflecting across calm waters.',
    image: IMAGES.shipraGhat,
    imageAlt: 'Ancient stone steps and glowing oil lamps reflecting in the Shipra River at twilight',
    distance: '1.2 km from Mahakaleshwar',
  },
  {
    name: 'Harsiddhi Mata Temple',
    sanskritName: 'हरसिद्धि माता शक्तिपीठ',
    subtitle: 'Revered Shakti Peeth lit by twin deepstambhs',
    description:
      'Known for its soaring dark-stone lamp towers illuminated with hundreds of oil diyas during dusk aarti, Harsiddhi Temple is a timeless center of Shakti reverence in Avanti.',
    image: IMAGES.havanRitual,
    imageAlt: 'Warm ritual lamp glow and temple courtyard in Ujjain',
    distance: '0.5 km from Mahakaleshwar',
  },
  {
    name: 'Mangalnath Temple',
    sanskritName: 'मंगलनाथ मंदिर',
    subtitle: 'Traditional seat of Mangal Dosh & Bhat Puja',
    description:
      'Overlooking the tranquil banks of the Shipra River, Mangalnath is traditionally regarded as the birthplace of Mars (Mangala) and hosts authentic Bhat Puja and Mangal Shanti ceremonies.',
    image: IMAGES.rudrabhishek,
    imageAlt: 'Sacred abhishek ceremony offered on a stone Shivalinga with bilva leaves and flowers',
    distance: '4.5 km from Central Ujjain',
  },
  {
    name: 'Sandipani Ashram',
    sanskritName: 'सांदीपनि आश्रम',
    subtitle: 'Ancient Vedic gurukul heritage site',
    description:
      'Associated in Puranic tradition with the learning years of Lord Krishna, Balarama, and Sudama, this serene hermitage preserves the timeless scholarly spirit of Ujjain.',
    image: IMAGES.vedicPandits,
    imageAlt: 'Vedic scholars reciting traditional scriptures inside a quiet carved pavilion',
    distance: '5 km from Central Ujjain',
  },
];
