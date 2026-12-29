import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import AutoStoriesIcon from '@mui/icons-material/AutoStories'
import LocalLibraryIcon from '@mui/icons-material/LocalLibrary'

interface BookExternalLinksProps {
  bookName: string
  isbn?: string
  goodreadsUrl?: string
  openLibraryUrl?: string
}

export default function BookExternalLinks({
  bookName,
  isbn,
  goodreadsUrl: propGoodreadsUrl,
  openLibraryUrl: propOpenLibraryUrl,
}: BookExternalLinksProps) {
  const query = encodeURIComponent(isbn || bookName)
  const goodreadsUrl = propGoodreadsUrl || `https://www.goodreads.com/search?q=${query}`
  const openLibraryUrl =
    propOpenLibraryUrl ||
    (isbn
      ? `https://openlibrary.org/isbn/${isbn.replace(/[^0-9X]/gi, '')}`
      : `https://openlibrary.org/search?q=${encodeURIComponent(bookName)}`)

  return (
    <Box sx={{ display: 'flex', gap: 0.25 }} onClick={(e) => e.stopPropagation()}>
      <Tooltip title="Ver en Goodreads" arrow>
        <IconButton
          href={goodreadsUrl}
          target="_blank"
          rel="noopener noreferrer"
          size="small"
          sx={{
            color: '#38BDF8',
            '&:hover': {
              backgroundColor: 'rgba(56, 189, 248, 0.12)',
              transform: 'scale(1.1)',
            },
            transition: 'all 0.2s',
          }}
        >
          <AutoStoriesIcon fontSize="small" />
        </IconButton>
      </Tooltip>

      <Tooltip title="Ver en Open Library" arrow>
        <IconButton
          href={openLibraryUrl}
          target="_blank"
          rel="noopener noreferrer"
          size="small"
          sx={{
            color: '#60A5FA',
            '&:hover': {
              backgroundColor: 'rgba(96, 165, 250, 0.12)',
              transform: 'scale(1.1)',
            },
            transition: 'all 0.2s',
          }}
        >
          <LocalLibraryIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </Box>
  )
}
