export const DEVICE_TYPES = ['laptop', 'phone', 'tablet', 'desktop', 'console']

const DEVICE_TYPE_LABELS = {
  laptop: 'Prijenosno računalo',
  phone: 'Mobitel',
  tablet: 'Tablet',
  desktop: 'Stolno računalo',
  console: 'Konzola',
}

export const deviceTypeLabel = (type) => DEVICE_TYPE_LABELS[type] ?? type