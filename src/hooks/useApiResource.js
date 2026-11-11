import { useEffect, useState } from 'react'

export const RESOURCE_STATUS = {
  IDLE: 'idle',
  LOADING: 'loading',
  ERROR: 'error',
  SUCCESS: 'success',
}

export function useApiResource(loader) {
  const [data, setData] = useState(null)
  const [status, setStatus] = useState(RESOURCE_STATUS.IDLE)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let ignore = false

    const run = async () => {
      setStatus(RESOURCE_STATUS.LOADING)

      try {
        const result = await loader()
        if (ignore) return

        setData(result)
        setStatus(RESOURCE_STATUS.SUCCESS)
      } catch (error) {
        if (ignore) return

        setErrorMessage(error.message)
        setStatus(RESOURCE_STATUS.ERROR)
      }
    }

    run()

    return () => {
      ignore = true
    }
  }, [loader])

  return { data, status, errorMessage }
}
