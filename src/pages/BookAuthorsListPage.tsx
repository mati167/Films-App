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
import PersonIcon from '@mui/icons-material/Person'
import Tooltip from '@mui/material/Tooltip'
import TableSortLabel from '@mui/material/TableSortLabel'
import { useNavigate } from 'react-router-dom'
import useBookStore from '@/store/useBookStore'
import SearchInput from '@/components/SearchInput'
import LoadingIndicator from '@/components/LoadingIndicator'
import { getCountryFlagUrl } from '@/utils/countryFlags'

type SortKey = 'name' | 'bookCount'
type SortDirection = 'asc' | 'desc'

export default function BookAuthorsListPage() {
  const authors = useBookStore((s) => s.authors)
  const authorMetadata = useBookStore((s) => s.authorMetadata)
  const authorIds = useBookStore((s) => s.authorIds)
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

  const authorsList = useMemo(() => {
    const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    const list = authors.map((name) => {
      const metadata = authorMetadata[name]
      return {
        id: authorIds[name] || 0,
        name,
        bookCount: metadata?.totalBooks || 0,
        countries: metadata?.countries || [],
      }
    })

    const filtered = list.filter((a) => {
      const matchesName = norm(a.name).includes(norm(searchTerm))
      const matchesId = searchId === null || a.id === searchId
      return matchesName && matchesId && a.bookCount > 0
    })

    return filtered.sort((a, b) => {
      const comparison =
        sortKey === 'name' ? a.name.localeCompare(b.name) : a.bookCount - b.bookCount
      return sortDirection === 'asc' ? comparison : -comparison
    })
  }, [authors, searchTerm, searchId, sortKey, sortDirection, authorIds, authorMetadata])

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
        <PersonIcon sx={{ color: 'primary.light', fontSize: 28 }} />
        <Typography variant="h4">Autores</Typography>
      </Box>

      <SearchInput
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="Buscar autor..."
        showIdSearch={true}
        idValue={searchId}
        onIdChange={setSearchId}
      />

      {isLoading ? (
        <LoadingIndicator />
      ) : isMobile ? (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 2 }}>
          {authorsList.map((author) => (
            <Card
              key={author.name}
              elevation={0}
              sx={{
                backgroundColor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
              }}
            >
              <CardActionArea onClick={() => navigate(`/books/author/${author.id}`)}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {author.name}
                    </Typography>
                    <Chip
                      label={`${author.bookCount} libro${author.bookCount !== 1 ? 's' : ''}`}
                      size="small"
                      sx={{ backgroundColor: 'rgba(14, 165, 233, 0.14)', color: 'secondary.light' }}
                    />
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      ID: {author.id}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      {author.countries.map((c) =>
                        c.iso ? (
                          <Tooltip key={c.iso} title={c.name} arrow>
                            <Box
                              component="img"
                              src={getCountryFlagUrl(c.iso)}
                              alt={c.name}
                              sx={{
                                width: 20,
                                height: 'auto',
                                borderRadius: '3px',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
                              }}
                            />
                          </Tooltip>
                        ) : null
                      )}
                    </Box>
                  </Box>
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
                <TableCell>Nacionalidad</TableCell>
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
              {authorsList.map((author) => (
                <TableRow
                  key={author.name}
                  hover
                  onClick={() => navigate(`/books/author/${author.id}`)}
                  sx={{ cursor: 'pointer' }}
                >
                  <TableCell align="center">
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
                      {author.id}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{author.name}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                      {author.countries.map((c) =>
                        c.iso ? (
                          <Tooltip key={c.iso} title={c.name} arrow>
                            <Box
                              component="img"
                              src={getCountryFlagUrl(c.iso)}
                              alt={c.name}
                              sx={{
                                width: 28,
                                height: 'auto',
                                borderRadius: '3px',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
                              }}
                            />
                          </Tooltip>
                        ) : null
                      )}
                    </Box>
                  </TableCell>
                  <TableCell align="center">{author.bookCount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  )
}
