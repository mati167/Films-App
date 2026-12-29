import { useMemo, useState } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardActionArea from '@mui/material/CardActionArea'
import Chip from '@mui/material/Chip'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import AutoStoriesIcon from '@mui/icons-material/AutoStories'
import TableSortLabel from '@mui/material/TableSortLabel'
import { useNavigate } from 'react-router-dom'
import useBookStore from '@/store/useBookStore'
import SearchInput from '@/components/SearchInput'
import LoadingIndicator from '@/components/LoadingIndicator'

type SortKey = 'name' | 'bookCount'
type SortDirection = 'asc' | 'desc'

export default function BookGenresListPage() {
  const genres = useBookStore((s) => s.genres)
  const genreMetadata = useBookStore((s) => s.genreMetadata)
  const genreIds = useBookStore((s) => s.genreIds)
  const isLoading = useBookStore((s) => s.isLoading)
  const [searchTerm, setSearchTerm] = useState('')
  const [searchId, setSearchId] = useState<number | null>(null)
  const [sortKey, setSortKey] = useState<SortKey>('bookCount')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')
  const navigate = useNavigate()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    else {
      setSortKey(key)
      setSortDirection('asc')
    }
  }

  const genresList = useMemo(() => {
    const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    const list = genres.map((name) => ({
      id: genreIds[name] || 0,
      name,
      bookCount: genreMetadata[name]?.totalBooks || 0,
    }))

    const filtered = list.filter((g) => {
      const matchesName = norm(g.name).includes(norm(searchTerm))
      const matchesId = searchId === null || g.id === searchId
      return matchesName && matchesId
    })

    return filtered.sort((a, b) => {
      const comparison =
        sortKey === 'name' ? a.name.localeCompare(b.name) : a.bookCount - b.bookCount
      return sortDirection === 'asc' ? comparison : -comparison
    })
  }, [genres, searchTerm, searchId, sortKey, sortDirection, genreIds, genreMetadata])

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
        <AutoStoriesIcon sx={{ color: 'primary.light', fontSize: 28 }} />
        <Typography variant="h4">Generos</Typography>
      </Box>

      <SearchInput
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="Buscar genero..."
        showIdSearch={true}
        idValue={searchId}
        onIdChange={setSearchId}
      />

      {isLoading ? (
        <LoadingIndicator />
      ) : isMobile ? (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 2 }}>
          {genresList.map((genre) => (
            <Card
              key={genre.name}
              elevation={0}
              sx={{
                backgroundColor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
              }}
            >
              <CardActionArea onClick={() => navigate(`/books/genre/${genre.id}`)}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {genre.name}
                    </Typography>
                    <Chip
                      label={`${genre.bookCount} libro${genre.bookCount !== 1 ? 's' : ''}`}
                      size="small"
                      sx={{ backgroundColor: 'rgba(14, 165, 233, 0.14)', color: 'secondary.light' }}
                    />
                  </Box>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    ID: {genre.id}
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          ))}
        </Box>
      ) : (
        <TableContainer component={Paper} elevation={0}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell align="center" sx={{ width: 60, fontWeight: 700 }}>
                  ID
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={sortKey === 'name'}
                    direction={sortKey === 'name' ? sortDirection : 'asc'}
                    onClick={() => handleSort('name')}
                  >
                    Nombre
                  </TableSortLabel>
                </TableCell>
                <TableCell align="center">
                  <TableSortLabel
                    active={sortKey === 'bookCount'}
                    direction={sortKey === 'bookCount' ? sortDirection : 'asc'}
                    onClick={() => handleSort('bookCount')}
                  >
                    Cantidad Libros
                  </TableSortLabel>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {genresList.map((genre) => (
                <TableRow
                  key={genre.name}
                  hover
                  onClick={() => navigate(`/books/genre/${genre.id}`)}
                  sx={{ cursor: 'pointer' }}
                >
                  <TableCell align="center">
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
                      {genre.id}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{genre.name}</TableCell>
                  <TableCell align="center">{genre.bookCount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  )
}
