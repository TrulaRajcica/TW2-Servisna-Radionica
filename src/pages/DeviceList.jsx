import { useEffect, useState } from 'react'
import * as devicesService from '../services/devices.js'
import { deviceTypeLabel } from '../logic/deviceTypes.js'
import { useDebouncedValue } from '../hooks/useDebouncedValue.js'

const STATUS = {
  IDLE: 'idle',
  LOADING: 'loading',
  EMPTY: 'empty',
  ERROR: 'error',
  SUCCESS: 'success',
}

function DeviceList() {
  const [devices, setDevices] = useState([])
  const [status, setStatus] = useState(STATUS.IDLE)
  const [errorMessage, setErrorMessage] = useState('')
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search)

  useEffect(() => {
    let ignore = false

    const load = async () => {
      setStatus(STATUS.LOADING)

      const params = { _page: 1, _per_page: 10, _embed: 'client' }
      if (debouncedSearch) {
        params.q = debouncedSearch
      }

      try {
        const response = await devicesService.getAll(params)
        if (ignore) return

        setDevices(response.data)
        setStatus(response.data.length === 0 ? STATUS.EMPTY : STATUS.SUCCESS)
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
  }, [debouncedSearch])

  return (
    <div>
      <h1>Uređaji</h1>

      <label htmlFor="search">Pretraga</label>
      <input
        id="search"
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Proizvođač, model, serijski broj…"
      />

      {status === STATUS.IDLE && <p>Popis još nije zatražen.</p>}

      {status === STATUS.LOADING && <p>Učitavanje…</p>}

      {status === STATUS.EMPTY && <p>Nema uređaja koji odgovaraju pretrazi.</p>}

      {status === STATUS.ERROR && <p role="alert">{errorMessage}</p>}

      {status === STATUS.SUCCESS && (
        <table>
          <thead>
            <tr>
              <th>Proizvođač</th>
              <th>Model</th>
              <th>Vrsta</th>
              <th>Serijski broj</th>
              <th>Klijent</th>
            </tr>
          </thead>
          <tbody>
            {devices.map((device) => (
              <tr key={device.id}>
                <td>{device.brand}</td>
                <td>{device.model}</td>
                <td>{deviceTypeLabel(device.type)}</td>
                <td>{device.serialNumber}</td>
                <td>{device.client?.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default DeviceList