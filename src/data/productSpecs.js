// Product detail metadata matching Figma "10 · Product detail" (falls back cleanly for any product).
export const PRODUCT_DETAILS = {
  'interactive-flat-panel-86-4k': {
    features: [
      'Anti-glare 4K display with 20-point multi-touch',
      'Android 13 built in, plus an OPS slot for a PC module',
      'Wireless screen sharing and whiteboard software included',
    ],
    specs: [
      ['Display', '86" 4K UHD, 400 nits'],
      ['Touch', '20-point infrared'],
      ['Operating system', 'Android 13 / Windows via OPS'],
      ['Connectivity', 'HDMI, USB-C, Wi-Fi 6'],
    ],
    configs: ['Android only', 'With OPS slot', 'Android + OPS PC bundle'],
    docs: [
      { title: 'Product datasheet', size: '2.4 MB' },
      { title: 'Installation & user guide', size: '4.8 MB' },
    ],
  },
  'led-video-wall-p1-8-indoor': {
    features: [
      'Fine-pitch P1.8 indoor cabinets for seamless 4K canvases',
      'Front-serviceable magnetic modules for rapid maintenance',
      'High refresh rate with wide viewing angles and uniform colour',
    ],
    specs: [
      ['Pixel pitch', '1.86 mm indoor SMD'],
      ['Brightness', '600–800 nits adjustable'],
      ['Serviceability', 'Full front access'],
      ['Refresh rate', '3840 Hz'],
    ],
    configs: ['Standard cabinet', 'Cabinet + controller', 'Complete turnkey wall'],
    docs: [
      { title: 'Product datasheet', size: '2.2 MB' },
      { title: 'Installation & user guide', size: '4.1 MB' },
    ],
  },
  'dc-fast-charger-120kw': {
    features: [
      'Dual CCS2 guns with intelligent dynamic load sharing',
      'OCPP 1.6J ready for CMS billing and remote diagnostics',
      'Rugged IP55 weatherproof enclosure for outdoor fleets',
    ],
    specs: [
      ['Rated output', '120 kW DC (dual CCS2)'],
      ['Input supply', '415 V AC, 3-phase'],
      ['Protocol', 'OCPP 1.6J / Ethernet / 4G'],
      ['Protection', 'IP55, IK10 enclosure'],
    ],
    configs: ['Charger unit only', 'With pedestal & canopy', 'Turnkey installation bundle'],
    docs: [
      { title: 'Product datasheet', size: '2.4 MB' },
      { title: 'Installation & user guide', size: '5.2 MB' },
    ],
  },
  'lithium-battery-cabinet-15kwh': {
    features: [
      'Long-life LFP chemistry rated for 6,000+ deep cycles',
      'Integrated smart BMS with cell-level thermal protection',
      'Modular rack-mountable cabinet for scalable storage',
    ],
    specs: [
      ['Capacity', '15 kWh nominal (LFP)'],
      ['Cycle life', '≥ 6,000 cycles @ 80% DoD'],
      ['Mounting', 'Floor-standing / rack'],
      ['Communication', 'CAN / RS485'],
    ],
    configs: ['Single 15 kWh cabinet', 'Dual 30 kWh stack', 'Cabinet + hybrid inverter'],
    docs: [
      { title: 'Product datasheet', size: '1.9 MB' },
      { title: 'Installation & user guide', size: '3.4 MB' },
    ],
  },
  'modular-ups-10-200-kva': {
    features: [
      'Online double-conversion architecture with N+1 redundancy',
      'Hot-swappable power modules minimize maintenance downtime',
      'High efficiency up to 96% in normal double-conversion mode',
    ],
    specs: [
      ['Capacity range', '10–200 kVA modular'],
      ['Topology', 'Online double conversion'],
      ['Redundancy', 'N+1 hot-swappable'],
      ['Efficiency', 'Up to 96% online'],
    ],
    configs: ['Frame + 2 modules', 'Frame + 4 modules', 'Full redundancy kit'],
    docs: [
      { title: 'Product datasheet', size: '4.8 MB' },
      { title: 'Installation & user guide', size: '5.0 MB' },
    ],
  },
  'ac-wallbox-charger-7-4-kw': {
    features: [
      'Compact Type 2 wallbox designed for homes and apartments',
      'Mobile app control with RFID access and scheduling',
      'IP54 weather-resistant housing with RCD Type A protection',
    ],
    specs: [
      ['Rated output', '7.4 kW AC (32 A)'],
      ['Connector', 'Type 2 tethered / socket'],
      ['Connectivity', 'Wi-Fi / Bluetooth / RFID'],
      ['Protection', 'IP54 enclosure'],
    ],
    configs: ['Socket version', 'Tethered 5 m cable', 'With pedestal mount'],
    docs: [
      { title: 'Product datasheet', size: '1.8 MB' },
      { title: 'Installation & user guide', size: '2.9 MB' },
    ],
  },
  'online-tower-ups-6-20-kva': {
    features: [
      'Pure sine-wave output with 3-phase input compatibility',
      'Compact vertical tower footprint for branch offices & clinics',
      'Clear LCD monitoring panel with SNMP network card option',
    ],
    specs: [
      ['Capacity range', '6–20 kVA tower'],
      ['Input / Output', '3-phase in / pure sine wave'],
      ['Display', 'Backlit LCD status panel'],
      ['Battery bank', 'Internal / external scalable'],
    ],
    configs: ['Standard backup', 'Extended runtime bank', 'With SNMP monitoring'],
    docs: [
      { title: 'Product datasheet', size: '2.1 MB' },
      { title: 'Installation & user guide', size: '3.2 MB' },
    ],
  },
  'rack-battery-module-10-kwh': {
    features: [
      'Standard 19-inch rack form factor for easy cabinet integration',
      'Safe 48 V LFP cells with parallel stacking up to 16 modules',
      'Front-panel SOC indicators and RS485/CAN telemetry',
    ],
    specs: [
      ['Energy', '10 kWh (48 V LFP)'],
      ['Form factor', '19" rack mount'],
      ['Scalability', 'Stackable in parallel'],
      ['Protection', 'Integrated BMS'],
    ],
    configs: ['Single 10 kWh module', 'Dual 20 kWh rack pack', 'Full 40 kWh cabinet'],
    docs: [
      { title: 'Product datasheet', size: '1.7 MB' },
      { title: 'Installation & user guide', size: '2.6 MB' },
    ],
  },
  'solar-string-inverter-50-kw': {
    features: [
      'Four independent MPPT trackers maximize rooftop harvest',
      'IP66 outdoor-rated enclosure with smart cooling',
      'Industry-leading 98.6% maximum conversion efficiency',
    ],
    specs: [
      ['Rated power', '50 kW AC 3-phase'],
      ['MPPTs', '4 independent trackers'],
      ['Max efficiency', '98.6%'],
      ['Protection', 'IP66 outdoor rated'],
    ],
    configs: ['Inverter unit only', 'With Wi-Fi/4G logger', 'With DC/AC combiner box'],
    docs: [
      { title: 'Product datasheet', size: '2.3 MB' },
      { title: 'Installation & user guide', size: '3.8 MB' },
    ],
  },
}

export const WARRANTY_OPTIONS = ['2 years', '3 years', '5 years']

export const ADDON_SERVICES = [
  { id: 'install', title: 'Installation & commissioning', desc: 'On-site setup by a certified engineer', icon: 'award' },
  { id: 'amc', title: 'Annual maintenance contract', desc: 'Preventive visits and priority support', icon: 'shield' },
  { id: 'spares', title: 'Spare parts kit', desc: 'Essential spares for faster service', icon: 'layers' },
]

export function getProductDetail(slug) {
  return (
    PRODUCT_DETAILS[slug] || {
      features: [
        'Partner-grade build quality backed by Synergy support',
        'Ready for enterprise, commercial and institutional deployments',
        'Full technical documentation and warranty registration included',
      ],
      specs: [
        ['Support', 'Assigned Synergy AVP'],
        ['Warranty', 'Standard 2 years (extendable)'],
        ['Ordering', 'Partner Portal request'],
        ['Documentation', 'Datasheet available on request'],
      ],
      configs: ['Standard configuration', 'Extended bundle'],
      docs: [
        { title: 'Product datasheet', size: '2.4 MB' },
        { title: 'Installation & user guide', size: '4.8 MB' },
      ],
    }
  )
}
