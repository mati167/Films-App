import { create } from 'zustand'
import type { Movie, SearchFilters } from '@/types/movie'
import { API_BASE_URL } from '../config'

export interface DirectorMetadata {
  country?: string
  countryISO?: string
  countries?: { name: string; iso: string }[]
  totalFilm?: number
}

export interface CountryMetadata {
  continent?: string
  isoCode?: string
  totalFilm?: number
  totalPerson?: number
}

export interface GenreMetadata {
  totalFilm?: number
}

interface MovieStore {
  movies: Movie[]
  directors: string[]
  genres: string[]
  countries: string[]
  countryIds: Record<string, number>
  directorIds: Record<string, number>
  genreIds: Record<string, number>
  // Inverse lookups: id → display name
  directorById: Record<number, string>
  genreById: Record<number, string>
  countryById: Record<number, string>
  countryISOById: Record<number, string>
  directorMetadata: Record<string, DirectorMetadata>
  countryMetadata: Record<string, CountryMetadata>
  genreMetadata: Record<string, GenreMetadata>
  filters: SearchFilters
  decodeUTF8: (str: string) => string
  normalizeName: (name: string) => string
  fetchInitialData: () => Promise<void>
  setFilter: <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => void
  resetFilters: () => void
  getFilteredMovies: () => Movie[]
  addMovie: (movie: Omit<Movie, 'id'>) => Promise<void>
  updateMovie: (id: number, movie: Partial<Movie>) => Promise<void>
  deleteMovie: (id: number) => void
  addDirector: (name: string, metadata?: DirectorMetadata, countryIds?: number[]) => Promise<void>
  updateDirector: (oldName: string, newName: string, metadata?: DirectorMetadata, countryIds?: number[]) => Promise<void>
  deleteDirector: (name: string) => void
  addGenre: (name: string) => Promise<void>
  updateGenre: (oldName: string, newName: string) => Promise<void>
  deleteGenre: (name: string) => void
  addCountry: (name: string, metadata?: CountryMetadata) => Promise<void>
  updateCountry: (oldName: string, newName: string, metadata?: CountryMetadata) => Promise<void>
  deleteCountry: (name: string) => void
  fetchMovieDetails: (imdbId: string) => Promise<any>
  isLoading: boolean
}

const continentToId: Record<string, number> = {
  America: 1,
  Europa: 2,
  Asia: 3,
  Africa: 4,
  Oceania: 5,
}

const initialFilters: SearchFilters = {
  name: '',
  id: null,
  country: null,
  director: null,
  genre: null,
  genreMatchMode: 'and',
  maxDuration: null,
}

const useMovieStore = create<MovieStore>((set, get) => ({
  movies: [],
  directors: [],
  genres: [],
  countries: [],
  countryIds: {},
  directorIds: {},
  genreIds: {},
  directorById: {},
  genreById: {},
  countryById: {},
  countryISOById: {},
  directorMetadata: {},
  countryMetadata: {},
  genreMetadata: {},
  filters: { ...initialFilters },
  isLoading: false,

  decodeUTF8: (str: string) => {
    if (!str) return '';
    if (/[\u00C2-\u00C3][\u0080-\u00BF]/.test(str)) {
      try {
        return decodeURIComponent(escape(str));
      } catch (e) {
        try {
          const bytes = new Uint8Array(str.split('').map(c => c.charCodeAt(0)));
          return new TextDecoder('utf-8').decode(bytes);
        } catch (e2) {
          return str;
        }
      }
    }
    return str;
  },

  normalizeName: (name: string) => {
    return name
      .trim()
      .replace(/\s*,\s*/g, ', ')
      .replace(/\s+/g, ' ')
  },

  async fetchInitialData() {
    set({ isLoading: true })
    try {
      console.log('Iniciando fetch de datos...');
      const [moviesRes, countriesRes, directorsRes, genresRes] = await Promise.all([
        fetch(`${API_BASE_URL}/Film/GetFilms`),
        fetch(`${API_BASE_URL}/Country/GetCountries`),
        fetch(`${API_BASE_URL}/person/GetPersonList`),
        fetch(`${API_BASE_URL}/Genre/GetGenres`)
      ])

      if (!moviesRes.ok || !countriesRes.ok || !directorsRes.ok || !genresRes.ok) {
        throw new Error('Error al cargar datos de la API')
      }

      const moviesData = await moviesRes.json()
      const countriesData = await countriesRes.json()
      const directorsData = await directorsRes.json()
      const genresData = await genresRes.json()

      const { decodeUTF8, normalizeName } = get()

      // ── Países ──────────────────────────────────────────────────────────────
      const countries: string[] = []
      const countryIds: Record<string, number> = {}
      const countryById: Record<number, string> = {}
      const countryISOById: Record<number, string> = {}
      const countryMetadata: Record<string, CountryMetadata> = {}

      if (Array.isArray(countriesData)) {
        countriesData.forEach((c: any) => {
          const rawName = c.countryName || c.description || ''
          if (rawName) {
            const name = decodeUTF8(rawName)
            const id: number = c.idcountry || c.id || 0
            const iso = c.isoCode || ''
            countries.push(name)
            countryIds[name] = id
            countryById[id] = name
            countryISOById[id] = iso
            countryMetadata[name] = {
              continent: decodeUTF8(c.continent?.description || c.continentName || ''),
              isoCode: iso,
              totalFilm: c.totalFilm || 0,
              totalPerson: c.totalPerson || 0
            }
          }
        })
      }

      // ── Directores (Personas) ────────────────────────────────────────────────
      const directorIds: Record<string, number> = {}
      const directorById: Record<number, string> = {}
      const directorMetadata: Record<string, DirectorMetadata> = {}
      const directors: string[] = []

      if (Array.isArray(directorsData)) {
        directorsData.forEach((d: any) => {
          const name = decodeUTF8(d.name || '').trim()
          const lastName = decodeUTF8(d.lastName || '').trim()
          const id: number = d.idpersona || d.idPersona || 0

          // Canonical format: "Apellido, Nombre"
          const fullNameSorted = normalizeName(`${lastName}, ${name}`)

          if (!directors.includes(fullNameSorted)) {
            directors.push(fullNameSorted)
          }

          directorIds[fullNameSorted] = id
          directorById[id] = fullNameSorted
          directorMetadata[fullNameSorted] = {
            country: decodeUTF8(d.countries?.[0]?.description || ''),
            countryISO: d.countries?.[0]?.isoCode || '',
            countries: Array.isArray(d.countries)
              ? d.countries.map((c: any) => ({
                  name: decodeUTF8(c.description || ''),
                  iso: c.isoCode || ''
                }))
              : [],
            totalFilm: d.totalFilm || 0
          }
        })
      }

      // ── Géneros ──────────────────────────────────────────────────────────────
      const genres: string[] = []
      const genreIds: Record<string, number> = {}
      const genreById: Record<number, string> = {}
      const genreMetadata: Record<string, GenreMetadata> = {}

      if (Array.isArray(genresData)) {
        genresData.forEach((g: any) => {
          if (g.description) {
            const name = normalizeName(decodeUTF8(g.description))
            const id: number = g.idgenre
            genres.push(name)
            genreIds[name] = id
            genreById[id] = name
            genreMetadata[name] = { totalFilm: g.totalFilm || 0 }
          }
        })
      }

      // ── Películas ─────────────────────────────────────────────────────────────

      const mappedMovies: Movie[] = Array.isArray(moviesData)
        ? moviesData.map((m: any) => {
          let hours = 0
          let minutes = 0

          if (typeof m.duration === 'string') {
            const parts = m.duration.split(':').map(Number)
            hours = parts[0] || 0
            minutes = parts[1] || 0
            const seconds = parts[2] || 0
            if (seconds > 0) {
              minutes += 1
              if (minutes >= 60) { minutes = 0; hours += 1 }
            }
          } else if (m.duration && typeof m.duration === 'object') {
            hours = m.duration.hour || 0
            minutes = m.duration.minute || 0
          }

          const durationStr = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`

          // Directors: the films API returns directed[].id (NOT idpersona)
          const movieDirectorIds: number[] = Array.isArray(m.directed)
            ? m.directed
                .map((d: any) => d.idpersona || d.idPersona || d.id || 0)
                .filter((id: number) => id > 0)
            : []

          // Genres: the films API returns genres[].id (NOT idgenre)
          const movieGenreIds: number[] = Array.isArray(m.genres)
            ? m.genres
                .map((g: any) => g.idgenre || g.id || 0)
                .filter((id: number) => id > 0)
            : []

          // Countries: the films API returns countries[].id (NOT idcountry)
          const movieCountryIds: number[] = Array.isArray(m.countries)
            ? m.countries
                .map((c: any) => c.idcountry || c.id || 0)
                .filter((id: number) => id > 0)
            : []

          return {
            id: m.idfilm,
            name: decodeUTF8(m.filmName || ''),
            year: m.year,
            duration: durationStr,
            directors: movieDirectorIds,
            countries: movieCountryIds,
            genres: movieGenreIds,
            imdbUrl: m.imdbUrl || '',
            rottenTomatoesUrl: m.rottenTomatoesUrl || '',
            letterboxdUrl: m.letterboxdUrl || '',
            imdbID: m.imdbID,
          }
        })
        : []

      console.log('Películas Mapeadas:', mappedMovies);
      console.log('directorById:', directorById);
      console.log('genreById:', genreById);
      console.log('countryById:', countryById);

      set({
        movies: mappedMovies,
        countries: Array.from(new Set(countries)).sort(),
        countryIds,
        countryById,
        countryISOById,
        directors: Array.from(new Set(directors)).sort(),
        directorIds,
        directorById,
        directorMetadata,
        genres: Array.from(new Set(genres)).sort(),
        genreIds,
        genreById,
        genreMetadata,
        countryMetadata,
      })
    } catch (error) {
      console.error('Error fetching initial data:', error)
    } finally {
      set({ isLoading: false })
    }
  },

  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    })),

  resetFilters: () =>
    set({ filters: { ...initialFilters } }),

  fetchMovieDetails: async (imdbId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/Film/GetMovieFromOmdb?imdbid=${imdbId}`)
      if (!response.ok) throw new Error('Failed to fetch movie details')
      return await response.json()
    } catch (error) {
      console.error('Error fetching movie details:', error)
      return null
    }
  },

  addMovie: async (movie) => {
    try {
      // Ensure duration is HH:MM:SS — append :00 if only HH:MM was entered
      const durationForApi = movie.duration
        ? movie.duration.split(':').length === 2
          ? `${movie.duration}:00`
          : movie.duration
        : '00:00:00'

      const payload = {
        filmName: movie.name,
        year: movie.year,
        duration: durationForApi,
        imdbID: movie.imdbID || '',
        countryIds: movie.countries,
        genreIds: movie.genres,
        directedIds: movie.directors,
      }

      const response = await fetch(`${API_BASE_URL}/Film/AddFilm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) throw new Error(`AddFilm failed: ${response.status}`)

      const created = await response.json()

      // Map the returned film to our local Movie shape
      const newMovie = {
        id: created.idfilm ?? created.id ?? Math.max(0, ...get().movies.map(m => m.id)) + 1,
        name: created.filmName || movie.name,
        year: created.year ?? movie.year,
        duration: movie.duration,
        directors: movie.directors,
        countries: movie.countries,
        genres: movie.genres,
        imdbUrl: created.imdbUrl || '',
        rottenTomatoesUrl: created.rottenTomatoesUrl || '',
        letterboxdUrl: created.letterboxdUrl || '',
        imdbID: created.imdbID || movie.imdbID || '',
      }

      set((state) => ({ movies: [...state.movies, newMovie] }))
    } catch (error) {
      console.error('Error adding movie:', error)
      throw error
    }
  },

  updateMovie: async (id, updatedMovie) => {
    const durationForApi = updatedMovie.duration
      ? updatedMovie.duration.split(':').length === 2
        ? `${updatedMovie.duration}:00`
        : updatedMovie.duration
      : '00:00:00'

    const payload = {
      idfilm: id,
      filmName: updatedMovie.name,
      year: updatedMovie.year,
      duration: durationForApi,
      imdbID: updatedMovie.imdbID || '',
      countryIds: updatedMovie.countries || [],
      genreIds: updatedMovie.genres || [],
      directedIds: updatedMovie.directors || [],
      actedIds: [],
    }

    const response = await fetch(`${API_BASE_URL}/Film/updateFilm`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (!response.ok) throw new Error(`updateFilm failed: ${response.status}`)

    set((state) => ({
      movies: state.movies.map((m) => (m.id === id ? { ...m, ...updatedMovie } : m)),
    }))
  },

  deleteMovie: (id) =>
    set((state) => ({
      movies: state.movies.filter((m) => m.id !== id),
    })),

  addDirector: async (name, metadata, countryIds) => {
    // Split "Apellido, Nombre" back into parts for the API
    const parts = name.split(',').map((s) => s.trim())
    const lastName = parts[0] || name
    const firstName = parts[1] || ''

    try {
      const payload: Record<string, any> = { name: firstName, lastName }
      if (countryIds && countryIds.length > 0) {
        payload.idcountries = countryIds
      }

      const response = await fetch(`${API_BASE_URL}/person/addPerson`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) throw new Error(`addPerson failed: ${response.status}`)

      const created = await response.json()
      const newId: number = created.idpersona || created.idPersona || created.id || 0

      set((state) => ({
        directors: [...state.directors, name].sort(),
        directorIds: { ...state.directorIds, [name]: newId },
        directorById: { ...state.directorById, [newId]: name },
        directorMetadata: { ...state.directorMetadata, [name]: metadata || {} },
      }))
    } catch (error) {
      console.error('Error adding director:', error)
      throw error  // Re-throw so AdminPage can show the Snackbar
    }
  },

  updateDirector: async (oldName, newName, metadata, countryIds) => {
    // Split "Apellido, Nombre" → lastName, firstName for the API
    const parts = newName.split(',').map((s) => s.trim())
    const lastName = parts[0] || newName
    const firstName = parts[1] || ''

    const id = get().directorIds[oldName] || 0
    if (id === 0) throw new Error('Director ID not found')

    const payload: Record<string, any> = { idpersona: id, name: firstName, lastName }
    if (countryIds && countryIds.length > 0) {
      payload.idcountries = countryIds
    }

    const response = await fetch(`${API_BASE_URL}/person/UpdatePerson`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (!response.ok) throw new Error(`UpdatePerson failed: ${response.status}`)

    set((state) => {
      const newMeta = { ...state.directorMetadata }
      newMeta[newName] = metadata || newMeta[oldName] || {}
      if (oldName !== newName) delete newMeta[oldName]

      const newDirectorIds = { ...state.directorIds }
      newDirectorIds[newName] = id
      if (oldName !== newName) delete newDirectorIds[oldName]

      const newDirectorById = { ...state.directorById, [id]: newName }

      return {
        directors: state.directors.map((d) => (d === oldName ? newName : d)).sort(),
        directorMetadata: newMeta,
        directorIds: newDirectorIds,
        directorById: newDirectorById,
      }
    })
  },

  deleteDirector: (name) =>
    set((state) => {
      const newMeta = { ...state.directorMetadata }
      delete newMeta[name]
      return {
        directors: state.directors.filter((d) => d !== name),
        directorMetadata: newMeta,
      }
    }),

  addGenre: async (name) => {
    try {
      const response = await fetch(`${API_BASE_URL}/Genre/addGenre`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: name }),
      })
      if (!response.ok) throw new Error(`addGenre failed: ${response.status}`)
      const created = await response.json()
      const newId: number = created.idgenre || created.id || 0
      set((state) => ({
        genres: [...state.genres, name].sort(),
        genreIds: { ...state.genreIds, [name]: newId },
        genreById: { ...state.genreById, [newId]: name },
      }))
    } catch (error) {
      console.error('Error adding genre:', error)
      throw error
    }
  },

  updateGenre: async (oldName, newName) => {
    const id = get().genreIds[oldName] || 0
    if (id === 0) throw new Error('Genre ID not found')
    try {
      const response = await fetch(`${API_BASE_URL}/Genre/updateGenre`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idgenre: id, description: newName }),
      })
      if (!response.ok) throw new Error(`updateGenre failed: ${response.status}`)
      set((state) => ({
        genres: state.genres.map((g) => (g === oldName ? newName : g)).sort(),
        genreIds: { ...state.genreIds, [newName]: id },
        genreById: { ...state.genreById, [id]: newName },
      }))
    } catch (error) {
      console.error('Error updating genre:', error)
      throw error
    }
  },

  deleteGenre: (name) =>
    set((state) => ({
      genres: state.genres.filter((g) => g !== name),
    })),

  addCountry: async (name, metadata) => {
    const continentId = metadata?.continent ? continentToId[metadata.continent] || 0 : 0
    try {
      const response = await fetch(`${API_BASE_URL}/Country/addCountry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          countryName: name,
          idcontinent: continentId,
          isoCode: metadata?.isoCode || '',
        }),
      })
      if (!response.ok) throw new Error(`addCountry failed: ${response.status}`)
      const created = await response.json()
      const newId: number = created.idcountry || created.id || 0
      set((state) => ({
        countries: [...state.countries, name].sort(),
        countryIds: { ...state.countryIds, [name]: newId },
        countryById: { ...state.countryById, [newId]: name },
        countryMetadata: { ...state.countryMetadata, [name]: metadata || {} },
        countryISOById: { ...state.countryISOById, [newId]: metadata?.isoCode || '' },
      }))
    } catch (error) {
      console.error('Error adding country:', error)
      throw error
    }
  },

  updateCountry: async (oldName, newName, metadata) => {
    const id = get().countryIds[oldName] || 0
    if (id === 0) throw new Error('Country ID not found')
    const continentId = metadata?.continent ? continentToId[metadata.continent] || 0 : 0
    try {
      const response = await fetch(`${API_BASE_URL}/Country/updateCountry`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idcountry: id,
          countryName: newName,
          idcontinent: continentId,
          isoCode: metadata?.isoCode || '',
        }),
      })
      if (!response.ok) throw new Error(`updateCountry failed: ${response.status}`)
      set((state) => {
        const newMeta = { ...state.countryMetadata }
        newMeta[newName] = metadata || newMeta[oldName] || {}
        if (oldName !== newName) delete newMeta[oldName]
        const newCountryIds = { ...state.countryIds }
        newCountryIds[newName] = id
        if (oldName !== newName) delete newCountryIds[oldName]
        const newCountryById = { ...state.countryById, [id]: newName }
        const newCountryISOById = { ...state.countryISOById, [id]: metadata?.isoCode || state.countryISOById[id] || '' }
        return {
          countries: state.countries.map((c) => (c === oldName ? newName : c)).sort(),
          countryMetadata: newMeta,
          countryIds: newCountryIds,
          countryById: newCountryById,
          countryISOById: newCountryISOById,
        }
      })
    } catch (error) {
      console.error('Error updating country:', error)
      throw error
    }
  },

  deleteCountry: (name) =>
    set((state) => {
      const newMeta = { ...state.countryMetadata }
      delete newMeta[name]
      return {
        countries: state.countries.filter((c) => c !== name),
        countryMetadata: newMeta,
      }
    }),

  getFilteredMovies: () => {
    const { movies, filters } = get()
    const norm = (s: string) =>
      s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

    return movies.filter((movie) => {
      const matchesName = !filters.name || norm(movie.name).includes(norm(filters.name))
      const matchesId = filters.id === null || movie.id === filters.id
      const matchesCountry = filters.country === null || movie.countries.includes(filters.country)
      const matchesDirector = filters.director === null || movie.directors.includes(filters.director)
      const matchesGenre = !filters.genre || filters.genre.length === 0 ||
        (filters.genreMatchMode === 'and'
          ? filters.genre.every(g => movie.genres.includes(g))
          : filters.genre.some(g => movie.genres.includes(g)))
      const matchesDuration = !filters.maxDuration || movie.duration <= filters.maxDuration

      return matchesName && matchesId && matchesCountry && matchesDirector && matchesGenre && matchesDuration
    })
  },
}))

export default useMovieStore
