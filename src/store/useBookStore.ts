import { create } from 'zustand'
import type { Book, BookPublisher, BookSearchFilters } from '@/types/book'
import { apiFetch } from '@/utils/api'

export interface AuthorMetadata {
  country?: string
  countryISO?: string
  countries: { name: string; iso: string }[]
  totalBooks: number
}

export interface BookCountryMetadata {
  continent: string
  isoCode: string
  totalBooks: number
  totalAuthors: number
}

export interface BookGenreMetadata {
  totalBooks: number
}

interface BookStore {
  books: Book[]
  publishers: BookPublisher[]
  authors: string[]
  genres: string[]
  countries: string[]
  countryIds: Record<string, number>
  authorIds: Record<string, number>
  genreIds: Record<string, number>
  authorById: Record<number, string>
  genreById: Record<number, string>
  countryById: Record<number, string>
  countryISOById: Record<number, string>
  authorMetadata: Record<string, AuthorMetadata>
  countryMetadata: Record<string, BookCountryMetadata>
  genreMetadata: Record<string, BookGenreMetadata>
  filters: BookSearchFilters
  isLoading: boolean
  error: string | null
  fetchBooksData: () => Promise<void>
  setFilter: <K extends keyof BookSearchFilters>(key: K, value: BookSearchFilters[K]) => void
  resetFilters: () => void
  getFilteredBooks: () => Book[]
  addBook: (book: Omit<Book, 'id'>) => Promise<void>
  updateBook: (id: number, updatedBook: Partial<Book>) => Promise<void>
  deleteBook: (id: number) => Promise<void>
  addPublisher: (publisherName: string) => Promise<BookPublisher>
  updatePublisher: (id: number, publisherName: string) => Promise<BookPublisher>
}

const initialFilters: BookSearchFilters = {
  name: '',
  id: null,
  country: null,
  author: null,
  genre: null,
  genreMatchMode: 'and',
  maxPages: null,
}

function decodeUTF8(str: string): string {
  if (!str) return ''
  if (/[\u00C2-\u00C3][\u0080-\u00BF]/.test(str)) {
    try {
      return decodeURIComponent(escape(str))
    } catch {
      try {
        const bytes = new Uint8Array(str.split('').map((c) => c.charCodeAt(0)))
        return new TextDecoder('utf-8').decode(bytes)
      } catch {
        return str
      }
    }
  }
  return str
}

function normalizeName(name: string): string {
  return name.trim().replace(/\s*,\s*/g, ', ').replace(/\s+/g, ' ')
}

function mapApiBook(b: any): Book {
  const novel = b.novel ?? null
  const publisher = novel?.publisher ?? null

  const authorIds: number[] = Array.isArray(b.authors)
    ? b.authors.map((a: any) => a.idpersona || a.idPersona || a.id || 0).filter((id: number) => id > 0)
    : []

  const genreIds: number[] = Array.isArray(b.genres)
    ? b.genres.map((g: any) => g.idgenre || g.id || 0).filter((id: number) => id > 0)
    : []

  const countryIds: number[] = Array.isArray(b.countries)
    ? b.countries.map((c: any) => c.idcountry || c.id || 0).filter((id: number) => id > 0)
    : []

  return {
    id: b.idbook ?? b.id ?? 0,
    name: decodeUTF8(b.bookName || ''),
    originalName: b.originalName ? decodeUTF8(b.originalName) : undefined,
    originalLanguage: b.originalLanguage ? decodeUTF8(b.originalLanguage) : undefined,
    year: novel?.publicationYear ?? 0,
    pages: novel?.pages ?? 0,
    edition: novel?.edition ?? undefined,
    language: novel?.language ? decodeUTF8(novel.language) : undefined,
    isbn: novel?.isbn || undefined,
    publisherId: publisher?.idpublisher ?? null,
    editorial: publisher?.publisherName ? decodeUTF8(publisher.publisherName) : undefined,
    authors: authorIds,
    countries: countryIds,
    genres: genreIds,
  }
}

function computeMetadata(
  books: Book[],
  authors: string[],
  authorIds: Record<string, number>,
  authorMetadata: Record<string, AuthorMetadata>,
  countries: string[],
  countryIds: Record<string, number>,
  countryMetadata: Record<string, BookCountryMetadata>,
  genres: string[],
  genreIds: Record<string, number>,
  genreMetadata: Record<string, BookGenreMetadata>
) {
  const nextAuthorMeta: Record<string, AuthorMetadata> = {}
  for (const name of authors) {
    const id = authorIds[name] || 0
    const prev = authorMetadata[name] || { countries: [], totalBooks: 0 }
    nextAuthorMeta[name] = {
      ...prev,
      totalBooks: books.filter((b) => b.authors.includes(id)).length,
    }
  }

  const nextCountryMeta: Record<string, BookCountryMetadata> = {}
  for (const name of countries) {
    const id = countryIds[name] || 0
    const prev = countryMetadata[name] || { continent: '', isoCode: '', totalBooks: 0, totalAuthors: 0 }
    const totalAuthors = authors.filter((authorName) => {
      const aMeta = nextAuthorMeta[authorName]
      return aMeta && aMeta.totalBooks > 0 && aMeta.countries.some((c) => c.name === name)
    }).length
    nextCountryMeta[name] = {
      ...prev,
      totalBooks: books.filter((b) => b.countries.includes(id)).length,
      totalAuthors,
    }
  }

  const nextGenreMeta: Record<string, BookGenreMetadata> = {}
  for (const name of genres) {
    const id = genreIds[name] || 0
    const prev = genreMetadata[name] || { totalBooks: 0 }
    nextGenreMeta[name] = {
      ...prev,
      totalBooks: books.filter((b) => b.genres.includes(id)).length,
    }
  }

  return {
    authorMetadata: nextAuthorMeta,
    countryMetadata: nextCountryMeta,
    genreMetadata: nextGenreMeta,
  }
}

function buildBookPayload(book: Partial<Book>, idbook?: number) {
  const base = {
    bookName: book.name || '',
    originalName: book.originalName || null,
    originalLanguage: book.originalLanguage || null,
    isbn: book.isbn?.trim() || null,
    publicationYear: book.year && book.year > 0 ? book.year : null,
    pages: book.pages && book.pages > 0 ? book.pages : null,
    edition: book.edition && book.edition > 0 ? book.edition : null,
    language: book.language || null,
    idpublisher: book.publisherId ?? null,
    authorIds: book.authors || [],
    genreIds: book.genres || [],
    countryIds: book.countries || [],
  }
  return idbook !== undefined ? { idbook, ...base } : base
}

const useBookStore = create<BookStore>((set, get) => ({
  books: [],
  publishers: [],
  authors: [],
  genres: [],
  countries: [],
  countryIds: {},
  authorIds: {},
  genreIds: {},
  authorById: {},
  genreById: {},
  countryById: {},
  countryISOById: {},
  authorMetadata: {},
  countryMetadata: {},
  genreMetadata: {},
  filters: { ...initialFilters },
  isLoading: false,
  error: null,

  fetchBooksData: async () => {
    set({ isLoading: true, error: null })
    try {
      const [booksRes, publishersRes, countriesRes, authorsRes, genresRes] = await Promise.all([
        apiFetch('/Book/GetBooks'),
        apiFetch('/Book/GetPublishers'),
        apiFetch('/Country/GetCountries'),
        apiFetch('/person/GetPersonList'),
        apiFetch('/Genre/GetGenres'),
      ])

      if (!booksRes.ok || !publishersRes.ok || !countriesRes.ok || !authorsRes.ok || !genresRes.ok) {
        throw new Error('Error al cargar los datos de libros desde la API')
      }

      const [booksData, publishersData, countriesData, authorsData, genresData] = await Promise.all([
        booksRes.json(),
        publishersRes.json(),
        countriesRes.json(),
        authorsRes.json(),
        genresRes.json(),
      ])

      // Países
      const countries: string[] = []
      const countryIds: Record<string, number> = {}
      const countryById: Record<number, string> = {}
      const countryISOById: Record<number, string> = {}
      const countryMetadata: Record<string, BookCountryMetadata> = {}

      if (Array.isArray(countriesData)) {
        countriesData.forEach((c: any) => {
          const rawName = c.countryName || c.description || ''
          if (!rawName) return
          const name = decodeUTF8(rawName)
          const id: number = c.idcountry || c.id || 0
          const iso: string = c.isoCode || ''
          countries.push(name)
          countryIds[name] = id
          countryById[id] = name
          countryISOById[id] = iso
          countryMetadata[name] = {
            continent: decodeUTF8(c.continent?.description || c.continentName || ''),
            isoCode: iso,
            totalBooks: 0,
            totalAuthors: 0,
          }
        })
      }

      // Autores (personas)
      const authors: string[] = []
      const authorIds: Record<string, number> = {}
      const authorById: Record<number, string> = {}
      const authorMetadata: Record<string, AuthorMetadata> = {}

      if (Array.isArray(authorsData)) {
        authorsData.forEach((a: any) => {
          const name = decodeUTF8(a.name || '').trim()
          const lastName = decodeUTF8(a.lastName || '').trim()
          const id: number = a.idpersona || a.idPersona || 0
          const fullName = normalizeName(`${lastName}, ${name}`)

          if (!authors.includes(fullName)) {
            authors.push(fullName)
          }

          authorIds[fullName] = id
          authorById[id] = fullName
          authorMetadata[fullName] = {
            country: decodeUTF8(a.countries?.[0]?.description || ''),
            countryISO: a.countries?.[0]?.isoCode || '',
            countries: Array.isArray(a.countries)
              ? a.countries.map((c: any) => ({
                  name: decodeUTF8(c.description || ''),
                  iso: c.isoCode || '',
                }))
              : [],
            totalBooks: 0,
          }
        })
      }

      // Géneros
      const genres: string[] = []
      const genreIds: Record<string, number> = {}
      const genreById: Record<number, string> = {}
      const genreMetadata: Record<string, BookGenreMetadata> = {}

      if (Array.isArray(genresData)) {
        genresData.forEach((g: any) => {
          if (!g.description) return
          const name = normalizeName(decodeUTF8(g.description))
          const id: number = g.idgenre
          genres.push(name)
          genreIds[name] = id
          genreById[id] = name
          genreMetadata[name] = { totalBooks: 0 }
        })
      }

      // Editoriales
      const publishers: BookPublisher[] = Array.isArray(publishersData)
        ? publishersData.map((p: any) => ({
            id: p.idpublisher ?? p.id ?? 0,
            name: decodeUTF8(p.publisherName || ''),
          }))
        : []

      // Libros
      const mappedBooks: Book[] = Array.isArray(booksData) ? booksData.map(mapApiBook) : []

      const sortedCountries = Array.from(new Set(countries)).sort()
      const sortedAuthors = Array.from(new Set(authors)).sort()
      const sortedGenres = Array.from(new Set(genres)).sort()

      const derived = computeMetadata(
        mappedBooks,
        sortedAuthors,
        authorIds,
        authorMetadata,
        sortedCountries,
        countryIds,
        countryMetadata,
        sortedGenres,
        genreIds,
        genreMetadata
      )

      set({
        books: mappedBooks,
        publishers,
        countries: sortedCountries,
        countryIds,
        countryById,
        countryISOById,
        authors: sortedAuthors,
        authorIds,
        authorById,
        genres: sortedGenres,
        genreIds,
        genreById,
        ...derived,
      })
    } catch (err: any) {
      console.error('Error fetching books data:', err)
      set({ error: err?.message || 'Error al cargar los libros desde el servidor' })
    } finally {
      set({ isLoading: false })
    }
  },

  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    })),

  resetFilters: () => set({ filters: { ...initialFilters } }),

  addBook: async (book) => {
    const response = await apiFetch('/Book/addBook', {
      method: 'POST',
      requireAuth: true,
      body: JSON.stringify(buildBookPayload(book)),
    })

    if (!response.ok) throw new Error(`addBook failed: ${response.status}`)

    const created = mapApiBook(await response.json())
    set((state) => {
      const nextBooks = [...state.books, created]
      const derived = computeMetadata(
        nextBooks,
        state.authors,
        state.authorIds,
        state.authorMetadata,
        state.countries,
        state.countryIds,
        state.countryMetadata,
        state.genres,
        state.genreIds,
        state.genreMetadata
      )
      return { books: nextBooks, ...derived }
    })
  },

  updateBook: async (id, updatedBook) => {
    const existing = get().books.find((b) => b.id === id)
    const merged = { ...existing, ...updatedBook }

    const response = await apiFetch('/Book/updateBook', {
      method: 'PUT',
      requireAuth: true,
      body: JSON.stringify(buildBookPayload(merged, id)),
    })

    if (!response.ok) throw new Error(`updateBook failed: ${response.status}`)

    const updated = mapApiBook(await response.json())
    set((state) => {
      const nextBooks = state.books.map((b) => (b.id === id ? updated : b))
      const derived = computeMetadata(
        nextBooks,
        state.authors,
        state.authorIds,
        state.authorMetadata,
        state.countries,
        state.countryIds,
        state.countryMetadata,
        state.genres,
        state.genreIds,
        state.genreMetadata
      )
      return { books: nextBooks, ...derived }
    })
  },

  deleteBook: async (id) => {
    const response = await apiFetch(`/Book/deleteBook?id=${id}`, {
      method: 'DELETE',
      requireAuth: true,
    })

    if (!response.ok) throw new Error(`deleteBook failed: ${response.status}`)

    set((state) => {
      const nextBooks = state.books.filter((b) => b.id !== id)
      const derived = computeMetadata(
        nextBooks,
        state.authors,
        state.authorIds,
        state.authorMetadata,
        state.countries,
        state.countryIds,
        state.countryMetadata,
        state.genres,
        state.genreIds,
        state.genreMetadata
      )
      return { books: nextBooks, ...derived }
    })
  },

  addPublisher: async (publisherName) => {
    const response = await apiFetch('/Book/addPublisher', {
      method: 'POST',
      requireAuth: true,
      body: JSON.stringify({ publisherName }),
    })

    if (!response.ok) throw new Error(`addPublisher failed: ${response.status}`)

    const data = await response.json()
    const created: BookPublisher = {
      id: data.idpublisher ?? data.id ?? 0,
      name: decodeUTF8(data.publisherName || publisherName),
    }

    set((state) => ({
      publishers: [...state.publishers, created].sort((a, b) => a.name.localeCompare(b.name)),
    }))
    return created
  },

  updatePublisher: async (id, publisherName) => {
    const response = await apiFetch('/Book/updatePublisher', {
      method: 'PUT',
      requireAuth: true,
      body: JSON.stringify({ idpublisher: id, publisherName }),
    })

    if (!response.ok) throw new Error(`updatePublisher failed: ${response.status}`)

    const data = await response.json()
    const updated: BookPublisher = {
      id: data.idpublisher ?? id,
      name: decodeUTF8(data.publisherName || publisherName),
    }

    set((state) => ({
      publishers: state.publishers
        .map((p) => (p.id === id ? updated : p))
        .sort((a, b) => a.name.localeCompare(b.name)),
    }))
    return updated
  },

  getFilteredBooks: () => {
    const { books, filters } = get()
    const norm = (s: string) =>
      s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

    return books.filter((book) => {
      const matchesName =
        !filters.name ||
        norm(book.name).includes(norm(filters.name)) ||
        (book.originalName ? norm(book.originalName).includes(norm(filters.name)) : false)
      const matchesId = filters.id === null || book.id === filters.id
      const matchesCountry = filters.country === null || book.countries.includes(filters.country)
      const matchesAuthor = filters.author === null || book.authors.includes(filters.author)
      const matchesGenre =
        !filters.genre ||
        filters.genre.length === 0 ||
        (filters.genreMatchMode === 'and'
          ? filters.genre.every((g) => book.genres.includes(g))
          : filters.genre.some((g) => book.genres.includes(g)))
      const matchesPages = filters.maxPages === null || book.pages <= filters.maxPages

      return matchesName && matchesId && matchesCountry && matchesAuthor && matchesGenre && matchesPages
    })
  },
}))

export default useBookStore
