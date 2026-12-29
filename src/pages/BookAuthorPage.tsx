import { useMemo } from 'react'
import { useParams } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import PersonIcon from '@mui/icons-material/Person'
import useBookStore from '@/store/useBookStore'
import BookTable from '@/components/BookTable'
import BookSearch from '@/components/BookSearch'
import { getCountryFlagUrl } from '@/utils/countryFlags'

export default function BookAuthorPage() {
  const { id } = useParams<{ id: string }>()
  const numId = Number(id)

  const authorById = useBookStore((s) => s.authorById)
  const authorMetadata = useBookStore((s) => s.authorMetadata)
  const getFilteredBooks = useBookStore((s) => s.getFilteredBooks)
  const filters = useBookStore((s) => s.filters)
  const books = useBookStore((s) => s.books)

  const authorName = authorById[numId]
  const metadata = authorName ? authorMetadata[authorName] : null
  const allCountries = metadata?.countries || []

  const authorBooksTotal = useMemo(
    () => books.filter((b) => b.authors.includes(numId)).length,
    [numId, books]
  )

  const filteredBooks = useMemo(
    () => getFilteredBooks().filter((b) => b.authors.includes(numId)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [getFilteredBooks, filters, numId, books]
  )

  if (!authorName) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h5" color="text.secondary">
          Autor no encontrado
        </Typography>
      </Box>
    )
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <PersonIcon sx={{ color: 'primary.light', fontSize: 28 }} />
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Libros escritos por
              </Typography>
              {allCountries.length > 0 && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    •
                  </Typography>
                  {allCountries.map((c) => (
                    <Box key={c.iso || c.name} sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                      {c.iso && (
                        <Box
                          component="img"
                          src={getCountryFlagUrl(c.iso)}
                          alt={c.name}
                          sx={{
                            width: 16,
                            height: 'auto',
                            borderRadius: '3px',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
                          }}
                        />
                      )}
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        {c.name}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
            <Typography variant="h4" sx={{ color: 'text.primary' }}>
              {authorName}
            </Typography>
          </Box>
        </Box>
        <Chip
          label={`${filteredBooks.length} de ${authorBooksTotal} libros`}
          size="small"
          sx={{
            backgroundColor: 'rgba(14, 165, 233, 0.14)',
            color: 'secondary.light',
            fontWeight: 600,
          }}
        />
      </Box>

      <BookSearch />
      <BookTable books={filteredBooks} />
    </Box>
  )
}
