import { books } from "../data/parsedBooks.js";

// Co-authored books list their authors as "A and B", "A & B" or "A, B".
const AUTHOR_SEPARATOR = /(\s+and\s+|\s*&\s*|\s*,\s*)/;

// Split an author string into names and the separators between them, so the
// drawer can make each name its own button and keep "and"/"," as plain text.
export function splitAuthors(author) {
  return (author || "")
    .split(AUTHOR_SEPARATOR)
    .map((part, i) => ({ text: part, isName: i % 2 === 0 }))
    .filter((part) => part.text.trim());
}

// One key per person: ignores case, accents and punctuation, so
// "Henry A Kissinger" and "Henry A. Kissinger" are the same author.
export function authorKey(name) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
}

const booksByAuthor = new Map();
for (const book of books) {
  for (const part of splitAuthors(book.author)) {
    if (!part.isName) continue;
    const key = authorKey(part.text);
    if (!booksByAuthor.has(key)) booksByAuthor.set(key, []);
    booksByAuthor.get(key).push(book);
  }
}

// Every book on the shelf by this author, co-authored ones included.
export function getBooksByAuthor(name) {
  return booksByAuthor.get(authorKey(name)) ?? [];
}
