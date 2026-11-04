import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import * as workOrdersService from '../services/workOrders.js'
import { statusLabel } from '../logic/workOrderStatus.js'

const STATUS = {
  IDLE: 'idle',
  LOADING: 'loading',
  EMPTY: 'empty',
  ERROR: 'error',
  SUCCESS: 'success',
}

function DeviceWorkOrders() {
  const { id } = useParams()
  const [orders, setOrders] = useState([])
  const [status, setStatus] = useState(STATUS.IDLE)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let ignore = false

    const load = async () => {
      setStatus(STATUS.LOADING)

      try {
        const data = await workOrdersService.getForDevice(id)
        if (ignore) return

        setOrders(data)
        setStatus(data.length === 0 ? STATUS.EMPTY : STATUS.SUCCESS)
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
    <section>
      <h2>Radni nalozi</h2>

      {status === STATUS.IDLE && <p>Nalozi još nisu zatraženi.</p>}
      {status === STATUS.LOADING && <p>Učitavanje naloga…</p>}
      {status === STATUS.EMPTY && <p>Ovaj uređaj nema radnih naloga.</p>}
      {status === STATUS.ERROR && <p role="alert">{errorMessage}</p>}

      {status === STATUS.SUCCESS && (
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
                <td>{order.orderNumber}</td>
                <td>{order.receivedAt}</td>
                <td>{order.pickupAt ?? '—'}</td>
                <td>{statusLabel(order.status)}</td>
                <td>{order.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

export default DeviceWorkOrders