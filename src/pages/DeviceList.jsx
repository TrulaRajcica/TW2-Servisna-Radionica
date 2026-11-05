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
import TextField from '../components/TextField.jsx'
import SelectField from '../components/SelectField.jsx'
import DeviceTable from '../components/DeviceTable.jsx'
import Pagination from '../components/Pagination.jsx'

const PER_PAGE_OPTIONS = [10, 20, 50].map((value) => ({ value, label: String(value) }))

const TYPE_OPTIONS = DEVICE_TYPES.map((type) => ({ value: type, label: deviceTypeLabel(type) }))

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
    setPerPage(Number(value))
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
        <TextField
          id="search"
          type="search"
          label="Pretraga"
          value={search}
          onChange={changeSearch}
          placeholder="Proizvođač, model, serijski broj…"
        />

        <SelectField
          id="type"
          label="Vrsta"
          value={typeFilter}
          onChange={changeType}
          options={TYPE_OPTIONS}
          placeholder="Sve vrste"
        />

        <SelectField
          id="perPage"
          label="Zapisa po stranici"
          value={perPage}
          onChange={changePerPage}
          options={PER_PAGE_OPTIONS}
        />
      </div>

      {status === DEVICES_STATUS.IDLE && <p>Popis još nije zatražen.</p>}
      {status === DEVICES_STATUS.LOADING && <p>Učitavanje…</p>}
      {status === DEVICES_STATUS.EMPTY && <p>Nema uređaja koji odgovaraju pretrazi.</p>}
      {status === DEVICES_STATUS.FAILED && <p role="alert">{errorMessage}</p>}

      {status === DEVICES_STATUS.SUCCEEDED && (
        <>
          <DeviceTable
            devices={devices}
            columns={COLUMNS}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={toggleSort}
          />

          <Pagination
            page={page}
            totalPages={totalPages}
            totalItems={totalItems}
            itemLabel="uređaja"
            onChange={setPage}
          />
        </>
      )}
    </div>
  )
}

export default DeviceList