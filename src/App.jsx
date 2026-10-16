import { useEffect } from 'react'
import * as devicesService from './services/devices.js'

function App() {
  useEffect(() => {
    devicesService
      .getAll({ _page: 1, _per_page: 5, _embed: 'client' })
      .then((response) => console.log('ODGOVOR:', response))
      .catch((error) => console.error('GREŠKA:', error.kind, error.message))
  }, [])

  return <h1>Servisna radionica</h1>
}

export default App