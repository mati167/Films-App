import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { useLocation } from 'react-router-dom'
import { getTheme } from './theme'
import useThemeStore from '@/store/useThemeStore'
import { useMemo } from 'react'

interface AppThemeProviderProps {
  children: React.ReactNode
}

export default function AppThemeProvider({ children }: AppThemeProviderProps) {
  const mode = useThemeStore((state) => state.mode)
  const location = useLocation()
  const section = location.pathname.startsWith('/books') ? 'books' : 'films'
  const theme = useMemo(() => getTheme(mode, section), [mode, section])

  return (
    <MuiThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </MuiThemeProvider>
  )
}
