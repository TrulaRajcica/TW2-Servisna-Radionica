const SERIAL_PATTERN = /^[A-Z0-9]{8,14}$/

const RULES = {
  clientId: (value) => (value ? null : 'Odaberite klijenta.'),
  type: (value) => (value ? null : 'Odaberite vrstu uređaja.'),
  brand: (value) =>
    value.trim().length >= 2 && value.trim().length <= 40
      ? null
      : 'Proizvođač mora imati između 2 i 40 znakova.',
  model: (value) =>
    value.trim().length >= 1 && value.trim().length <= 60
      ? null
      : 'Model mora imati između 1 i 60 znakova.',
  serialNumber: (value) =>
    SERIAL_PATTERN.test(value.trim())
      ? null
      : 'Serijski broj mora imati 8 do 14 velikih slova i znamenaka.',
}

export const validateDevice = (values) =>
  Object.entries(RULES).reduce((errors, [field, rule]) => {
    const message = rule(String(values[field] ?? ''))
    return message ? { ...errors, [field]: message } : errors
  }, {})

export const hasErrors = (errors) => Object.keys(errors).length > 0