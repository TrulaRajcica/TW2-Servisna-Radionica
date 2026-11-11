import { useCallback } from 'react'
import { useParams } from 'react-router-dom'
import * as workOrdersService from '../services/workOrders.js'
import { statusLabel } from '../logic/workOrderStatus.js'
import { RESOURCE_STATUS, useApiResource } from '../hooks/useApiResource.js'

const byNewestFirst = (orders) =>
  [...orders].sort((a, b) => b.receivedAt.localeCompare(a.receivedAt))

function DeviceWorkOrders() {
  const { id } = useParams()

  const loader = useCallback(() => workOrdersService.getForDevice(id), [id])
  const { data, status, errorMessage } = useApiResource(loader)

  const orders = data ? byNewestFirst(data) : []
  const isEmpty = status === RESOURCE_STATUS.SUCCESS && orders.length === 0

  return (
    <section>
      <h2>Radni nalozi</h2>

      {status === RESOURCE_STATUS.IDLE && <p>Nalozi još nisu zatraženi.</p>}
      {status === RESOURCE_STATUS.LOADING && <p>Učitavanje naloga…</p>}
      {status === RESOURCE_STATUS.ERROR && <p role="alert">{errorMessage}</p>}
      {isEmpty && <p>Ovaj uređaj nema radnih naloga.</p>}

      {status === RESOURCE_STATUS.SUCCESS && !isEmpty && (
        <table>
          <thead>
            <tr>
              <th>Broj naloga</th>
              <th>Zaprimljen</th>
              <th>Preuzet</th>
              <th>Status</th>
              <th>Opis kvara</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td data-label="Broj naloga">{order.orderNumber}</td>
                <td data-label="Zaprimljen">{order.receivedAt}</td>
                <td data-label="Preuzet">{order.pickupAt ?? '-'}</td>
                <td data-label="Status">{statusLabel(order.status)}</td>
                <td data-label="Opis kvara">{order.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

export default DeviceWorkOrders
