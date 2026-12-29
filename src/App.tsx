import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AppThemeProvider from '@/theme/ThemeProvider'
import MainLayout from '@/layout/MainLayout'
import HomePage from '@/pages/HomePage'
import CountryPage from '@/pages/CountryPage'
import CountriesListPage from '@/pages/CountriesListPage'
import DirectorPage from '@/pages/DirectorPage'
import DirectorsListPage from '@/pages/DirectorsListPage'
import GenrePage from '@/pages/GenrePage'
import GenresListPage from '@/pages/GenresListPage'
import BooksPage from '@/pages/BooksPage'
import BookAuthorsListPage from '@/pages/BookAuthorsListPage'
import BookAuthorPage from '@/pages/BookAuthorPage'
import BookGenresListPage from '@/pages/BookGenresListPage'
import BookGenrePage from '@/pages/BookGenrePage'
import BookCountriesListPage from '@/pages/BookCountriesListPage'
import BookCountryPage from '@/pages/BookCountryPage'
import AdminPage from '@/pages/AdminPage'
import LoginPage from '@/pages/LoginPage'
import useAuthStore from '@/store/useAuthStore'
import useMovieStore from '@/store/useMovieStore'
import useBookStore from '@/store/useBookStore'

export default function App() {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn)
  const fetchInitialData = useMovieStore((s) => s.fetchInitialData)
  const fetchBooksData = useBookStore((s) => s.fetchBooksData)

  useEffect(() => {
    fetchInitialData()
    fetchBooksData()
  }, [fetchInitialData, fetchBooksData])

  return (
    <BrowserRouter>
      <AppThemeProvider>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Navigate to="/films" replace />} />
            <Route path="/films" element={<HomePage />} />
            <Route path="/countries" element={<CountriesListPage />} />
            <Route path="/country/:id" element={<CountryPage />} />
            <Route path="/directors" element={<DirectorsListPage />} />
            <Route path="/director/:id" element={<DirectorPage />} />
            <Route path="/genres" element={<GenresListPage />} />
            <Route path="/genre/:id" element={<GenrePage />} />

            <Route path="/books" element={<BooksPage />} />
            <Route path="/books/authors" element={<BookAuthorsListPage />} />
            <Route path="/books/author/:id" element={<BookAuthorPage />} />
            <Route path="/books/genres" element={<BookGenresListPage />} />
            <Route path="/books/genre/:id" element={<BookGenrePage />} />
            <Route path="/books/countries" element={<BookCountriesListPage />} />
            <Route path="/books/country/:id" element={<BookCountryPage />} />

            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/admin"
              element={isLoggedIn ? <AdminPage /> : <Navigate to="/login" />}
            />
          </Route>
        </Routes>
      </AppThemeProvider>
    </BrowserRouter>
  )
}
