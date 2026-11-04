import { useEffect, useState } from 'react'
import { Link, Outlet, useParams } from 'react-router-dom'
import * as devicesService from '../services/devices.js'
import { deviceTypeLabel } from '../logic/deviceTypes.js'

const STATUS = {
  IDLE: 'idle',
  LOADING: 'loading',
  ERROR: 'error',
  SUCCESS: 'success',
}

function DeviceDetail() {
  const { id } = useParams()
  const [device, setDevice] = useState(null)
  const [status, setStatus] = useState(STATUS.IDLE)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let ignore = false

    const load = async () => {
      setStatus(STATUS.LOADING)

      try {
        const data = await devicesService.getOne(id)
        if (ignore) return

        setDevice(data)
        setStatus(STATUS.SUCCESS)
      } catch (error) {
        if (ignore) return

        setErrorMessage(error.message)
        setStatus(STATUS.ERROR)
      }
    }

    load()

    return () => {
      ignore = true
    }
  }, [id])

  return (
    <div>
      <Link to="/devices">← Natrag na popis</Link>

      {status === STATUS.IDLE && <p>Uređaj još nije zatražen.</p>}
      {status === STATUS.LOADING && <p>Učitavanje…</p>}
      {status === STATUS.ERROR && <p role="alert">{errorMessage}</p>}

      {status === STATUS.SUCCESS && device && (
        <>
          <h1>
            {device.brand} {device.model}
          </h1>

          <dl>
            <dt>Vrsta</dt>
            <dd>{deviceTypeLabel(device.type)}</dd>

            <dt>Serijski broj</dt>
            <dd>{device.serialNumber}</dd>

            <dt>Klijent</dt>
            <dd>{device.client?.name}</dd>

            <dt>Kontakt klijenta</dt>
            <dd>
              {device.client?.email} · {device.client?.phone}
            </dd>
          </dl>

          <Link to={`/devices/${device.id}/work-orders`}>Prikaži radne naloge</Link>

          <Outlet />
        </>
      )}
    </div>
  )
}

export default DeviceDetail