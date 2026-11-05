import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { DEVICE_TYPES, deviceTypeLabel } from '../logic/deviceTypes.js'
import { useDebouncedValue } from '../hooks/useDebouncedValue.js'
import { selectIsLoggedIn } from '../store/authSlice.js'
import {
  DEVICES_STATUS,
  fetchDevices,
  selectDevicePages,
  selectDeviceTotal,
  selectDevices,
  selectDevicesError,
  selectDevicesStatus,
} from '../store/devicesSlice.js'

const PER_PAGE_OPTIONS = [10, 20, 50]

const COLUMNS = [
  {
    field: 'brand',
    label: 'Proizvođač',
    render: (device) => <Link to={`/devices/${device.id}`}>{device.brand}</Link>,
  },
  { field: 'model', label: 'Model', render: (device) => device.model },
  { field: 'type', label: 'Vrsta', render: (device) => deviceTypeLabel(device.type) },
  { field: 'serialNumber', label: 'Serijski broj', render: (device) => device.serialNumber },
  { field: 'clientId', label: 'Klijent', render: (device) => device.client?.name },
]

function DeviceList() {
  const dispatch = useDispatch()
  const isLoggedIn = useSelector(selectIsLoggedIn)
  const devices = useSelector(selectDevices)
  const status = useSelector(selectDevicesStatus)
  const errorMessage = useSelector(selectDevicesError)
  const totalPages = useSelector(selectDevicePages)
  const totalItems = useSelector(selectDeviceTotal)

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [sortField, setSortField] = useState('brand')
  const [sortDirection, setSortDirection] = useState('asc')
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)
  const debouncedSearch = useDebouncedValue(search)

  useEffect(() => {
    const params = {
      _page: page,
      _per_page: perPage,
      _embed: 'client',
      _sort: sortDirection === 'desc' ? `-${sortField}` : sortField,
    }
    if (debouncedSearch) {
      params.q = debouncedSearch
    }
    if (typeFilter) {
      params.type = typeFilter
    }

    dispatch(fetchDevices(params))
  }, [dispatch, debouncedSearch, typeFilter, sortField, sortDirection, page, perPage])

  const toggleSort = (field) => {
    setPage(1)
    if (field === sortField) {
      setSortDirection((current) => (current === 'asc' ? 'desc' : 'asc'))
      return
    }
    setSortField(field)
    setSortDirection('asc')
  }

  const changeSearch = (value) => {
    setPage(1)
    setSearch(value)
  }

  const changeType = (value) => {
    setPage(1)
    setTypeFilter(value)
  }

  const changePerPage = (value) => {
    setPage(1)
    setPerPage(value)
  }

  return (
    <div>
      <h1>Uređaji</h1>

      {isLoggedIn && (
        <p className="actions">
          <Link className="btn-link" to="/devices/new">
            Novi uređaj
          </Link>
        </p>
      )}

      <div className="toolbar">
        <div className="field">
          <label htmlFor="search">Pretraga</label>
          <input
            id="search"
            type="search"
            value={search}
            onChange={(event) => changeSearch(event.target.value)}
            placeholder="Proizvođač, model, serijski broj…"
          />
        </div>

        <div className="field">
          <label htmlFor="type">Vrsta</label>
          <select id="type" value={typeFilter} onChange={(event) => changeType(event.target.value)}>
            <option value="">Sve vrste</option>
            {DEVICE_TYPES.map((type) => (
              <option key={type} value={type}>
                {deviceTypeLabel(type)}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="perPage">Zapisa po stranici</label>
          <select
            id="perPage"
            value={perPage}
            onChange={(event) => changePerPage(Number(event.target.value))}
          >
            {PER_PAGE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {status === DEVICES_STATUS.IDLE && <p>Popis još nije zatražen.</p>}
      {status === DEVICES_STATUS.LOADING && <p>Učitavanje…</p>}
      {status === DEVICES_STATUS.EMPTY && <p>Nema uređaja koji odgovaraju pretrazi.</p>}
      {status === DEVICES_STATUS.FAILED && <p role="alert">{errorMessage}</p>}

      {status === DEVICES_STATUS.SUCCEEDED && (
        <>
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
                    <td key={column.field} data-label={column.label}>
                      {column.render(device)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          <nav aria-label="Stranicenje">
            <button type="button" onClick={() => setPage(page - 1)} disabled={page <= 1}>
              Prethodna
            </button>

            <span>
              Stranica {page} od {totalPages} - ukupno {totalItems} uređaja
            </span>

            <button type="button" onClick={() => setPage(page + 1)} disabled={page >= totalPages}>
              Sljedeća
            </button>
          </nav>
        </>
      )}
    </div>
  )
}

export default DeviceList