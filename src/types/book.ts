export interface BookPublisher {
  id: number
  name: string
}

export interface Book {
  id: number
  name: string
  originalName?: string
  originalLanguage?: string
  year: number
  authors: number[]
  pages: number
  edition?: number
  language?: string
  countries: number[]
  genres: number[]
  editorial?: string
  publisherId?: number | null
  isbn?: string
  synopsis?: string
  goodreadsUrl?: string
  openLibraryUrl?: string
}

export interface BookSearchFilters {
  name: string
  id: number | null
  country: number | null
  author: number | null
  genre: number[] | null
  genreMatchMode: 'and' | 'or'
  maxPages: number | null
}
