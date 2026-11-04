import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import * as devicesService from '../services/devices.js'
import { selectIsLoggedIn } from '../store/authSlice.js'
import { DEVICE_TYPES, deviceTypeLabel } from '../logic/deviceTypes.js'
import { useDebouncedValue } from '../hooks/useDebouncedValue.js'

const STATUS = {
  IDLE: 'idle',
  LOADING: 'loading',
  EMPTY: 'empty',
  ERROR: 'error',
  SUCCESS: 'success',
}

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
  const isLoggedIn = useSelector(selectIsLoggedIn)
  const [devices, setDevices] = useState([])
  const [status, setStatus] = useState(STATUS.IDLE)
  const [errorMessage, setErrorMessage] = useState('')
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [sortField, setSortField] = useState('brand')
  const [sortDirection, setSortDirection] = useState('asc')
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const debouncedSearch = useDebouncedValue(search)

  useEffect(() => {
    let ignore = false

    const load = async () => {
      setStatus(STATUS.LOADING)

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

      try {
        const response = await devicesService.getAll(params)
        if (ignore) return

        setDevices(response.data)
        setTotalPages(response.pages)
        setTotalItems(response.items)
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
  }, [debouncedSearch, typeFilter, sortField, sortDirection, page, perPage])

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

      {isLoggedIn && <Link to="/devices/new">Novi uređaj</Link>}

      <label htmlFor="search">Pretraga</label>
      <input
        id="search"
        type="search"
        value={search}
        onChange={(event) => changeSearch(event.target.value)}
        placeholder="Proizvođač, model, serijski broj…"
      />

      <label htmlFor="type">Vrsta</label>
      <select id="type" value={typeFilter} onChange={(event) => changeType(event.target.value)}>
        <option value="">Sve vrste</option>
        {DEVICE_TYPES.map((type) => (
          <option key={type} value={type}>
            {deviceTypeLabel(type)}
          </option>
        ))}
      </select>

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

      {status === STATUS.IDLE && <p>Popis još nije zatražen.</p>}
      {status === STATUS.LOADING && <p>Učitavanje…</p>}
      {status === STATUS.EMPTY && <p>Nema uređaja koji odgovaraju pretrazi.</p>}
      {status === STATUS.ERROR && <p role="alert">{errorMessage}</p>}

      {status === STATUS.SUCCESS && (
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
                    <td key={column.field}>{column.render(device)}</td>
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
              Stranica {page} od {totalPages} — ukupno {totalItems} uređaja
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