// Primary navigation of the signed-in portal (from the Figma "Partner Dashboard" frames).
export const PRODUCTS_MENU = [
  {
    title: 'Synergy Global',
    icon: 'monitor',
    links: ['Interactive Flat Panels', 'LED Video Walls', 'Kiosk Displays', 'OPS PCs', 'All-in-One PCs'],
  },
  {
    title: 'Synergy Power',
    icon: 'flash',
    links: ['EV Charging', 'UPS & Backup Power', 'Battery & Energy Storage', 'Solar & Renewables'],
  },
  {
    title: 'Featured links',
    icon: 'star',
    links: ['New arrivals', 'Product specifications (PDF)', 'Partner price list', 'Compare products', 'Help me choose a display'],
  },
  {
    title: 'Support & services',
    icon: 'headphones',
    links: ['Warranty registration', 'Raise a service request', 'Installation guides', 'Book a product demo'],
  },
]

export const NAV = [
  { label: 'Products', menu: 'products' },
  { label: 'Pricing & Offers', menu: 'pricing' },
  { label: 'Orders', to: '/app/orders' },
  { label: 'Sales & Marketing', menu: 'marketing' },
  { label: 'Resources', menu: 'resources' },
  { label: 'Training', to: '/app/training' },
]
