import { useMemo, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import IconButton from '@mui/material/IconButton'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import SearchIcon from '@mui/icons-material/Search'
import ClearIcon from '@mui/icons-material/Clear'
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import Tabs from '@mui/material/Tabs'
import Tab from '@mui/material/Tab'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import PublicIcon from '@mui/icons-material/Public'
import PersonIcon from '@mui/icons-material/Person'
import Tooltip from '@mui/material/Tooltip'
import useBookStore from '@/store/useBookStore'
import BookTable from '@/components/BookTable'
import BookSearch from '@/components/BookSearch'
import { ContinentShape } from '@/utils/continentIcons'
import { getCountryFlagUrl } from '@/utils/countryFlags'
import type { Book } from '@/types/book'

export default function BookCountryPage() {
  const { id } = useParams<{ id: string }>()
  const numId = Number(id)
  const navigate = useNavigate()

  const countryById = useBookStore((s) => s.countryById)
  const countryISOById = useBookStore((s) => s.countryISOById)
  const countryMetadata = useBookStore((s) => s.countryMetadata)
  const getFilteredBooks = useBookStore((s) => s.getFilteredBooks)
  const filters = useBookStore((s) => s.filters)
  const books = useBookStore((s) => s.books)
  const authors = useBookStore((s) => s.authors)
  const authorMetadata = useBookStore((s) => s.authorMetadata)
  const authorIds = useBookStore((s) => s.authorIds)

  const [tab, setTab] = useState(0)
  const [authorSearch, setAuthorSearch] = useState('')
  const [sortBy, setSortBy] = useState<'name' | 'books'>('name')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  const countryName = countryById[numId]
  const continent = countryName ? countryMetadata[countryName]?.continent : undefined
  const countryISO = countryISOById[numId]

  const filteredBooks = useMemo(
    () => getFilteredBooks().filter((b: Book) => b.countries.includes(numId)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [getFilteredBooks, filters, numId, books]
  )

  const countryAuthors = useMemo(() => {
    return authors
      .map((name) => {
        const meta = authorMetadata[name]
        const linked = meta?.countries?.some((c) => c.name === countryName)
        return linked ? { id: authorIds[name] || 0, name, bookCount: meta?.totalBooks || 0 } : null
      })
      .filter(Boolean) as { id: number; name: string; bookCount: number }[]
  }, [authors, authorMetadata, authorIds, countryName])

  const filteredAuthors = useMemo(() => {
    const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    const searched = authorSearch
      ? countryAuthors.filter((a) => norm(a.name).includes(norm(authorSearch)))
      : countryAuthors
    return [...searched].sort((a, b) => {
      const mul = sortDir === 'asc' ? 1 : -1
      return sortBy === 'name' ? mul * a.name.localeCompare(b.name) : mul * (a.bookCount - b.bookCount)
    })
  }, [countryAuthors, authorSearch, sortBy, sortDir])

  if (!countryName) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h5" color="text.secondary">
          País no encontrado
        </Typography>
      </Box>
    )
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <PublicIcon sx={{ color: 'primary.light', fontSize: 28 }} />
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Libros de
              </Typography>
              {continent && (
                <Typography variant="body2" sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  • <ContinentShape continent={continent} size={16} /> {continent}
                </Typography>
              )}
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {countryISO && (
                <Tooltip title={countryName} arrow>
                  <Box
                    component="img"
                    src={getCountryFlagUrl(countryISO)}
                    alt={countryName}
                    sx={{ width: 28, height: 'auto', borderRadius: '3px', boxShadow: '0 1px 3px rgba(0,0,0,0.15)' }}
                  />
                </Tooltip>
              )}
              <Typography variant="h4" sx={{ color: 'text.primary' }}>
                {countryName}
              </Typography>
            </Box>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Chip
            label={`${filteredBooks.length} libro${filteredBooks.length !== 1 ? 's' : ''}`}
            size="small"
            sx={{ backgroundColor: 'rgba(29, 78, 216, 0.14)', color: 'primary.light', fontWeight: 600 }}
          />
          <Chip
            label={`${countryAuthors.length} autor${countryAuthors.length !== 1 ? 'es' : ''}`}
            size="small"
            sx={{ backgroundColor: 'rgba(14, 165, 233, 0.14)', color: 'secondary.light', fontWeight: 600 }}
          />
        </Box>
      </Box>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label="Libros" />
        <Tab label="Autores" />
      </Tabs>

      {tab === 0 && (
        <>
          <BookSearch />
          <BookTable books={filteredBooks} />
        </>
      )}

      {tab === 1 && (
        <>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              mb: 3,
              backgroundColor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Buscar autor..."
                value={authorSearch}
                onChange={(e) => setAuthorSearch(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                      </InputAdornment>
                    ),
                    endAdornment: authorSearch && (
                      <InputAdornment position="end">
                        <IconButton size="small" onClick={() => setAuthorSearch('')}>
                          <ClearIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <ToggleButtonGroup
                value={sortBy}
                exclusive
                onChange={(_, v) => v && setSortBy(v)}
                size="small"
                sx={{ flexShrink: 0 }}
              >
                <ToggleButton value="name" sx={{ px: 2, fontSize: 12, fontWeight: 600 }}>
                  Nombre
                </ToggleButton>
                <ToggleButton value="books" sx={{ px: 2, fontSize: 12, fontWeight: 600 }}>
                  Libros
                </ToggleButton>
              </ToggleButtonGroup>
              <IconButton
                size="small"
                onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                sx={{ color: 'text.secondary', flexShrink: 0 }}
              >
                {sortDir === 'asc' ? (
                  <ArrowUpwardIcon sx={{ fontSize: 18 }} />
                ) : (
                  <ArrowDownwardIcon sx={{ fontSize: 18 }} />
                )}
              </IconButton>
            </Box>
          </Paper>

          <TableContainer component={Paper} elevation={0}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell align="center" sx={{ width: 60, fontWeight: 700 }}>
                    ID
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Nombre</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700 }}>
                    Libros
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredAuthors.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                      {authorSearch ? 'Sin resultados para esa búsqueda' : 'Sin autores asociados'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAuthors.map((a) => (
                    <TableRow
                      key={a.id}
                      hover
                      onClick={() => navigate(`/books/author/${a.id}`)}
                      sx={{ cursor: 'pointer' }}
                    >
                      <TableCell align="center">
                        <Typography variant="body2" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
                          {a.id}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <PersonIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                          {a.name}
                        </Box>
                      </TableCell>
                      <TableCell align="center">{a.bookCount}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}
    </Box>
  )
}
