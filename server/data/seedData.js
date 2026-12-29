// Starting catalogue for AALA Wraps. Prices are NOT stored: every request gets a quote.
const services = [
  { name: 'Full Laptop Skin', category: 'Laptop Skins', icon: 'laptop-outline', description: 'Lid, base and palm-rest skin cut to your exact laptop model.' },
  { name: 'Custom Printed Laptop Skin', category: 'Laptop Skins', icon: 'color-palette-outline', description: 'Your own photo, artwork or name printed on a full skin.' },
  { name: 'Trackpad & Palm-rest Skin', category: 'Laptop Skins', icon: 'hand-left-outline', description: 'Protects the area your hands touch every day.' },
  { name: 'Keyboard Stickers', category: 'Laptop Skins', icon: 'keypad-outline', needsDesign: false, description: 'Urdu/Arabic or coloured key stickers for most keyboards.' },
  { name: 'Custom Die-cut Stickers', category: 'Stickers', icon: 'shapes-outline', needsDevice: false, description: 'Any shape, any size. Send your design or describe it.' },
  { name: 'Business Logo Stickers & Labels', category: 'Stickers', icon: 'business-outline', needsDevice: false, description: 'Product labels and logo stickers in bulk.' },
  { name: 'Name & Initials Decal', category: 'Stickers', icon: 'text-outline', needsDevice: false, description: 'Your name or initials in vinyl, in the font you choose.' },
  { name: 'Mobile Phone Skin', category: 'Phone & Tablet Skins', icon: 'phone-portrait-outline', description: 'Back and camera-area skin for your phone model.' },
  { name: 'iPad / Tablet Skin', category: 'Phone & Tablet Skins', icon: 'tablet-portrait-outline', description: 'Full back skin for tablets.' },
  { name: 'Screen Protector', category: 'Phone & Tablet Skins', icon: 'shield-checkmark-outline', needsDesign: false, description: 'Screen protector for laptop, tablet or phone.' },
  { name: 'Car & Bike Vinyl Decals', category: 'Vehicle Decals', icon: 'car-sport-outline', needsDevice: false, description: 'Stripes, names and logos for cars and bikes.' },
  { name: 'Corporate Laptop Branding (Bulk)', category: 'Corporate Branding', icon: 'briefcase-outline', description: 'Company logo skins for a whole team of laptops.' },
  { name: 'Skin Removal & Re-wrap', category: 'Repair & Cleaning', icon: 'refresh-outline', description: 'Old skin removed cleanly and a new one applied.' },
  { name: 'Laptop Deep Cleaning', category: 'Repair & Cleaning', icon: 'sparkles-outline', needsDesign: false, description: 'Inside and outside cleaning, fan dust removal.' },
];

// Real photos of AALA Wraps laptop skins (server/public/designs), shared by the shop.
const photoDesigns = [
  {
    'name': 'Neon Headphones Girl',
    'featured': true,
    'category': 'Laptop Skins',
    'image': '/designs/neon-headphones-girl.jpg',
    'colors': [
      '#342949',
      '#616072'
    ],
    'pattern': 'split',
    'tags': [
      'anime',
      'neon'
    ]
  },
  {
    'name': 'Galaxy Burst',
    'featured': true,
    'category': 'Laptop Skins',
    'image': '/designs/galaxy-burst.jpg',
    'colors': [
      '#1D1821',
      '#312944'
    ],
    'pattern': 'split',
    'tags': [
      'space',
      'purple'
    ]
  },
  {
    'name': 'Midnight Supercar',
    'featured': true,
    'category': 'Laptop Skins',
    'image': '/designs/midnight-supercar.jpg',
    'colors': [
      '#29272E',
      '#4A4041'
    ],
    'pattern': 'split',
    'tags': [
      'car',
      'dark'
    ]
  },
  {
    'name': 'Lava Hex',
    'featured': true,
    'category': 'Laptop Skins',
    'image': '/designs/lava-hex.jpg',
    'colors': [
      '#312B35',
      '#5A6575'
    ],
    'pattern': 'split',
    'tags': [
      '3d',
      'abstract'
    ]
  },
  {
    'name': 'Golden Kitten',
    'featured': true,
    'category': 'Laptop Skins',
    'image': '/designs/golden-kitten.jpg',
    'colors': [
      '#2B242B',
      '#6F5640'
    ],
    'pattern': 'split',
    'tags': [
      'cat',
      'cute'
    ]
  },
  {
    'name': 'Sunset Skies',
    'featured': true,
    'category': 'Laptop Skins',
    'image': '/designs/sunset-skies.jpg',
    'colors': [
      '#346DC5',
      '#153886'
    ],
    'pattern': 'split',
    'tags': [
      'sky',
      'scenery'
    ]
  },
  {
    'name': 'Moonlight Cat Girl',
    'category': 'Laptop Skins',
    'image': '/designs/moonlight-cat-girl.jpg',
    'colors': [
      '#676765',
      '#303334'
    ],
    'pattern': 'split',
    'tags': [
      'anime',
      'cat'
    ]
  },
  {
    'name': 'Night Racer',
    'category': 'Laptop Skins',
    'image': '/designs/night-racer.jpg',
    'colors': [
      '#262930',
      '#49494F'
    ],
    'pattern': 'split',
    'tags': [
      'car',
      'dark'
    ]
  },
  {
    'name': 'Lilac Butterflies',
    'category': 'Laptop Skins',
    'image': '/designs/lilac-butterflies.jpg',
    'colors': [
      '#AAB3CE',
      '#8C8FAF'
    ],
    'pattern': 'split',
    'tags': [
      'butterfly',
      'pastel'
    ]
  },
  {
    'name': 'Rainbow Butterflies',
    'category': 'Laptop Skins',
    'image': '/designs/rainbow-butterflies.jpg',
    'colors': [
      '#3D4666',
      '#678377'
    ],
    'pattern': 'split',
    'tags': [
      'butterfly',
      'colourful'
    ]
  },
  {
    'name': 'Green Valley',
    'category': 'Laptop Skins',
    'image': '/designs/green-valley.jpg',
    'colors': [
      '#42B2D1',
      '#488276'
    ],
    'pattern': 'split',
    'tags': [
      'scenery',
      'nature'
    ]
  },
  {
    'name': 'Cherry Blossom Samurai',
    'category': 'Laptop Skins',
    'image': '/designs/cherry-blossom-samurai.jpg',
    'colors': [
      '#43474C',
      '#8C9191'
    ],
    'pattern': 'split',
    'tags': [
      'anime',
      'samurai'
    ]
  },
  {
    'name': 'Rainy City Drive',
    'category': 'Laptop Skins',
    'image': '/designs/rainy-city-drive.jpg',
    'colors': [
      '#5B5E67',
      '#88878E'
    ],
    'pattern': 'split',
    'tags': [
      'car',
      'city'
    ]
  },
  {
    'name': 'Golden Hour Classic',
    'category': 'Laptop Skins',
    'image': '/designs/golden-hour-classic.jpg',
    'colors': [
      '#262222',
      '#695650'
    ],
    'pattern': 'split',
    'tags': [
      'car',
      'classic'
    ]
  },
  {
    'name': 'Fluffy Cat',
    'category': 'Laptop Skins',
    'image': '/designs/fluffy-cat.jpg',
    'colors': [
      '#64615E',
      '#9C9D9B'
    ],
    'pattern': 'split',
    'tags': [
      'cat',
      'sketch'
    ]
  },
  {
    'name': 'Ink Samurai',
    'category': 'Laptop Skins',
    'image': '/designs/ink-samurai.jpg',
    'colors': [
      '#7D8082',
      '#ABAEAD'
    ],
    'pattern': 'split',
    'tags': [
      'samurai',
      'sketch'
    ]
  },
  {
    'name': 'Travel Doodles',
    'category': 'Laptop Skins',
    'image': '/designs/travel-doodles.jpg',
    'colors': [
      '#4C4E4E',
      '#9A9D9E'
    ],
    'pattern': 'split',
    'tags': [
      'doodle',
      'travel'
    ]
  }
];

const swatchDesigns = [
  ['Neon Racer', 'Phone & Tablet Skins', ['#22D3EE', '#A21CAF'], 'stripes', ['neon']],
  ['Matte Navy', 'Phone & Tablet Skins', ['#1E3A5F'], 'solid', ['blue', 'matte']],
  ['Golden Sand', 'Phone & Tablet Skins', ['#D4A373', '#FAEDCD'], 'split', ['gold']],
  ['Polka Pop', 'Stickers', ['#FACC15', '#111827'], 'dots', ['fun']],
  ['Classic Red', 'Stickers', ['#DC2626'], 'solid', ['red']],
  ['Racing Stripes', 'Vehicle Decals', ['#FFFFFF', '#DC2626'], 'stripes', ['car', 'stripes']],
  ['Matte Black Decal', 'Vehicle Decals', ['#0F172A'], 'solid', ['black']],
  ['Brand Blue', 'Corporate Branding', ['#2563EB', '#FFFFFF'], 'split', ['corporate']],
].map(([name, category, colors, pattern, tags]) => ({ name, category, colors, pattern, tags }));

const designs = [...photoDesigns, ...swatchDesigns];

const stock = [
  { name: 'Matte Black Vinyl', type: 'Vinyl', unit: 'metres', quantity: 18, reorderLevel: 5 },
  { name: 'Gloss White Vinyl', type: 'Vinyl', unit: 'metres', quantity: 4, reorderLevel: 5 },
  { name: 'Carbon Fibre Vinyl', type: 'Vinyl', unit: 'metres', quantity: 9, reorderLevel: 4 },
  { name: 'Printable Vinyl (A4)', type: 'Sticker Paper', unit: 'sheets', quantity: 120, reorderLevel: 30 },
  { name: 'Matte Laminate', type: 'Laminate', unit: 'metres', quantity: 12, reorderLevel: 5 },
  { name: 'Tempered Glass (6.7")', type: 'Screen Protector', unit: 'pcs', quantity: 3, reorderLevel: 10 },
  { name: 'Precision Cutter Blades', type: 'Tool', unit: 'pcs', quantity: 25, reorderLevel: 10 },
];

module.exports = { services, designs, stock };
