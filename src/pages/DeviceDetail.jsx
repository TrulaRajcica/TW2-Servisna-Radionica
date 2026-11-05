import { useEffect, useState } from 'react'
import { Link, Outlet, useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import * as devicesService from '../services/devices.js'
import { deviceTypeLabel } from '../logic/deviceTypes.js'
import { selectIsLoggedIn } from '../store/authSlice.js'
import ConfirmDialog from '../components/ConfirmDialog.jsx'

const STATUS = {
  IDLE: 'idle',
  LOADING: 'loading',
  ERROR: 'error',
  SUCCESS: 'success',
}

function DeviceDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isLoggedIn = useSelector(selectIsLoggedIn)
  const [device, setDevice] = useState(null)
  const [status, setStatus] = useState(STATUS.IDLE)
  const [errorMessage, setErrorMessage] = useState('')
  const [isConfirming, setIsConfirming] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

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

  const handleDelete = async () => {
    if (isDeleting) return

    setIsDeleting(true)

    try {
      await devicesService.remove(id)
      navigate('/devices', { replace: true })
    } catch (error) {
      setErrorMessage(error.message)
      setIsConfirming(false)
      setIsDeleting(false)
    }
  }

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

          {isLoggedIn && !isConfirming && (
            <div className="actions">
              <Link className="btn-link" to={`/devices/${device.id}/edit`}>
                Uredi
              </Link>
              <button type="button" className="btn-danger" onClick={() => setIsConfirming(true)}>
                Obriši
              </button>
            </div>
          )}

          {isLoggedIn && isConfirming && (
            <ConfirmDialog
              message={`Obrisati uređaj ${device.brand} ${device.model}? Brišu se i njegovi radni nalozi.`}
              confirmLabel="Obriši"
              onConfirm={handleDelete}
              onCancel={() => setIsConfirming(false)}
              busy={isDeleting}
            />
          )}

          <Link to={`/devices/${device.id}/work-orders`}>Prikaži radne naloge</Link>

          <Outlet />
        </>
      )}
    </div>
  )
}

export default DeviceDetail