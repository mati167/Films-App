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
import PublicIcon from '@mui/icons-material/Public'
import TableSortLabel from '@mui/material/TableSortLabel'
import { useNavigate } from 'react-router-dom'
import useBookStore from '@/store/useBookStore'
import SearchInput from '@/components/SearchInput'
import LoadingIndicator from '@/components/LoadingIndicator'
import { getCountryFlagUrl } from '@/utils/countryFlags'
import { ContinentShape } from '@/utils/continentIcons'

type SortKey = 'name' | 'bookCount' | 'authorCount'
type SortDirection = 'asc' | 'desc'

export default function BookCountriesListPage() {
  const countries = useBookStore((s) => s.countries)
  const countryMetadata = useBookStore((s) => s.countryMetadata)
  const countryIds = useBookStore((s) => s.countryIds)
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

  const countriesList = useMemo(() => {
    const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    const list = countries.map((name) => {
      const metadata = countryMetadata[name]
      return {
        id: countryIds[name] || 0,
        name,
        bookCount: metadata?.totalBooks || 0,
        authorCount: metadata?.totalAuthors || 0,
        continent: metadata?.continent,
        isoCode: metadata?.isoCode,
      }
    })

    const filtered = list.filter((c) => {
      const matchesName = norm(c.name).includes(norm(searchTerm))
      const matchesId = searchId === null || c.id === searchId
      return matchesName && matchesId
    })

    return filtered.sort((a, b) => {
      let comparison = 0
      if (sortKey === 'name') comparison = a.name.localeCompare(b.name)
      else if (sortKey === 'bookCount') comparison = a.bookCount - b.bookCount
      else comparison = a.authorCount - b.authorCount
      return sortDirection === 'asc' ? comparison : -comparison
    })
  }, [countries, searchTerm, searchId, sortKey, sortDirection, countryIds, countryMetadata])

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
        <PublicIcon sx={{ color: 'primary.light', fontSize: 28 }} />
        <Typography variant="h4">Paises</Typography>
      </Box>

      <SearchInput
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="Buscar pais..."
        showIdSearch={true}
        idValue={searchId}
        onIdChange={setSearchId}
      />

      {isLoading ? (
        <LoadingIndicator />
      ) : isMobile ? (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 2 }}>
          {countriesList.map((country) => (
            <Card
              key={country.name}
              elevation={0}
              sx={{
                backgroundColor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
              }}
            >
              <CardActionArea onClick={() => navigate(`/books/country/${country.id}`)}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    {country.isoCode ? (
                      <Box
                        component="img"
                        src={getCountryFlagUrl(country.isoCode)}
                        alt={country.name}
                        sx={{
                          width: 24,
                          height: 'auto',
                          borderRadius: '3px',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
                        }}
                      />
                    ) : null}
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {country.name}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1 }}>
                    <Chip
                      label={`${country.bookCount} libro${country.bookCount !== 1 ? 's' : ''}`}
                      size="small"
                      sx={{ backgroundColor: 'rgba(29, 78, 216, 0.14)', color: 'primary.light' }}
                    />
                    <Chip
                      label={`${country.authorCount} autor${country.authorCount !== 1 ? 'es' : ''}`}
                      size="small"
                      sx={{ backgroundColor: 'rgba(14, 165, 233, 0.14)', color: 'secondary.light' }}
                    />
                  </Box>
                  {country.continent && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <ContinentShape continent={country.continent} size={16} />
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {country.continent}
                      </Typography>
                    </Box>
                  )}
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
                <TableCell align="center">Continente</TableCell>
                <TableCell align="center">Bandera</TableCell>
                <TableCell align="center">
                  <TableSortLabel
                    active={sortKey === 'bookCount'}
                    direction={sortKey === 'bookCount' ? sortDirection : 'asc'}
                    onClick={() => handleSort('bookCount')}
                  >
                    Cantidad Libros
                  </TableSortLabel>
                </TableCell>
                <TableCell align="center">
                  <TableSortLabel
                    active={sortKey === 'authorCount'}
                    direction={sortKey === 'authorCount' ? sortDirection : 'asc'}
                    onClick={() => handleSort('authorCount')}
                  >
                    Cantidad Autores
                  </TableSortLabel>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {countriesList.map((country) => (
                <TableRow
                  key={country.name}
                  hover
                  onClick={() => navigate(`/books/country/${country.id}`)}
                  sx={{ cursor: 'pointer' }}
                >
                  <TableCell align="center">
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
                      {country.id}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{country.name}</TableCell>
                  <TableCell align="center">
                    {country.continent && (
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                        <ContinentShape continent={country.continent} size={20} />
                        <Typography variant="body2">{country.continent}</Typography>
                      </Box>
                    )}
                  </TableCell>
                  <TableCell align="center">
                    {country.isoCode ? (
                      <Box
                        component="img"
                        src={getCountryFlagUrl(country.isoCode)}
                        alt={country.name}
                        sx={{
                          width: 30,
                          height: 'auto',
                          borderRadius: '3px',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
                        }}
                      />
                    ) : null}
                  </TableCell>
                  <TableCell align="center">{country.bookCount}</TableCell>
                  <TableCell align="center">{country.authorCount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  )
}
