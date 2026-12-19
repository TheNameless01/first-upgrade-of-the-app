import catPlate from '../assets/images/cat_anatomy_plate_1797615742975.jpg';
import cowPlate from '../assets/images/cow_anatomy_plate_1797617189138.jpg';
import dogPlate from '../assets/images/dog_anatomy_plate_1797608773605.jpg';
import frogPlate from '../assets/images/frog_anatomy_plate_1797618859005.jpg';
import horsePlate from '../assets/images/horse_anatomy_plate_1797617488120.jpg';
import salmonPlate from '../assets/images/salmon_anatomy_plate_1797608772675.jpg';
import type { CreatureMetadata } from '../types/anatomy';

export const CREATURES: CreatureMetadata[] = [
  {
    id: 'dog',
    scientificName: 'Canis lupus familiaris',
    category: 'mammals',
    availability: 'available',
    plateImage: dogPlate,
    availableSystems: ['skeleton', 'muscles', 'organs', 'skin'],
    supportedLevels: ['beginner', 'intermediate', 'advanced'],
    assetIds: [
      'dog-vetatlas-skeletal-glb',
      'dog-vetatlas-muscular-glb',
      'dog-vetatlas-visceral-glb',
      'dog-vetatlas-integumentary-glb',
    ],
    systemGlbUrls: {
      skeleton: '/models/dog/skeletal.glb',
      muscles: '/models/dog/muscular.glb',
      organs: '/models/dog/visceral.glb',
      skin: '/models/dog/integumentary.glb',
    },
    facing: '-z',
    defaultCameraTarget: [0, 0.30, -0.02],
    defaultCameraDistance: 1.72,
  },
  {
    id: 'cat',
    scientificName: 'Felis catus',
    category: 'mammals',
    availability: 'available',
    plateImage: catPlate,
    availableSystems: ['skeleton', 'muscles', 'organs', 'skin'],
    supportedLevels: ['beginner', 'intermediate', 'advanced'],
    assetIds: [
      'cat-vetatlas-skeletal-glb',
      'cat-vetatlas-muscular-glb',
      'cat-vetatlas-visceral-glb',
      'cat-vetatlas-integumentary-glb',
    ],
    systemGlbUrls: {
      skeleton: '/models/cat/skeletal.glb',
      muscles: '/models/cat/muscular.glb',
      organs: '/models/cat/visceral.glb',
      skin: '/models/cat/integumentary.glb',
    },
    facing: '-z',
    defaultCameraTarget: [0, 0.16, -0.02],
    defaultCameraDistance: 1.05,
  },
  {
    id: 'cow',
    scientificName: 'Bos taurus',
    category: 'mammals',
    availability: 'available',
    plateImage: cowPlate,
    availableSystems: ['skeleton', 'muscles', 'organs', 'skin'],
    supportedLevels: ['beginner', 'intermediate', 'advanced'],
    assetIds: [
      'cow-vetatlas-skeletal-glb',
      'cow-vetatlas-muscular-glb',
      'cow-vetatlas-visceral-glb',
      'cow-vetatlas-integumentary-glb',
    ],
    systemGlbUrls: {
      skeleton: '/models/cow/skeletal.glb',
      muscles: '/models/cow/muscular.glb',
      organs: '/models/cow/visceral.glb',
      skin: '/models/cow/integumentary.glb',
    },
    facing: '-z',
    defaultCameraTarget: [0, 0.56, -0.02],
    defaultCameraDistance: 3.1,
  },
  {
    id: 'horse',
    scientificName: 'Equus caballus',
    category: 'mammals',
    availability: 'available',
    plateImage: horsePlate,
    availableSystems: ['skeleton', 'muscles', 'organs', 'skin'],
    supportedLevels: ['beginner', 'intermediate', 'advanced'],
    assetIds: [
      'horse-vetatlas-skeletal-glb',
      'horse-vetatlas-muscular-glb',
      'horse-vetatlas-visceral-glb',
      'horse-vetatlas-integumentary-glb',
    ],
    systemGlbUrls: {
      skeleton: '/models/horse/skeletal.glb',
      muscles: '/models/horse/muscular.glb',
      organs: '/models/horse/visceral.glb',
      skin: '/models/horse/integumentary.glb',
    },
    facing: '-z',
    defaultCameraTarget: [0, 0.92, -0.02],
    defaultCameraDistance: 4.35,
  },
  {
    id: 'salmon',
    scientificName: 'Salmo salar',
    category: 'fish',
    availability: 'available',
    plateImage: salmonPlate,
    availableSystems: ['skeleton', 'muscles', 'organs', 'skin'],
    supportedLevels: ['beginner', 'intermediate', 'advanced'],
    assetIds: ['salmon-procedural-multilayer'],
    defaultCameraTarget: [0, 0.52, 0],
    defaultCameraDistance: 3.15,
  },
  {
    id: 'human',
    scientificName: 'Homo sapiens',
    category: 'humans',
    availability: 'awaiting-assets',
    availableSystems: [],
    supportedLevels: ['beginner', 'intermediate', 'advanced'],
    assetIds: ['human-z-anatomy-glb-slot'],
    glbUrl: '/models/humans/human-anatomy.glb',
    defaultCameraTarget: [0, 0.9, 0],
    defaultCameraDistance: 3.0,
  },
  {
    id: 'frog',
    scientificName: 'Rana temporaria',
    category: 'amphibians',
    availability: 'available',
    plateImage: frogPlate,
    availableSystems: ['skeleton', 'muscles', 'organs', 'skin'],
    supportedLevels: ['beginner', 'intermediate', 'advanced'],
    assetIds: ['frog-procedural-multilayer'],
    facing: '-z',
    defaultCameraTarget: [0, 0.22, -0.09],
    defaultCameraDistance: 1.85,
  },
];

export function getCreatureById(id: string): CreatureMetadata | undefined {
  return CREATURES.find((c) => c.id === id);
}
