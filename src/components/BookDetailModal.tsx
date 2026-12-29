import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import CloseIcon from '@mui/icons-material/Close'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import AutoStoriesIcon from '@mui/icons-material/AutoStories'
import MenuBookIcon from '@mui/icons-material/MenuBook'
import Divider from '@mui/material/Divider'
import useBookStore from '@/store/useBookStore'
import type { Book } from '@/types/book'
import BookExternalLinks from './BookExternalLinks'

interface BookDetailModalProps {
  book: Book | null
  onClose: () => void
}

export default function BookDetailModal({ book, onClose }: BookDetailModalProps) {
  const { authorById, genreById, countryById } = useBookStore()

  if (!book) return null

  return (
    <Dialog open={!!book} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ m: 0, p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <MenuBookIcon color="primary" />
          <Typography variant="h6" component="span">
            Detalles del Libro
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ p: 0 }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' } }}>
          {/* Left Column: Cover placeholder & quick facts */}
          <Box
            sx={{
              width: { xs: '100%', md: 280 },
              bgcolor: 'rgba(29, 78, 216, 0.06)',
              p: 3,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              borderRight: { md: '1px solid' },
              borderColor: 'divider',
            }}
          >
            <Box
              sx={{
                width: '100%',
                borderRadius: 2,
                boxShadow: 3,
                mb: 2,
                aspectRatio: '2/3',
                background: 'linear-gradient(145deg, #1E3A8A 0%, #1D4ED8 50%, #0EA5E9 100%)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                p: 2.5,
                textAlign: 'center',
                color: '#FFFFFF',
              }}
            >
              <AutoStoriesIcon sx={{ fontSize: 56, opacity: 0.9, mb: 2 }} />
              <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.25 }}>
                {book.name}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.85, mt: 1 }}>
                {book.year}
              </Typography>
            </Box>

            <Chip
              label={`${book.pages} páginas`}
              size="small"
              sx={{
                backgroundColor: 'rgba(14, 165, 233, 0.16)',
                color: 'secondary.light',
                fontWeight: 600,
              }}
            />
          </Box>

          {/* Right Column: Full Details */}
          <Box sx={{ flex: 1, p: 3 }}>
            <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, lineHeight: 1.1 }}>
              {book.name}
            </Typography>

            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 500 }}>
                {book.year}
              </Typography>
              <Divider orientation="vertical" flexItem sx={{ mx: 1, my: 0.5 }} />
              <Typography variant="body2" color="text.secondary">
                {book.editorial || 'Editorial sin especificar'}
              </Typography>
              <Divider orientation="vertical" flexItem sx={{ mx: 1, my: 0.5 }} />
              <Stack direction="row" spacing={0.5} alignItems="center">
                <MenuBookIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  {book.pages} págs
                </Typography>
              </Stack>
            </Stack>

            <Box sx={{ mb: 3, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
              {book.genres.map((gId) => (
                <Chip
                  key={gId}
                  label={genreById[gId] || String(gId)}
                  size="small"
                  variant="outlined"
                  color="secondary"
                />
              ))}
            </Box>

            <Typography variant="body1" sx={{ mb: 3 }}>
              {book.synopsis || 'Sinopsis no disponible.'}
            </Typography>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                gap: 2,
                mb: 3,
              }}
            >
              <DetailItem
                label="Autor/es"
                value={book.authors.map((aId) => authorById[aId] || String(aId)).join(', ')}
              />
              <DetailItem
                label="País/es"
                value={book.countries.map((cId) => countryById[cId] || String(cId)).join(', ')}
              />
              {book.originalName && <DetailItem label="Título original" value={book.originalName} />}
              {book.originalLanguage && <DetailItem label="Idioma original" value={book.originalLanguage} />}
              {book.language && <DetailItem label="Idioma" value={book.language} />}
              {book.edition && <DetailItem label="Edición" value={`${book.edition}ª`} />}
              {book.isbn && <DetailItem label="ISBN" value={book.isbn} />}
              {book.editorial && <DetailItem label="Editorial" value={book.editorial} />}
            </Box>

            <Box sx={{ mt: 4, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
              <BookExternalLinks
                bookName={book.name}
                isbn={book.isbn}
                goodreadsUrl={book.goodreadsUrl}
                openLibraryUrl={book.openLibraryUrl}
              />
            </Box>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  )
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ mb: 1 }}>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: 0.5 }}
      >
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 500 }}>
        {value}
      </Typography>
    </Box>
  )
}
