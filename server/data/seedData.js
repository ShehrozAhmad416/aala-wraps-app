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

const designs = [
  ['Midnight Black', 'Laptop Skins', ['#111827'], 'solid', ['dark', 'classic']],
  ['Carbon Grey', 'Laptop Skins', ['#374151', '#1F2937'], 'stripes', ['carbon', 'dark']],
  ['Ocean Gradient', 'Laptop Skins', ['#0EA5E9', '#1E3A8A'], 'split', ['blue', 'gradient']],
  ['Sunset', 'Laptop Skins', ['#F97316', '#DB2777'], 'split', ['orange', 'pink']],
  ['Forest Camo', 'Laptop Skins', ['#365314', '#65A30D', '#1A2E05'], 'dots', ['green', 'camo']],
  ['Rose Gold', 'Laptop Skins', ['#E8B4A0', '#B76E79'], 'split', ['pink', 'metal']],
  ['Pakistan Green', 'Laptop Skins', ['#01411C', '#FFFFFF'], 'stripes', ['green', 'flag']],
  ['Marble White', 'Laptop Skins', ['#F8FAFC', '#CBD5E1'], 'dots', ['white', 'marble']],
  ['Neon Racer', 'Phone & Tablet Skins', ['#22D3EE', '#A21CAF'], 'stripes', ['neon']],
  ['Matte Navy', 'Phone & Tablet Skins', ['#1E3A5F'], 'solid', ['blue', 'matte']],
  ['Golden Sand', 'Phone & Tablet Skins', ['#D4A373', '#FAEDCD'], 'split', ['gold']],
  ['Polka Pop', 'Stickers', ['#FACC15', '#111827'], 'dots', ['fun']],
  ['Classic Red', 'Stickers', ['#DC2626'], 'solid', ['red']],
  ['Racing Stripes', 'Vehicle Decals', ['#FFFFFF', '#DC2626'], 'stripes', ['car', 'stripes']],
  ['Matte Black Decal', 'Vehicle Decals', ['#0F172A'], 'solid', ['black']],
  ['Brand Blue', 'Corporate Branding', ['#2563EB', '#FFFFFF'], 'split', ['corporate']],
].map(([name, category, colors, pattern, tags]) => ({ name, category, colors, pattern, tags }));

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
