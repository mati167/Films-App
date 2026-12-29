import { useMemo } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import Alert from '@mui/material/Alert'
import MenuBookIcon from '@mui/icons-material/MenuBook'
import useBookStore from '@/store/useBookStore'
import BookSearch from '@/components/BookSearch'
import BookTable from '@/components/BookTable'
import LoadingIndicator from '@/components/LoadingIndicator'

export default function BooksPage() {
  const getFilteredBooks = useBookStore((s) => s.getFilteredBooks)
  const filters = useBookStore((s) => s.filters)
  const allBooks = useBookStore((s) => s.books)
  const isLoading = useBookStore((s) => s.isLoading)
  const error = useBookStore((s) => s.error)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const filteredBooks = useMemo(() => getFilteredBooks(), [filters, allBooks])

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          gap: { xs: 1.5, sm: 0 },
          mb: 3,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <MenuBookIcon sx={{ color: 'primary.light', fontSize: 28 }} />
          <Typography variant="h4" sx={{ color: 'text.primary' }}>
            Catalogo de Libros
          </Typography>
        </Box>
        <Chip
          label={`${filteredBooks.length} de ${allBooks.length} libros`}
          size="small"
          sx={{
            backgroundColor: 'rgba(14, 165, 233, 0.14)',
            color: 'secondary.light',
            fontWeight: 600,
          }}
        />
      </Box>

      <BookSearch />
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}
      {isLoading ? <LoadingIndicator /> : <BookTable books={filteredBooks} />}
    </Box>
  )
}
