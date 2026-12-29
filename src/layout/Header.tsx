import { useState } from 'react'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Drawer from '@mui/material/Drawer'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Divider from '@mui/material/Divider'
import useMediaQuery from '@mui/material/useMediaQuery'
import { alpha, useTheme } from '@mui/material/styles'
import MovieFilterIcon from '@mui/icons-material/MovieFilter'
import MenuBookIcon from '@mui/icons-material/MenuBook'
import LightModeIcon from '@mui/icons-material/LightMode'
import DarkModeIcon from '@mui/icons-material/DarkMode'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Button from '@mui/material/Button'
import MenuIcon from '@mui/icons-material/Menu'
import { useNavigate, useLocation } from 'react-router-dom'
import useThemeStore from '@/store/useThemeStore'
import useAuthStore from '@/store/useAuthStore'
import LoginIcon from '@mui/icons-material/Login'
import LogoutIcon from '@mui/icons-material/Logout'
import SettingsIcon from '@mui/icons-material/Settings'

export default function Header() {
  const navigate = useNavigate()
  const location = useLocation()
  const { mode, toggleMode } = useThemeStore()
  const { isLoggedIn, logout } = useAuthStore()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const [drawerOpen, setDrawerOpen] = useState(false)

  const isBooks = location.pathname.startsWith('/books')

  const brandName = isBooks ? 'BookVault' : 'CineVault'
  const brandGradient = isBooks
    ? 'linear-gradient(135deg, #1D4ED8 0%, #38BDF8 100%)'
    : 'linear-gradient(135deg, #E50914 0%, #FF3D47 100%)'
  const homePath = isBooks ? '/books' : '/films'

  const navItems = isBooks
    ? [
        { label: 'Libros', path: '/books' },
        { label: 'Generos', path: '/books/genres' },
        { label: 'Paises', path: '/books/countries' },
        { label: 'Autores', path: '/books/authors' },
      ]
    : [
        { label: 'Peliculas', path: '/films' },
        { label: 'Generos', path: '/genres' },
        { label: 'Paises', path: '/countries' },
        { label: 'Directores', path: '/directors' },
      ]

  const switchTarget = isBooks
    ? { label: 'Films', path: '/films', color: '#E50914', hoverBg: 'rgba(229, 9, 20, 0.1)', Icon: MovieFilterIcon }
    : { label: 'Books', path: '/books', color: '#38BDF8', hoverBg: 'rgba(14, 165, 233, 0.12)', Icon: MenuBookIcon }

  const handleNavigate = (path: string) => {
    navigate(path)
    setDrawerOpen(false)
  }

  const handleLogout = () => {
    logout()
    setDrawerOpen(false)
  }

  const BrandIcon = isBooks ? MenuBookIcon : MovieFilterIcon
  const SwitchIcon = switchTarget.Icon

  const drawerContent = (
    <Box sx={{ width: 280 }} role="presentation">
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <BrandIcon sx={{ color: 'primary.main', fontSize: 28 }} />
        <Typography
          variant="h6"
          sx={{
            fontWeight: 700,
            background: brandGradient,
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          {brandName}
        </Typography>
      </Box>
      <Divider />
      <List>
        {navItems.map((item) => (
          <ListItem key={item.path} disablePadding>
            <ListItemButton
              selected={location.pathname === item.path}
              onClick={() => handleNavigate(item.path)}
              sx={{
                '&.Mui-selected': {
                  backgroundColor: alpha(theme.palette.primary.main, 0.1),
                  '&:hover': { backgroundColor: alpha(theme.palette.primary.main, 0.16) },
                },
              }}
            >
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{ fontWeight: location.pathname === item.path ? 600 : 400 }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <Divider />
      <List>
        <ListItem disablePadding>
          <ListItemButton
            onClick={() => handleNavigate(switchTarget.path)}
            sx={{ '&:hover': { backgroundColor: switchTarget.hoverBg } }}
          >
            <SwitchIcon sx={{ mr: 2, color: switchTarget.color }} />
            <ListItemText
              primary={`Ir a ${switchTarget.label}`}
              primaryTypographyProps={{ fontWeight: 600, color: switchTarget.color }}
            />
          </ListItemButton>
        </ListItem>
      </List>
      <Divider />
      {isLoggedIn ? (
        <List>
          <ListItem disablePadding>
            <ListItemButton
              selected={location.pathname === '/admin'}
              onClick={() => handleNavigate('/admin')}
            >
              <SettingsIcon sx={{ mr: 2, color: 'text.secondary' }} />
              <ListItemText primary="Gestión" />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton onClick={handleLogout}>
              <LogoutIcon sx={{ mr: 2, color: 'error.main' }} />
              <ListItemText primary="Cerrar sesión" sx={{ color: 'error.main' }} />
            </ListItemButton>
          </ListItem>
        </List>
      ) : (
        <List>
          <ListItem disablePadding>
            <ListItemButton onClick={() => handleNavigate('/login')}>
              <LoginIcon sx={{ mr: 2, color: 'primary.main' }} />
              <ListItemText primary="Iniciar sesión" />
            </ListItemButton>
          </ListItem>
        </List>
      )}
    </Box>
  )

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          backgroundColor: 'background.paper',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Toolbar sx={{ minHeight: 64, px: { xs: 2, md: 4 } }}>
          {isMobile && (
            <IconButton
              edge="start"
              onClick={() => setDrawerOpen(true)}
              sx={{ mr: 2, color: 'text.secondary' }}
            >
              <MenuIcon />
            </IconButton>
          )}

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              cursor: 'pointer',
              '&:hover': { opacity: 0.85 },
              transition: 'opacity 0.2s',
            }}
            onClick={() => navigate(homePath)}
            role="button"
            tabIndex={0}
            aria-label="Ir al inicio"
          >
            <BrandIcon sx={{ color: 'primary.main', fontSize: 32 }} />
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                background: brandGradient,
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                letterSpacing: '-0.02em',
              }}
            >
              {brandName}
            </Typography>
          </Box>

          <Tooltip title={mode === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}>
            <IconButton
              onClick={toggleMode}
              sx={{ ml: 2, color: 'text.secondary' }}
              size="small"
            >
              {mode === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
            </IconButton>
          </Tooltip>

          {!isMobile && (
            <>
              <Box sx={{ flex: 1 }} />

              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                {navItems.map((item) => (
                  <Button
                    key={item.path}
                    variant={location.pathname === item.path ? 'contained' : 'text'}
                    color={location.pathname === item.path ? 'primary' : 'inherit'}
                    onClick={() => navigate(item.path)}
                    size="small"
                    sx={{
                      fontWeight: 600,
                      color: location.pathname === item.path ? 'white' : 'text.secondary',
                    }}
                  >
                    {item.label}
                  </Button>
                ))}

                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<SwitchIcon />}
                  onClick={() => navigate(switchTarget.path)}
                  sx={{
                    ml: 1,
                    fontWeight: 600,
                    color: switchTarget.color,
                    borderColor: switchTarget.color,
                    '&:hover': {
                      borderColor: switchTarget.color,
                      backgroundColor: switchTarget.hoverBg,
                    },
                  }}
                >
                  {switchTarget.label}
                </Button>

                <Box sx={{ ml: 1, display: 'flex', gap: 1 }}>
                  {isLoggedIn ? (
                    <>
                      <Button
                        variant={location.pathname === '/admin' ? 'contained' : 'outlined'}
                        color="secondary"
                        size="small"
                        startIcon={<SettingsIcon />}
                        onClick={() => navigate('/admin')}
                      >
                        Gestión
                      </Button>
                      <IconButton color="error" size="small" onClick={logout}>
                        <LogoutIcon />
                      </IconButton>
                    </>
                  ) : (
                    <Button
                      variant="outlined"
                      color="primary"
                      size="small"
                      startIcon={<LoginIcon />}
                      onClick={() => navigate('/login')}
                    >
                      Login
                    </Button>
                  )}
                </Box>
              </Box>
            </>
          )}
        </Toolbar>
      </AppBar>

      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        {drawerContent}
      </Drawer>
    </>
  )
}
