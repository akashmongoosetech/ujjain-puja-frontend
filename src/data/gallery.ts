import type { GalleryItem } from '../types';
import { IMAGES } from './images';

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Golden Sunrise Over Ujjain Temple Spires',
    category: 'Temples',
    location: 'Central Heritage Precinct, Ujjain',
    description:
      'Early morning sunlight filtering through ancient sandstone shikharas draped with fresh marigold garlands.',
    image: IMAGES.heroTemple,
    imageAlt: 'Grand carved sandstone temple complex in Ujjain at golden sunrise',
  },
  {
    id: 'gal-2',
    title: 'Sacred Mangal Havan Offering',
    category: 'Rituals',
    location: 'Mangalnath Tradition Pavilion',
    description:
      'Vedic pandit offering herbal samagri and pure cow ghee into a copper havan kund beside red hibiscus blossoms.',
    image: IMAGES.havanRitual,
    imageAlt: 'Traditional Hindu priest performing Vedic havan ceremony with copper kalash and red flowers',
  },
  {
    id: 'gal-3',
    title: 'Twilight Oil Lamps at Shipra River',
    category: 'Sacred Ghats',
    location: 'Ram Ghat, Shipra River',
    description:
      'Hundreds of flickering earthen and brass diyas illuminating ancient steps and reflecting gently across calm evening waters.',
    image: IMAGES.shipraGhat,
    imageAlt: 'Evening lamps reflecting on the tranquil Shipra River ghats in Ujjain',
  },
  {
    id: 'gal-4',
    title: 'Panchamrit Rudrabhishek Offering',
    category: 'Rituals',
    location: 'Shiva Temple Sanctum',
    description:
      'A gentle stream of sacred milk poured from an antique copper pot over a black stone Shivalinga adorned with bilva leaves.',
    image: IMAGES.rudrabhishek,
    imageAlt: 'Sacred milk pouring over a Shivalinga decorated with bilva leaves and marigolds',
  },
  {
    id: 'gal-5',
    title: 'Vedic Scholars in Morning Recitation',
    category: 'Rituals',
    location: 'Sandstone Courtyard Pavilion',
    description:
      'Three traditionally trained pandits chanting Sanskrit scriptures together amid sunlit carved stone arches.',
    image: IMAGES.vedicPandits,
    imageAlt: 'Three traditional Vedic pandits seated with scriptures and brass kalash performing puja',
  },
  {
    id: 'gal-6',
    title: 'Authentic Puja Samagri Preparation',
    category: 'Puja Samagri',
    location: 'Ujjain Preparation Sanctuary',
    description:
      'Handpicked fresh marigold blooms, copper kalash, rudraksha mala, kumkum, saffron strands, turmeric, and brass diya lamp.',
    image: IMAGES.pujaSamagri,
    imageAlt: 'Overhead editorial view of brass diya lamp, kalash, rudraksha beads, and fresh puja items',
  },
  {
    id: 'gal-7',
    title: 'Evening Aarti Atmosphere Preview (Demo)',
    category: 'Video Previews',
    location: 'Shipra River Ghats, Ujjain',
    description:
      'A visual preview frame showcasing the tranquil dusk lamp lighting atmosphere. Live video streaming is reserved for future backend integration.',
    image: IMAGES.shipraGhat,
    imageAlt: 'Preview frame of twilight aarti lights along the Shipra River',
    isVideoPreview: true,
    videoDuration: '02:45 Preview',
  },
  {
    id: 'gal-8',
    title: 'Sri Rudram Chanting Session Preview (Demo)',
    category: 'Video Previews',
    location: 'Vedic Pavilion, Ujjain',
    description:
      'Preview still representing how remote family video updates appear in a future connected booking release.',
    image: IMAGES.vedicPandits,
    imageAlt: 'Preview frame of Vedic chanting ceremony inside Ujjain temple pavilion',
    isVideoPreview: true,
    videoDuration: '04:10 Preview',
  },
];
