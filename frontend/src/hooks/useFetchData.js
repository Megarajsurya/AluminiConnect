import { useCallback, useEffect, useRef, useState } from 'react'
import { getErrorMessage } from '../services/api.js'

export function useFetchData(fetcher, { errorMessage, resetKey } = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)
  const fetcherRef = useRef(fetcher)

  useEffect(() => {
    fetcherRef.current = fetcher
  }, [fetcher])

  useEffect(() => {
    let cancelled = false

    fetcherRef
      .current()
      .then((result) => {
        if (!cancelled) {
          setData(result)
          setError('')
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(getErrorMessage(err, errorMessage))
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [reloadToken, resetKey, errorMessage])

  const refetch = useCallback(() => {
    setLoading(true)
    setError('')
    setReloadToken((count) => count + 1)
  }, [])

  return { data, setData, loading, error, refetch }
}
