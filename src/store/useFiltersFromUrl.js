import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useKulanStore } from './useKulanStore.js'

const PARAM_TO_FILTER = {
  q: 'query',
  city: 'city',
  category: 'category',
  mode: 'mode',
}

/**
 * Copies the filter query-string into the store, one direction only:
 *
 *     URL  ──►  store  ──►  components
 *
 * Links and filter chips write to the URL; this hook is the only thing that
 * writes those filters into the store. Going both ways would mean two writers
 * for one value and the loops that come with it — and this way a filtered page
 * is still shareable, bookmarkable and survives a refresh.
 *
 * It merges rather than replaces: a parameter that isn't in the URL leaves that
 * filter alone. That's what lets you type a search on the home page and still
 * have it when you land on /events. Clearing is therefore explicit — the Clear
 * filters button calls `resetFilters()` — instead of being a side effect of
 * every navigation.
 *
 * `defaults` are filters a route implies but the URL doesn't carry, e.g. the
 * city page pinning `city` from its path segment. Those are always applied.
 */
export function useFiltersFromUrl(defaults = {}) {
  const [searchParams] = useSearchParams()
  const setFilters = useKulanStore((state) => state.setFilters)

  // Depend on the serialized string: `searchParams` is a fresh object on every
  // render, so using it directly would re-run this effect forever.
  const key = searchParams.toString()
  const defaultsKey = JSON.stringify(defaults)

  useEffect(() => {
    const params = new URLSearchParams(key)
    const patch = { ...JSON.parse(defaultsKey) }

    for (const [param, filter] of Object.entries(PARAM_TO_FILTER)) {
      if (params.has(param)) patch[filter] = params.get(param)
    }

    setFilters(patch)
  }, [key, defaultsKey, setFilters])
}
