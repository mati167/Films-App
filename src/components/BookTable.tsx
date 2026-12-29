import { useState, useMemo } from 'react'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableSortLabel from '@mui/material/TableSortLabel'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardActionArea from '@mui/material/CardActionArea'
import Stack from '@mui/material/Stack'
import Chip from '@mui/material/Chip'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import Tooltip from '@mui/material/Tooltip'
import type { Book } from '@/types/book'
import ChipLink from './ChipLink'
import BookExternalLinks from './BookExternalLinks'
import BookDetailModal from './BookDetailModal'
import BookCover from './BookCover'
import { getCountryFlagUrl } from '@/utils/countryFlags'
import useBookStore from '@/store/useBookStore'

type SortKey = 'name' | 'year' | 'pages' | 'authors' | 'countries' | 'genres'
type SortDirection = 'asc' | 'desc'

interface BookTableProps {
  books: Book[]
}

export default function BookTable({ books }: BookTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('name')
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc')
  const [selectedBook, setSelectedBook] = useState<Book | null>(null)
  const authorById = useBookStore((s) => s.authorById)
  const genreById = useBookStore((s) => s.genreById)
  const countryById = useBookStore((s) => s.countryById)
  const countryISOById = useBookStore((s) => s.countryISOById)
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortDirection('asc')
    }
  }

  const sortedBooks = useMemo(() => {
    type ExpandedBook = Book & { displayCountryId?: number }
    let list: ExpandedBook[] = books

    if (sortKey === 'countries') {
      list = books.flatMap((book): ExpandedBook[] =>
        book.countries.length > 0
          ? book.countries.map((cId) => ({ ...book, displayCountryId: cId }))
          : [{ ...book }]
      )
    }

    return [...list].sort((a, b) => {
      let comparison = 0
      switch (sortKey) {
        case 'name':
          comparison = a.name.localeCompare(b.name)
          break
        case 'year':
          comparison = a.year - b.year
          break
        case 'pages':
          comparison = a.pages - b.pages
          break
        case 'authors': {
          const nameA = authorById[a.authors[0]] || ''
          const nameB = authorById[b.authors[0]] || ''
          comparison = nameA.localeCompare(nameB)
          break
        }
        case 'countries': {
          const nameA = countryById[(a as ExpandedBook).displayCountryId ?? a.countries[0]] || ''
          const nameB = countryById[(b as ExpandedBook).displayCountryId ?? b.countries[0]] || ''
          comparison = nameA.localeCompare(nameB)
          break
        }
        case 'genres': {
          const nameA = genreById[a.genres[0]] || ''
          const nameB = genreById[b.genres[0]] || ''
          comparison = nameA.localeCompare(nameB)
          break
        }
      }
      return sortDirection === 'asc' ? comparison : -comparison
    })
  }, [books, sortKey, sortDirection, authorById, genreById, countryById])

  if (books.length === 0) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 6,
          textAlign: 'center',
          backgroundColor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
        }}
      >
        <Typography variant="h6" sx={{ color: 'text.secondary', mb: 1 }}>
          No se encontraron libros
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Intenta ajustar los filtros de busqueda
        </Typography>
      </Paper>
    )
  }

  const renderMobileCards = () => (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 2 }}>
      {(sortedBooks as (Book & { displayCountryId?: number })[]).map((book) => (
        <Card
          key={`${book.id}-${book.displayCountryId ?? 'all'}`}
          elevation={0}
          sx={{
            backgroundColor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
          }}
        >
          <CardActionArea onClick={() => setSelectedBook(book)}>
            <CardContent>
              <Stack direction="row" spacing={2} alignItems="flex-start">
                <BookCover isbn={book.isbn} title={book.name} year={book.year} size="M" />
                <Stack spacing={1.25} sx={{ flex: 1, minWidth: 0 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                      {book.name}
                    </Typography>
                    <Chip
                      label={book.year}
                      size="small"
                      sx={{ backgroundColor: 'rgba(29, 78, 216, 0.14)', color: 'primary.light' }}
                    />
                  </Box>

                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }} onClick={(e) => e.stopPropagation()}>
                    {book.authors.map((authorId) => (
                      <ChipLink
                        key={authorId}
                        label={authorById[authorId] || String(authorId)}
                        to={`/books/author/${authorId}`}
                        color="secondary"
                      />
                    ))}
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {book.pages} págs
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      {[
                        ...(book.displayCountryId ? [book.displayCountryId] : []),
                        ...book.countries.filter((c) => c !== book.displayCountryId),
                      ].map((cId) => {
                        const iso = countryISOById[cId] || ''
                        return (
                          <Tooltip key={cId} title={countryById[cId] || String(cId)} arrow>
                            <Box
                              component="span"
                              sx={{
                                width: 24,
                                height: 16,
                                backgroundImage: `url(${getCountryFlagUrl(iso)})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                borderRadius: '3px',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
                              }}
                            />
                          </Tooltip>
                        )
                      })}
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }} onClick={(e) => e.stopPropagation()}>
                    {book.genres.map((gId) => (
                      <ChipLink
                        key={gId}
                        label={genreById[gId] || String(gId)}
                        to={`/books/genre/${gId}`}
                        color="default"
                        variant="outlined"
                      />
                    ))}
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <BookExternalLinks
                      bookName={book.name}
                      isbn={book.isbn}
                      goodreadsUrl={book.goodreadsUrl}
                      openLibraryUrl={book.openLibraryUrl}
                    />
                  </Box>
                </Stack>
              </Stack>
            </CardContent>
          </CardActionArea>
        </Card>
      ))}
    </Box>
  )

  return (
    <>
      {isMobile ? (
        renderMobileCards()
      ) : (
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{ backgroundColor: 'background.paper' }}
        >
          <Table sx={{ minWidth: 900 }} aria-label="tabla de libros">
            <TableHead>
              <TableRow>
                <TableCell align="center" sx={{ width: 70, fontWeight: 700 }}>
                  Portada
                </TableCell>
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
                <TableCell align="center" sx={{ minWidth: 70 }}>
                  <TableSortLabel
                    active={sortKey === 'year'}
                    direction={sortKey === 'year' ? sortDirection : 'asc'}
                    onClick={() => handleSort('year')}
                  >
                    Año
                  </TableSortLabel>
                </TableCell>
                <TableCell sx={{ minWidth: 180 }}>
                  <TableSortLabel
                    active={sortKey === 'authors'}
                    direction={sortKey === 'authors' ? sortDirection : 'asc'}
                    onClick={() => handleSort('authors')}
                  >
                    Autor/es
                  </TableSortLabel>
                </TableCell>
                <TableCell align="center" sx={{ minWidth: 90 }}>
                  <TableSortLabel
                    active={sortKey === 'pages'}
                    direction={sortKey === 'pages' ? sortDirection : 'asc'}
                    onClick={() => handleSort('pages')}
                  >
                    PÁGINAS
                  </TableSortLabel>
                </TableCell>
                <TableCell sx={{ minWidth: 160 }}>
                  <TableSortLabel
                    active={sortKey === 'countries'}
                    direction={sortKey === 'countries' ? sortDirection : 'asc'}
                    onClick={() => handleSort('countries')}
                  >
                    País/es
                  </TableSortLabel>
                </TableCell>
                <TableCell sx={{ minWidth: 200 }}>
                  <TableSortLabel
                    active={sortKey === 'genres'}
                    direction={sortKey === 'genres' ? sortDirection : 'asc'}
                    onClick={() => handleSort('genres')}
                  >
                    Género/s
                  </TableSortLabel>
                </TableCell>
                <TableCell align="center" sx={{ minWidth: 120 }}>
                  Links
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(sortedBooks as (Book & { displayCountryId?: number })[]).map((book) => (
                <TableRow key={`${book.id}-${book.displayCountryId ?? 'all'}`}>
                  <TableCell align="center" sx={{ width: 70, py: 1 }}>
                    <Box
                      onClick={() => setSelectedBook(book)}
                      sx={{
                        display: 'inline-flex',
                        cursor: 'pointer',
                        transition: 'transform 0.2s',
                        '&:hover': { transform: 'scale(1.06)' },
                      }}
                    >
                      <BookCover isbn={book.isbn} title={book.name} year={book.year} size="S" />
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
                      {book.id}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography
                      variant="body2"
                      onClick={() => setSelectedBook(book)}
                      sx={{
                        fontWeight: 600,
                        color: 'text.primary',
                        cursor: 'pointer',
                        '&:hover': {
                          textDecoration: 'underline',
                          color: 'secondary.light',
                        },
                      }}
                    >
                      {book.name}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
                      {book.year}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>
                      {book.authors.map((authorId) => (
                        <ChipLink
                          key={authorId}
                          label={authorById[authorId] || String(authorId)}
                          to={`/books/author/${authorId}`}
                          color="secondary"
                        />
                      ))}
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
                      {book.pages}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>
                      {[
                        ...(book.displayCountryId ? [book.displayCountryId] : []),
                        ...book.countries.filter((c) => c !== book.displayCountryId),
                      ].map((cId) => {
                        const countryName = countryById[cId] || String(cId)
                        const iso = countryISOById[cId] || ''
                        return (
                          <Tooltip key={cId} title={countryName} arrow>
                            <Box component="span">
                              <ChipLink
                                label=""
                                to={`/books/country/${cId}`}
                                sx={{
                                  p: 0,
                                  minWidth: 32,
                                  height: 22,
                                  backgroundImage: `url(${getCountryFlagUrl(iso)})`,
                                  backgroundSize: 'cover',
                                  backgroundPosition: 'center',
                                  borderRadius: '3px',
                                  boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
                                }}
                              />
                            </Box>
                          </Tooltip>
                        )
                      })}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>
                      {book.genres.map((gId) => (
                        <ChipLink
                          key={gId}
                          label={genreById[gId] || String(gId)}
                          to={`/books/genre/${gId}`}
                          color="default"
                          variant="outlined"
                        />
                      ))}
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <BookExternalLinks
                      bookName={book.name}
                      isbn={book.isbn}
                      goodreadsUrl={book.goodreadsUrl}
                      openLibraryUrl={book.openLibraryUrl}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <BookDetailModal book={selectedBook} onClose={() => setSelectedBook(null)} />
    </>
  )
}
