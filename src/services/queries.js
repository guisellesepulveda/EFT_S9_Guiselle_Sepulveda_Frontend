/** Documentos GraphQL de la app. Cada uno declara operationName para identificarlo en Network y en MSW. */
const BOOK_FIELDS = `
  id
  title
  author
  isbn
  year
  totalCopies
  borrowedCopies
  availableCopies
  genre { id name }
  currentBorrowers { id name loanDate dueDate }
`;

export const BOOKS_BY_GENRE_QUERY = `
  query BooksByGenre($genre: String!, $limit: Int = 10) {
    booksByGenre(genre: $genre, limit: $limit) {
      genre { id name }
      total
      limit
      books { ${BOOK_FIELDS} }
    }
  }
`;

export const BOOK_QUERY = `
  query Book($id: ID!) {
    book(id: $id) { ${BOOK_FIELDS} }
  }
`;
