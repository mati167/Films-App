import { useMemo } from 'react'
import { useParams } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import AutoStoriesIcon from '@mui/icons-material/AutoStories'
import useBookStore from '@/store/useBookStore'
import BookTable from '@/components/BookTable'
import BookSearch from '@/components/BookSearch'

export default function BookGenrePage() {
  const { id } = useParams<{ id: string }>()
  const numId = Number(id)

  const genreById = useBookStore((s) => s.genreById)
  const getFilteredBooks = useBookStore((s) => s.getFilteredBooks)
  const filters = useBookStore((s) => s.filters)
  const books = useBookStore((s) => s.books)

  const genreName = genreById[numId]

  const genreBooksTotal = useMemo(
    () => books.filter((b) => b.genres.includes(numId)).length,
    [numId, books]
  )

  const filteredBooks = useMemo(
    () => getFilteredBooks().filter((b) => b.genres.includes(numId)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [getFilteredBooks, filters, numId, books]
  )

  if (!genreName) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h5" color="text.secondary">
          Genero no encontrado
        </Typography>
      </Box>
    )
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <AutoStoriesIcon sx={{ color: 'primary.light', fontSize: 28 }} />
          <Box>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Libros del genero
            </Typography>
            <Typography variant="h4" sx={{ color: 'text.primary' }}>
              {genreName}
            </Typography>
          </Box>
        </Box>
        <Chip
          label={`${filteredBooks.length} de ${genreBooksTotal} libros`}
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
