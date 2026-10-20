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

const COLUMNS = [
  { field: 'brand', label: 'Proizvođač', render: (device) => device.brand },
  { field: 'model', label: 'Model', render: (device) => device.model },
  { field: 'type', label: 'Vrsta', render: (device) => deviceTypeLabel(device.type) },
  { field: 'serialNumber', label: 'Serijski broj', render: (device) => device.serialNumber },
  { field: 'clientId', label: 'Klijent', render: (device) => device.client?.name },
]

function DeviceList() {
  const [devices, setDevices] = useState([])
  const [status, setStatus] = useState(STATUS.IDLE)
  const [errorMessage, setErrorMessage] = useState('')
  const [search, setSearch] = useState('')
  const [sortField, setSortField] = useState('brand')
  const [sortDirection, setSortDirection] = useState('asc')
  const debouncedSearch = useDebouncedValue(search)

  useEffect(() => {
    let ignore = false

    const load = async () => {
      setStatus(STATUS.LOADING)

      const params = {
        _page: 1,
        _per_page: 10,
        _embed: 'client',
        _sort: sortDirection === 'desc' ? `-${sortField}` : sortField,
      }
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
  }, [debouncedSearch, sortField, sortDirection])

  const toggleSort = (field) => {
    if (field === sortField) {
      setSortDirection((current) => (current === 'asc' ? 'desc' : 'asc'))
      return
    }
    setSortField(field)
    setSortDirection('asc')
  }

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
              {COLUMNS.map((column) => (
                <th
                  key={column.field}
                  aria-sort={
                    sortField === column.field
                      ? sortDirection === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : 'none'
                  }
                >
                  <button type="button" onClick={() => toggleSort(column.field)}>
                    {column.label}
                    {sortField === column.field && (sortDirection === 'asc' ? ' ▲' : ' ▼')}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {devices.map((device) => (
              <tr key={device.id}>
                {COLUMNS.map((column) => (
                  <td key={column.field}>{column.render(device)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default DeviceList