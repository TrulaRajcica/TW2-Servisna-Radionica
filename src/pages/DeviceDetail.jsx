import { useCallback, useState } from 'react'
import { Link, Outlet, useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import * as devicesService from '../services/devices.js'
import { deviceTypeLabel } from '../logic/deviceTypes.js'
import { selectIsLoggedIn } from '../store/authSlice.js'
import { RESOURCE_STATUS, useApiResource } from '../hooks/useApiResource.js'
import ConfirmDialog from '../components/ConfirmDialog.jsx'

function DeviceDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isLoggedIn = useSelector(selectIsLoggedIn)

  const loader = useCallback(() => devicesService.getOne(id), [id])
  const { data: device, status, errorMessage } = useApiResource(loader)

  const [isConfirming, setIsConfirming] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const handleDelete = async () => {
    if (isDeleting) return

    setIsDeleting(true)

    try {
      await devicesService.remove(id)
      navigate('/devices', { replace: true })
    } catch (error) {
      setDeleteError(error.message)
      setIsConfirming(false)
      setIsDeleting(false)
    }
  }

  return (
    <div>
      <Link to="/devices">← Natrag na popis</Link>

      {status === RESOURCE_STATUS.IDLE && <p>Uređaj još nije zatražen.</p>}
      {status === RESOURCE_STATUS.LOADING && <p>Učitavanje…</p>}
      {status === RESOURCE_STATUS.ERROR && <p role="alert">{errorMessage}</p>}
      {deleteError && <p role="alert">{deleteError}</p>}

      {status === RESOURCE_STATUS.SUCCESS && device && (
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
