import { useCallback, useState } from 'react'
import * as clientsService from '../services/clients.js'
import { useDebouncedValue } from '../hooks/useDebouncedValue.js'
import { RESOURCE_STATUS, useApiResource } from '../hooks/useApiResource.js'
import TextField from '../components/TextField.jsx'
import Pagination from '../components/Pagination.jsx'

const PER_PAGE = 10

function ClientList() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search)

  const loader = useCallback(() => {
    const params = { _page: page, _per_page: PER_PAGE, _sort: 'name' }
    if (debouncedSearch) {
      params.q = debouncedSearch
    }
    return clientsService.getAll(params)
  }, [page, debouncedSearch])

  const { data, status, errorMessage } = useApiResource(loader)

  const changeSearch = (value) => {
    setPage(1)
    setSearch(value)
  }

  const clients = data?.data ?? []
  const isEmpty = status === RESOURCE_STATUS.SUCCESS && clients.length === 0

  return (
    <div>
      <h1>Klijenti</h1>

      <div className="toolbar">
        <TextField
          id="clientSearch"
          type="search"
          label="Pretraga"
          value={search}
          onChange={changeSearch}
          placeholder="Ime, e-pošta, telefon…"
        />
      </div>

      {status === RESOURCE_STATUS.IDLE && <p>Popis još nije zatražen.</p>}
      {status === RESOURCE_STATUS.LOADING && <p>Učitavanje…</p>}
      {status === RESOURCE_STATUS.ERROR && <p role="alert">{errorMessage}</p>}
      {isEmpty && <p>Nema klijenata koji odgovaraju pretrazi.</p>}

      {status === RESOURCE_STATUS.SUCCESS && !isEmpty && (
        <>
          <table>
            <thead>
              <tr>
                <th>Naziv</th>
                <th>E-pošta</th>
                <th>Telefon</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr key={client.id}>
                  <td data-label="Naziv">{client.name}</td>
                  <td data-label="E-pošta">{client.email}</td>
                  <td data-label="Telefon">{client.phone}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <Pagination
            page={page}
            totalPages={data.pages}
            totalItems={data.items}
            itemLabel="klijenata"
            onChange={setPage}
          />
        </>
      )}
    </div>
  )
}

export default ClientList
