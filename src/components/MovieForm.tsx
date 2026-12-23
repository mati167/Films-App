import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Autocomplete from '@mui/material/Autocomplete'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import useMovieStore from '@/store/useMovieStore'
import type { Movie } from '@/types/movie'
import DurationInput from '@/components/DurationInput'

interface MovieFormProps {
    initialData?: Partial<Movie>
    onSubmit: (data: Omit<Movie, 'id'>) => void
    onCancel: () => void
    submitLabel?: string
    isSubmitting?: boolean
}

export default function MovieForm({ initialData, onSubmit, onCancel, submitLabel = 'Guardar', isSubmitting = false }: MovieFormProps) {
    const { directors, genres, countries, directorIds, genreIds, countryIds, directorById, genreById, countryById } = useMovieStore()

    // Build option lists
    const directorOptions = directors.map((name) => ({ id: directorIds[name], label: name }))
    const genreOptions = genres.map((name) => ({ id: genreIds[name], label: name }))
    const countryOptions = countries.map((name) => ({ id: countryIds[name], label: name }))

    const [formData, setFormData] = useState<Omit<Movie, 'id'>>({
        name: initialData?.name || '',
        year: initialData?.year || new Date().getFullYear(),
        directors: initialData?.directors || [],
        duration: initialData?.duration || '00:00:00',
        countries: initialData?.countries || [],
        genres: initialData?.genres || [],
        imdbUrl: initialData?.imdbUrl || '',
        letterboxdUrl: initialData?.letterboxdUrl || '',
        rottenTomatoesUrl: initialData?.rottenTomatoesUrl || '',
        imdbID: initialData?.imdbID || '',
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (isSubmitting) return
        onSubmit(formData)
    }

    const selectedDirectors = directorOptions.filter((o) => formData.directors.includes(o.id))
    const selectedGenres = genreOptions.filter((o) => formData.genres.includes(o.id))
    const selectedCountries = countryOptions.filter((o) => formData.countries.includes(o.id))

    return (
        <form onSubmit={handleSubmit}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
                <TextField
                    label="Nombre"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    fullWidth
                    required
                    disabled={isSubmitting}
                />
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <TextField
                        label="Año"
                        type="number"
                        value={formData.year}
                        onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) || 0 })}
                        fullWidth
                        required
                        disabled={isSubmitting}
                    />
                <DurationInput
                    value={formData.duration}
                    onChange={(v) => setFormData({ ...formData, duration: v })}
                    label="Duración"
                    required
                    disabled={isSubmitting}
                />
                </Box>

                <Autocomplete
                    multiple
                    disabled={isSubmitting}
                    options={directorOptions}
                    value={selectedDirectors}
                    getOptionLabel={(o) => o.label}
                    isOptionEqualToValue={(a, b) => a.id === b.id}
                    onChange={(_, v) => setFormData({ ...formData, directors: v.map((o) => o.id) })}
                    renderInput={(params) => <TextField {...params} label="Directores" placeholder="Seleccionar..." />}
                    renderTags={(value, getTagProps) =>
                        value.map((option, index) => {
                            const { key, ...tagProps } = getTagProps({ index })
                            return (
                                <Chip key={key} variant="outlined" label={option.label} {...tagProps} size="small" />
                            )
                        })
                    }
                />

                <Autocomplete
                    multiple
                    disabled={isSubmitting}
                    options={genreOptions}
                    value={selectedGenres}
                    getOptionLabel={(o) => o.label}
                    isOptionEqualToValue={(a, b) => a.id === b.id}
                    onChange={(_, v) => setFormData({ ...formData, genres: v.map((o) => o.id) })}
                    renderInput={(params) => <TextField {...params} label="Géneros" placeholder="Seleccionar..." />}
                    renderTags={(value, getTagProps) =>
                        value.map((option, index) => {
                            const { key, ...tagProps } = getTagProps({ index })
                            return (
                                <Chip key={key} variant="outlined" label={option.label} {...tagProps} size="small" />
                            )
                        })
                    }
                />

                <Autocomplete
                    multiple
                    disabled={isSubmitting}
                    options={countryOptions}
                    value={selectedCountries}
                    getOptionLabel={(o) => o.label}
                    isOptionEqualToValue={(a, b) => a.id === b.id}
                    onChange={(_, v) => setFormData({ ...formData, countries: v.map((o) => o.id) })}
                    renderInput={(params) => <TextField {...params} label="Países" placeholder="Seleccionar..." />}
                    renderTags={(value, getTagProps) =>
                        value.map((option, index) => {
                            const { key, ...tagProps } = getTagProps({ index })
                            return (
                                <Chip key={key} variant="outlined" label={option.label} {...tagProps} size="small" />
                            )
                        })
                    }
                />

                <TextField
                    label="IMDb ID (tt...)"
                    value={formData.imdbID}
                    onChange={(e) => setFormData({ ...formData, imdbID: e.target.value })}
                    fullWidth
                    disabled={isSubmitting}
                    placeholder="tt1234567"
                />
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 3 }}>
                <Button onClick={onCancel} disabled={isSubmitting}>Cancelar</Button>
                <Button
                    type="submit"
                    variant="contained"
                    disabled={isSubmitting}
                    startIcon={isSubmitting ? <CircularProgress size={18} color="inherit" /> : null}
                >
                    {isSubmitting ? (submitLabel === 'Actualizar' ? 'Actualizando...' : 'Guardando...') : submitLabel}
                </Button>
            </Box>
        </form>
    )
}
