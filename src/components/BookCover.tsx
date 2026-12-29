import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import AutoStoriesIcon from '@mui/icons-material/AutoStories'
import type { SxProps, Theme } from '@mui/material/styles'
import { apiFetch } from '@/utils/api'

export type BookCoverSize = 'S' | 'M' | 'L'

interface BookCoverProps {
  isbn?: string
  title: string
  year?: number
  size?: BookCoverSize
  sx?: SxProps<Theme>
}

// Caché en memoria (incluye negativos cuando Open Library devuelve 404)
const coverCache = new Map<string, string | null>()
const inFlightRequests = new Map<string, Promise<string | null>>()

function normalizeIsbn(isbn?: string): string {
  return (isbn || '').replace(/[^0-9Xx]/g, '').toUpperCase()
}

function fetchCoverUrl(cleanIsbn: string, size: BookCoverSize): Promise<string | null> {
  const key = `${cleanIsbn}-${size}`

  if (coverCache.has(key)) {
    return Promise.resolve(coverCache.get(key) ?? null)
  }

  const existing = inFlightRequests.get(key)
  if (existing) return existing

  const promise = apiFetch(
    `/Book/GetBookCover?isbn=${encodeURIComponent(cleanIsbn)}&size=${size}`
  )
    .then(async (res) => {
      if (!res.ok) {
        coverCache.set(key, null)
        return null
      }
      const blob = await res.blob()
      const objectUrl = URL.createObjectURL(blob)
      coverCache.set(key, objectUrl)
      return objectUrl
    })
    .catch(() => {
      coverCache.set(key, null)
      return null
    })
    .finally(() => {
      inFlightRequests.delete(key)
    })

  inFlightRequests.set(key, promise)
  return promise
}

const SIZE_DIMENSIONS: Record<BookCoverSize, { width: number | string; height?: number }> = {
  S: { width: 45, height: 68 },
  M: { width: 90, height: 135 },
  L: { width: '100%' },
}

export default function BookCover({ isbn, title, year, size = 'S', sx }: BookCoverProps) {
  const cleanIsbn = normalizeIsbn(isbn)
  const cacheKey = cleanIsbn ? `${cleanIsbn}-${size}` : ''
  const [url, setUrl] = useState<string | null>(() =>
    cacheKey && coverCache.has(cacheKey) ? (coverCache.get(cacheKey) ?? null) : null
  )
  const [loading, setLoading] = useState<boolean>(() =>
    Boolean(cacheKey) && !coverCache.has(cacheKey)
  )

  useEffect(() => {
    if (!cleanIsbn) {
      setUrl(null)
      setLoading(false)
      return
    }

    if (coverCache.has(cacheKey)) {
      setUrl(coverCache.get(cacheKey) ?? null)
      setLoading(false)
      return
    }

    let active = true
    setLoading(true)

    fetchCoverUrl(cleanIsbn, size).then((result) => {
      if (!active) return
      setUrl(result)
      setLoading(false)
    })

    return () => {
      active = false
    }
  }, [cleanIsbn, cacheKey, size])

  const dims = SIZE_DIMENSIONS[size]
  const baseSx: SxProps<Theme> = {
    width: dims.width,
    ...(dims.height ? { height: dims.height } : { aspectRatio: '2/3' }),
    borderRadius: size === 'L' ? 2 : 1,
    overflow: 'hidden',
    flexShrink: 0,
    boxShadow: size === 'L' ? 3 : '0 1px 4px rgba(0,0,0,0.2)',
  }

  if (loading) {
    return (
      <Skeleton
        variant="rounded"
        animation="wave"
        sx={[baseSx, ...(Array.isArray(sx) ? sx : sx ? [sx] : [])]}
      />
    )
  }

  if (url) {
    return (
      <Box
        component="img"
        src={url}
        alt={`Portada de ${title}`}
        loading="lazy"
        sx={[
          baseSx,
          { objectFit: 'cover', display: 'block', backgroundColor: 'rgba(29, 78, 216, 0.08)' },
          ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
        ]}
      />
    )
  }

  // Fallback visual cuando no hay ISBN o Open Library devuelve 404
  return (
    <Box
      sx={[
        baseSx,
        {
          background: 'linear-gradient(145deg, #1E3A8A 0%, #1D4ED8 55%, #0EA5E9 100%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          p: size === 'L' ? 2.5 : 0.75,
          textAlign: 'center',
          color: '#FFFFFF',
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      <AutoStoriesIcon
        sx={{
          fontSize: size === 'L' ? 56 : size === 'M' ? 30 : 20,
          opacity: 0.9,
          mb: size === 'L' ? 2 : 0,
        }}
      />
      {size === 'L' && (
        <>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.25 }}>
            {title}
          </Typography>
          {year ? (
            <Typography variant="caption" sx={{ opacity: 0.85, mt: 1 }}>
              {year}
            </Typography>
          ) : null}
        </>
      )}
    </Box>
  )
}
