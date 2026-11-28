// Hook: load data from a backend path, with error and reload.
import { useCallback, useEffect, useState } from 'react'
import { api } from './api'

export function useLoad(path) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  const reload = useCallback(() => {
    api.get(path).then(setData).catch((e) => setError(e.message))
  }, [path])

  useEffect(() => { reload() }, [reload])

  return { data, error, reload }
}
