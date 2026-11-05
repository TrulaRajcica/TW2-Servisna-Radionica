import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import * as devicesService from '../services/devices.js'
import * as clientsService from '../services/clients.js'
import { DEVICE_TYPES, deviceTypeLabel } from '../logic/deviceTypes.js'
import { hasErrors, validateDevice } from '../logic/deviceValidation.js'

const EMPTY_FORM = {
  clientId: '',
  type: '',
  brand: '',
  model: '',
  serialNumber: '',
}

function DeviceForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [values, setValues] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [clients, setClients] = useState([])
  const [generalError, setGeneralError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    let ignore = false

    const load = async () => {
      try {
        const clientList = await clientsService.getAll()
        if (ignore) return
        setClients(clientList)

        if (isEdit) {
          const device = await devicesService.getOne(id)
          if (ignore) return

          setValues({
            clientId: String(device.clientId),
            type: device.type,
            brand: device.brand,
            model: device.model,
            serialNumber: device.serialNumber,
          })
        }
      } catch (error) {
        if (!ignore) setGeneralError(error.message)
      } finally {
        if (!ignore) setIsLoading(false)
      }
    }

    load()

    return () => {
      ignore = true
    }
  }, [id, isEdit])

  const changeField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors({})
    setGeneralError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (isSubmitting) return

    const clientErrors = validateDevice(values)
    if (hasErrors(clientErrors)) {
      setErrors(clientErrors)
      return
    }

    setIsSubmitting(true)

    const payload = {
      clientId: Number(values.clientId),
      type: values.type,
      brand: values.brand.trim(),
      model: values.model.trim(),
      serialNumber: values.serialNumber.trim(),
    }

    try {
      const saved = isEdit
        ? await devicesService.update(id, payload)
        : await devicesService.create(payload)

      navigate(`/devices/${saved.id}`, { replace: true })
    } catch (error) {
      const fieldErrors = error.fields ?? {}
      setErrors(fieldErrors)

      if (!hasErrors(fieldErrors)) {
        setGeneralError(error.message)
      }

      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return <p>Učitavanje…</p>
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h1>{isEdit ? 'Uređivanje uređaja' : 'Novi uređaj'}</h1>

      {generalError && <p role="alert">{generalError}</p>}

      <div className="field">
        <label htmlFor="clientId">Klijent</label>
        <select
          id="clientId"
          value={values.clientId}
          onChange={(event) => changeField('clientId', event.target.value)}
          aria-invalid={Boolean(errors.clientId)}
        >
          <option value="">Odaberite klijenta</option>
          {clients.map((client) => (
            <option key={client.id} value={client.id}>
              {client.name}
            </option>
          ))}
        </select>
        {errors.clientId && <span role="alert">{errors.clientId}</span>}
      </div>

      <div className="field">
        <label htmlFor="type">Vrsta</label>
        <select
          id="type"
          value={values.type}
          onChange={(event) => changeField('type', event.target.value)}
          aria-invalid={Boolean(errors.type)}
        >
          <option value="">Odaberite vrstu</option>
          {DEVICE_TYPES.map((type) => (
            <option key={type} value={type}>
              {deviceTypeLabel(type)}
            </option>
          ))}
        </select>
        {errors.type && <span role="alert">{errors.type}</span>}
      </div>

      <div className="field">
        <label htmlFor="brand">Proizvođač</label>
        <input
          id="brand"
          type="text"
          value={values.brand}
          onChange={(event) => changeField('brand', event.target.value)}
          aria-invalid={Boolean(errors.brand)}
        />
        {errors.brand && <span role="alert">{errors.brand}</span>}
      </div>

      <div className="field">
        <label htmlFor="model">Model</label>
        <input
          id="model"
          type="text"
          value={values.model}
          onChange={(event) => changeField('model', event.target.value)}
          aria-invalid={Boolean(errors.model)}
        />
        {errors.model && <span role="alert">{errors.model}</span>}
      </div>

      <div className="field">
        <label htmlFor="serialNumber">Serijski broj</label>
        <input
          id="serialNumber"
          type="text"
          value={values.serialNumber}
          onChange={(event) => changeField('serialNumber', event.target.value)}
          aria-invalid={Boolean(errors.serialNumber)}
        />
        {errors.serialNumber && <span role="alert">{errors.serialNumber}</span>}
      </div>

      <button type="submit" className="btn-primary" disabled={isSubmitting}>
        {isSubmitting ? 'Spremanje…' : 'Spremi'}
      </button>

      <button type="button" onClick={() => navigate(-1)} disabled={isSubmitting}>
        Odustani
      </button>
    </form>
  )
}

export default DeviceForm