import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useDebounce } from './hooks/useDebounce';
import { Box, useDisclosure } from '@chakra-ui/react';
import Header from './components/Header';
import BookOfTheDay from './components/BookOfTheDay';
import Controls from './components/Controls';
import BookGrid from './components/BookGrid';
import BookDetailDrawer from './components/BookDetailDrawer';
import BookRouletteModal from './components/BookRouletteModal';
import AskDrawer from './components/AskDrawer';
import NewspaperBackground from './components/NewspaperBackground';
import NoResults from './components/NoResults';
import BackToTop from './components/BackToTop';
import BooksTableModal from './components/BooksTableModal';
import NowReadingTag from './components/NowReadingTag';
import {
  books as initialBooks,
  categories,
  recommenders,
} from './data/parsedBooks';
import { downloadBooksCsv, slugify } from './utils/exportCsv';
import { ASK_ENABLED } from './utils/askConfig';
import { scrollToTop } from './utils/smoothScroll';

// Same matching rules as the search box: word-start match on the main fields.
function matchesSearch(book, wordBoundaryRegex) {
  return (
    wordBoundaryRegex.test(book.title) ||
    wordBoundaryRegex.test(book.author) ||
    wordBoundaryRegex.test(book.category) ||
    wordBoundaryRegex.test(book.summary) ||
    (book.oneLiner && wordBoundaryRegex.test(book.oneLiner)) ||
    (book.recommender && wordBoundaryRegex.test(book.recommender)) ||
    (book.recommendationNote && wordBoundaryRegex.test(book.recommendationNote)) ||
    book.tags.some((tag) => wordBoundaryRegex.test(tag))
  );
}

function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedRecommender, setSelectedRecommender] = useState('');
  const [booksList, setBooksList] = useState(initialBooks);
  const [shuffleCount, setShuffleCount] = useState(0);
  const [selectedBook, setSelectedBook] = useState(null);

  // Drawer disclosure for full book details
  const { isOpen, onOpen, onClose } = useDisclosure();
  // Ask AI drawer disclosure
  const {
    isOpen: isAskOpen,
    onOpen: onOpenAsk,
    onClose: onCloseAsk,
  } = useDisclosure();
  // Roulette modal disclosure
  const {
    isOpen: isRouletteOpen,
    onOpen: onOpenRoulette,
    onClose: onCloseRoulette,
  } = useDisclosure();
  const [rouletteSession, setRouletteSession] = useState(0);

  const handleOpenRoulette = useCallback(() => {
    setRouletteSession((prev) => prev + 1);
    onOpenRoulette();
  }, [onOpenRoulette]);

  const debouncedSearchQuery = useDebounce(searchQuery, 150);
  const isSearchSettling = searchQuery !== debouncedSearchQuery;

  const handleBookSelect = useCallback(
    (book) => {
      setSelectedBook(book);
      onOpen();
    },
    [onOpen],
  );

  const handleShuffle = useCallback(() => {
    setBooksList((prev) => {
      const shuffled = [...prev];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled;
    });
    setShuffleCount((prev) => prev + 1);
    // Reset filters
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedRecommender('');
  }, []);

  // Compute filtered books, plus how many would match the search with no
  // category/recommender filter (shown on the "no results" screen).
  const { filteredBooks, searchMatchesAnywhere } = useMemo(() => {
    let result = booksList;

    if (selectedCategory) {
      result = result.filter((book) => book.category === selectedCategory);
    }
    if (selectedRecommender) {
      result = result.filter((book) => book.recommenderList.includes(selectedRecommender));
    }

    let anywhere = 0;
    if (debouncedSearchQuery) {
      const escapedQuery = debouncedSearchQuery.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const wordBoundaryRegex = new RegExp(`\\b${escapedQuery}`, 'i');
      result = result.filter((book) => matchesSearch(book, wordBoundaryRegex));
      if (result.length === 0 && (selectedCategory || selectedRecommender)) {
        anywhere = booksList.filter((book) => matchesSearch(book, wordBoundaryRegex)).length;
      }
    }

    return { filteredBooks: result, searchMatchesAnywhere: anywhere };
  }, [booksList, debouncedSearchQuery, selectedCategory, selectedRecommender]);

  // CSV export: the books currently shown (category, People's Picks and search
  // combined), or the whole collection in its original order.
  const handleExportView = useCallback(() => {
    const parts = [selectedCategory, selectedRecommender, debouncedSearchQuery]
      .filter(Boolean)
      .map(slugify)
      .filter(Boolean);
    downloadBooksCsv(filteredBooks, ['books', ...parts].join('-'));
  }, [filteredBooks, selectedCategory, selectedRecommender, debouncedSearchQuery]);
  const handleExportAll = useCallback(() => downloadBooksCsv(initialBooks, 'books-all'), []);

  // "View as table" in the Export menu: the same CSV, shown as a dataframe-style
  // table. It shows the books on screen, or the whole collection when unfiltered.
  const isFiltered = Boolean(selectedCategory || selectedRecommender || debouncedSearchQuery);
  const { isOpen: isTableOpen, onOpen: onOpenTable, onClose: onCloseTable } = useDisclosure();
  const [tableView, setTableView] = useState(null);
  const handleViewTable = useCallback(() => {
    setTableView(
      isFiltered
        ? {
            books: filteredBooks,
            title: 'Shown books',
            fileName: ['books', selectedCategory, selectedRecommender, debouncedSearchQuery]
              .filter(Boolean)
              .map(slugify)
              .filter(Boolean)
              .join('-'),
          }
        : { books: initialBooks, title: 'All books', fileName: 'books-all' },
    );
    onOpenTable();
  }, [isFiltered, filteredBooks, selectedCategory, selectedRecommender, debouncedSearchQuery, onOpenTable]);

  // "Ask the Library about …" from the no-results screen: open Ask and run the query.
  const [askRequest, setAskRequest] = useState(null);
  const handleAskAbout = useCallback(
    (question) => {
      setAskRequest({ question, id: Date.now() });
      onOpenAsk();
    },
    [onOpenAsk],
  );

  // Clicking the "Book Collection" title: back to the landing page — no search or
  // filters, the original book order, scrolled to the top.
  const resetAtRef = useRef(0);
  const handleReset = useCallback(() => {
    resetAtRef.current = Date.now();
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedRecommender('');
    setBooksList(initialBooks);
    document.activeElement?.blur?.();
    scrollToTop(0);
  }, []);

  const clearFilters = useCallback(() => {
    setSelectedCategory('');
    setSelectedRecommender('');
  }, []);
  const clearAll = useCallback(() => {
    setSearchQuery('');
    clearFilters();
  }, [clearFilters]);

  const emptyState = useMemo(
    () => (
      <NoResults
        query={debouncedSearchQuery}
        category={selectedCategory}
        recommender={selectedRecommender}
        matchesAnywhere={searchMatchesAnywhere}
        onClearSearch={() => setSearchQuery('')}
        onClearFilters={clearFilters}
        onClearAll={clearAll}
        onAsk={ASK_ENABLED ? handleAskAbout : undefined}
      />
    ),
    [debouncedSearchQuery, selectedCategory, selectedRecommender, searchMatchesAnywhere, clearFilters, clearAll, handleAskAbout],
  );

  // Once the page's own search box has scrolled away, the header shows a compact one.
  const controlsRef = useRef(null);
  const gridRef = useRef(null);
  const [controlsInView, setControlsInView] = useState(true);
  useEffect(() => {
    const el = controlsRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Typing in the header search can shorten the list until the page's own search
        // box is back in view: hand the cursor over to it (the header box then hides),
        // so there's only ever one search box on screen.
        if (entry.isIntersecting && document.activeElement?.getAttribute('aria-label') === 'Search books') {
          const input = el.querySelector('input');
          if (input) {
            input.focus({ preventScroll: true });
            input.setSelectionRange(input.value.length, input.value.length);
          }
        }
        setControlsInView(entry.isIntersecting);
      },
      { rootMargin: '-72px 0px 0px 0px' }, // below the sticky header
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // A new search or filter while scrolled deep into the list: bring the start of the
  // results up under the header, so the reader sees what changed.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    // A reset scrolls to the very top itself; don't pull it back to the grid.
    if (Date.now() - resetAtRef.current < 1000) return;
    const grid = gridRef.current;
    if (!grid) return;
    const headerHeight = document.querySelector('header')?.offsetHeight ?? 64;
    const gridTop = grid.getBoundingClientRect().top + window.scrollY - headerHeight;
    if (window.scrollY > gridTop) {
      scrollToTop(gridTop);
    }
  }, [debouncedSearchQuery, selectedCategory, selectedRecommender]);

  return (
    <Box minH='100vh' position='relative' transition='colors 0.3s'>
      <NewspaperBackground />
      <Box position='relative' zIndex={1}>
        <Header
          bookCount={filteredBooks.length}
          showSearch={!controlsInView}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onReset={handleReset}
        />
        <NowReadingTag onBookSelect={handleBookSelect} />
        <BookOfTheDay />
        <Box pt={8}>
          <Box ref={controlsRef}>
          <Controls
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            selectedRecommender={selectedRecommender}
            setSelectedRecommender={setSelectedRecommender}
            categories={categories}
            recommenders={recommenders}
            resultCount={filteredBooks.length}
            totalCount={booksList.length}
            isSearchSettling={isSearchSettling}
            onShuffle={handleShuffle}
            onRoulette={handleOpenRoulette}
            onAsk={ASK_ENABLED ? onOpenAsk : undefined}
            isFiltered={isFiltered}
            onExportView={handleExportView}
            onExportAll={handleExportAll}
            onViewTable={handleViewTable}
          />
          </Box>
          <Box ref={gridRef}>
          <BookGrid
            books={filteredBooks}
            searchQuery={debouncedSearchQuery}
            shuffleCount={shuffleCount}
            isFiltering={isSearchSettling}
            onBookSelect={handleBookSelect}
            emptyState={emptyState}
          />
          </Box>
        </Box>
      </Box>
      <BackToTop visible={!controlsInView} />
      <BookDetailDrawer book={selectedBook} isOpen={isOpen} onClose={onClose} />
      {tableView && (
        <BooksTableModal
          isOpen={isTableOpen}
          onClose={onCloseTable}
          books={tableView.books}
          title={tableView.title}
          fileName={tableView.fileName}
          onBookSelect={handleBookSelect}
        />
      )}
      <BookRouletteModal
        key={rouletteSession}
        isOpen={isRouletteOpen}
        onClose={onCloseRoulette}
        books={filteredBooks}
        onBookSelect={handleBookSelect}
      />
      {ASK_ENABLED && (
        <AskDrawer
          isOpen={isAskOpen}
          onClose={onCloseAsk}
          books={booksList}
          onSelectBook={handleBookSelect}
          request={askRequest}
        />
      )}
    </Box>
  );
}

export default App;
