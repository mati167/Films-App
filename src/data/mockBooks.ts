import type { Book } from '@/types/book'

export interface MockCountry {
  id: number
  name: string
  isoCode: string
  continent: string
}

export interface MockAuthor {
  id: number
  name: string
  countryIds: number[]
}

export interface MockGenre {
  id: number
  name: string
}

export const MOCK_BOOK_COUNTRIES: MockCountry[] = [
  { id: 1, name: 'Argentina', isoCode: 'AR', continent: 'America' },
  { id: 2, name: 'Colombia', isoCode: 'CO', continent: 'America' },
  { id: 3, name: 'Japón', isoCode: 'JP', continent: 'Asia' },
  { id: 4, name: 'Reino Unido', isoCode: 'GB', continent: 'Europa' },
  { id: 5, name: 'Estados Unidos', isoCode: 'US', continent: 'America' },
  { id: 6, name: 'Francia', isoCode: 'FR', continent: 'Europa' },
  { id: 7, name: 'España', isoCode: 'ES', continent: 'Europa' },
  { id: 8, name: 'Italia', isoCode: 'IT', continent: 'Europa' },
  { id: 9, name: 'Polonia', isoCode: 'PL', continent: 'Europa' },
  { id: 10, name: 'Rusia', isoCode: 'RU', continent: 'Europa' },
]

export const MOCK_BOOK_AUTHORS: MockAuthor[] = [
  { id: 1, name: 'Borges, Jorge Luis', countryIds: [1] },
  { id: 2, name: 'Cortázar, Julio', countryIds: [1, 6] },
  { id: 3, name: 'García Márquez, Gabriel', countryIds: [2] },
  { id: 4, name: 'Murakami, Haruki', countryIds: [3] },
  { id: 5, name: 'Orwell, George', countryIds: [4] },
  { id: 6, name: 'Herbert, Frank', countryIds: [5] },
  { id: 7, name: 'Camus, Albert', countryIds: [6] },
  { id: 8, name: 'Ruiz Zafón, Carlos', countryIds: [7] },
  { id: 9, name: 'Eco, Umberto', countryIds: [8] },
  { id: 10, name: 'Lem, Stanisław', countryIds: [9] },
  { id: 11, name: 'Dostoievski, Fiódor', countryIds: [10] },
  { id: 12, name: 'Asimov, Isaac', countryIds: [5, 10] },
]

export const MOCK_BOOK_GENRES: MockGenre[] = [
  { id: 1, name: 'Ficción' },
  { id: 2, name: 'Ciencia ficción' },
  { id: 3, name: 'Realismo mágico' },
  { id: 4, name: 'Distopía' },
  { id: 5, name: 'Misterio' },
  { id: 6, name: 'Cuento' },
  { id: 7, name: 'Filosofía' },
  { id: 8, name: 'Clásico' },
  { id: 9, name: 'Novela histórica' },
  { id: 10, name: 'Política' },
]

export const MOCK_BOOKS: Book[] = [
  {
    id: 1,
    name: 'Ficciones',
    year: 1944,
    authors: [1],
    pages: 224,
    countries: [1],
    genres: [1, 6, 7],
    editorial: 'Sur',
    isbn: '978-950-03-9902-7',
    synopsis: 'Colección fundamental de relatos sobre laberintos, bibliotecas infinitas, espejos y el tiempo circular.',
  },
  {
    id: 2,
    name: 'Rayuela',
    year: 1963,
    authors: [2],
    pages: 736,
    countries: [1, 6],
    genres: [1, 7, 8],
    editorial: 'Sudamericana',
    isbn: '978-84-204-7189-1',
    synopsis: 'Novela experimental que puede leerse en orden lineal o siguiendo un tablero de dirección entre París y Buenos Aires.',
  },
  {
    id: 3,
    name: 'Cien años de soledad',
    year: 1967,
    authors: [3],
    pages: 496,
    countries: [2],
    genres: [1, 3, 8],
    editorial: 'Sudamericana',
    isbn: '978-0-06-088328-7',
    synopsis: 'La saga de siete generaciones de la familia Buendía en el pueblo ficticio de Macondo.',
  },
  {
    id: 4,
    name: 'Kafka en la orilla',
    year: 2002,
    authors: [4],
    pages: 576,
    countries: [3],
    genres: [1, 3, 5],
    editorial: 'Tusquets',
    isbn: '978-84-8383-502-0',
    synopsis: 'Dos historias paralelas unidas por lo onírico: un adolescente que huye de una profecía y un anciano que habla con gatos.',
  },
  {
    id: 5,
    name: '1984',
    year: 1949,
    authors: [5],
    pages: 328,
    countries: [4],
    genres: [4, 10, 8],
    editorial: 'Secker & Warburg',
    isbn: '978-0-452-28423-4',
    synopsis: 'Un mundo totalitario bajo la vigilancia constante del Gran Hermano y la manipulación de la verdad.',
  },
  {
    id: 6,
    name: 'Dune',
    year: 1965,
    authors: [6],
    pages: 688,
    countries: [5],
    genres: [2, 10, 1],
    editorial: 'Chilton Books',
    isbn: '978-0-441-17271-9',
    synopsis: 'En el desértico planeta Arrakis se libra una lucha política, religiosa y ecológica por el control de la especia.',
  },
  {
    id: 7,
    name: 'El extranjero',
    year: 1942,
    authors: [7],
    pages: 159,
    countries: [6],
    genres: [1, 7, 8],
    editorial: 'Gallimard',
    isbn: '978-2-07-036002-4',
    synopsis: 'Meursault enfrenta un proceso judicial y el absurdo de la existencia tras un crimen bajo el sol de Argel.',
  },
  {
    id: 8,
    name: 'La sombra del viento',
    year: 2001,
    authors: [8],
    pages: 565,
    countries: [7],
    genres: [5, 9, 1],
    editorial: 'Planeta',
    isbn: '978-84-08-04364-5',
    synopsis: 'En la Barcelona de posguerra, un joven descubre un libro maldito en el Cementerio de los Libros Olvidados.',
  },
  {
    id: 9,
    name: 'El nombre de la rosa',
    year: 1980,
    authors: [9],
    pages: 512,
    countries: [8],
    genres: [5, 9, 7],
    editorial: 'Bompiani',
    isbn: '978-84-9759-258-1',
    synopsis: 'Un fraile franciscano investiga una serie de misteriosas muertes en una abadía medieval italiana en 1327.',
  },
  {
    id: 10,
    name: 'Solaris',
    year: 1961,
    authors: [10],
    pages: 294,
    countries: [9],
    genres: [2, 5, 7],
    editorial: 'MON',
    isbn: '978-0-15-602760-1',
    synopsis: 'Los científicos de una estación orbital intentan comprender un océano pensante que materializa sus recuerdos.',
  },
  {
    id: 11,
    name: 'Crimen y castigo',
    year: 1866,
    authors: [11],
    pages: 671,
    countries: [10],
    genres: [1, 7, 8],
    editorial: 'El Mensajero Ruso',
    isbn: '978-84-206-7420-9',
    synopsis: 'El tormento psicológico y moral de un estudiante empobrecido en San Petersburgo tras cometer un asesinato.',
  },
  {
    id: 12,
    name: 'Fundación',
    year: 1951,
    authors: [12],
    pages: 255,
    countries: [5],
    genres: [2, 10, 8],
    editorial: 'Gnome Press',
    isbn: '978-0-553-29335-7',
    synopsis: 'Un matemático predice la caída del Imperio Galáctico y crea una enciclopedia para acortar la era oscura.',
  },
]
