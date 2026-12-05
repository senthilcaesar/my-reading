import { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  Box,
  Button,
  Flex,
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  Link,
  Select,
  Text,
} from '@chakra-ui/react';
import { ArrowDown, ArrowUp, Download, Search, Table2, X } from 'lucide-react';
import { CSV_COLUMNS, downloadBooksCsv, slugify } from '../utils/exportCsv';

// Rows render in batches: a 1,000-row table at once makes the modal open slowly.
const PAGE_SIZE = 200;
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

// Fixed column widths, so long text wraps instead of stretching the table. The
// Description column stays narrow too: it shows 3 lines, and the full text is in
// the book's detail drawer (click the title).
const COLUMN_WIDTH = {
  Title: '220px',
  Author: '160px',
  Category: '140px',
  'Recommended by': '150px',
  Link: '200px',
  Description: '420px',
};

// Case- and accent-insensitive, so "raul" finds "Raúl".
const fold = (text) =>
  String(text ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const compare = (a, b) =>
  String(a ?? '').localeCompare(String(b ?? ''), undefined, { sensitivity: 'base', numeric: true });

// A small search box for one column (case- and accent-insensitive, see `fold`).
function ColumnSearch({ label, value, onChange }) {
  return (
    <InputGroup size="sm" w={{ base: 'full', sm: '240px', lg: '280px' }}>
      <InputLeftElement pointerEvents="none" color="textSecondary">
        <Search size={14} />
      </InputLeftElement>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={label}
        aria-label={label}
        borderRadius="lg"
        bg="surfaceHover"
        borderColor="borderPrimary"
        color="textPrimary"
        fontWeight="normal"
        _placeholder={{ color: 'textSecondary' }}
        _focusVisible={{ borderColor: 'accentPrimary', boxShadow: '0 0 0 1px var(--chakra-colors-accentPrimary)' }}
      />
      {value && (
        <InputRightElement>
          <Box
            as="button"
            type="button"
            aria-label={`Clear ${label.toLowerCase()}`}
            color="textSecondary"
            _hover={{ color: 'textPrimary' }}
            onClick={() => onChange('')}
          >
            <X size={14} />
          </Box>
        </InputRightElement>
      )}
    </InputGroup>
  );
}

/**
 * The export CSV shown as a dataframe-style table: a row index, the same columns
 * as the CSV, click a header to sort, Category and Recommended-by filters, Title and Author searches, and a "rows × columns"
 * shape line. Shown full screen.
 */
export default function BooksTableModal({ isOpen, onClose, books, title, fileName, onBookSelect }) {
  const [sort, setSort] = useState(null); // { col, dir: 1 | -1 }
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [authorQuery, setAuthorQuery] = useState('');
  const [titleQuery, setTitleQuery] = useState('');
  const [category, setCategory] = useState('');
  const [recommender, setRecommender] = useState('');

  // Categories present in this table, with how many books each has.
  const categoryOptions = useMemo(() => {
    const counts = new Map();
    for (const book of books) {
      if (book.category) counts.set(book.category, (counts.get(book.category) || 0) + 1);
    }
    return [...counts].sort(([a], [b]) => compare(a, b));
  }, [books]);

  // Recommenders present in this table. A book with several recommenders counts
  // under each name, as in the People's Picks filter.
  const recommenderOptions = useMemo(() => {
    const counts = new Map();
    for (const book of books) {
      for (const name of book.recommenderList || []) counts.set(name, (counts.get(name) || 0) + 1);
    }
    return [...counts].sort(([a], [b]) => compare(a, b));
  }, [books]);

  // Keep each book's original position as its index, like a dataframe.
  const rows = useMemo(() => {
    let indexed = books.map((book, index) => ({ book, index }));
    // Category, recommender, title and author filters combine: a row must match all of them.
    if (category) indexed = indexed.filter(({ book }) => book.category === category);
    if (recommender) indexed = indexed.filter(({ book }) => book.recommenderList?.includes(recommender));
    const t = fold(titleQuery.trim());
    const a = fold(authorQuery.trim());
    if (t) indexed = indexed.filter(({ book }) => fold(book.title).includes(t));
    if (a) indexed = indexed.filter(({ book }) => fold(book.author).includes(a));
    if (!sort) return indexed;
    const get = CSV_COLUMNS.find(([header]) => header === sort.col)[1];
    return [...indexed].sort((x, y) => compare(get(x.book), get(y.book)) * sort.dir);
  }, [books, sort, category, recommender, titleQuery, authorQuery]);

  const handleCategoryChange = (value) => {
    setCategory(value);
    setLimit(PAGE_SIZE);
  };
  const handleRecommenderChange = (value) => {
    setRecommender(value);
    setLimit(PAGE_SIZE);
  };
  const handleTitleChange = (value) => {
    setTitleQuery(value);
    setLimit(PAGE_SIZE);
  };
  const handleAuthorChange = (value) => {
    setAuthorQuery(value);
    setLimit(PAGE_SIZE);
  };

  // Download what the table shows (searches and sort order included).
  const handleDownload = () => {
    const t = slugify(titleQuery.trim());
    const a = slugify(authorQuery.trim());
    const c = slugify(category);
    const r = slugify(recommender);
    const name = [fileName, c && `category-${c}`, r && `recommended-by-${r}`, t && `title-${t}`, a && `author-${a}`]
      .filter(Boolean)
      .join('-');
    downloadBooksCsv(rows.map((r) => r.book), name);
  };

  const toggleSort = (col) =>
    setSort((s) => (s?.col !== col ? { col, dir: 1 } : s.dir === 1 ? { col, dir: -1 } : null));

  // Lock the page ourselves instead of using Chakra's scroll lock: Chakra's lock
  // blocks wheel and touch scrolling everywhere outside this modal, including the
  // book drawer opened on top of it from a title, which then couldn't scroll.
  useEffect(() => {
    if (!isOpen) return undefined;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = previous;
    };
  }, [isOpen]);

  const handleClose = () => {
    setSort(null);
    setLimit(PAGE_SIZE);
    setAuthorQuery('');
    setTitleQuery('');
    setCategory('');
    setRecommender('');
    onClose();
  };

  const headCell = {
    position: 'sticky',
    top: 0,
    bg: 'tableHeadBg',
    zIndex: 2,
    px: 3,
    py: 2,
    textAlign: 'left',
    fontWeight: 'semibold',
    fontSize: 'xs',
    color: 'textPrimary',
    borderBottomWidth: '2px',
    borderColor: 'borderPrimary',
    whiteSpace: 'nowrap',
  };
  const indexCell = {
    position: 'sticky',
    left: 0,
    bg: 'bg',
    fontFamily: MONO,
    fontSize: 'xs',
    color: 'textSecondary',
    textAlign: 'right',
    px: 3,
    // Shrink to the widest number.
    w: '1px',
    whiteSpace: 'nowrap',
    borderRightWidth: '1px',
    borderColor: 'borderPrimary',
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="full" scrollBehavior="inside" blockScrollOnMount={false}>
      <ModalOverlay />
      <ModalContent bg="bg" borderRadius={0} h="100dvh" maxH="100dvh" my={0}>
        <ModalHeader pb={3} pr={14} borderBottomWidth="1px" borderColor="borderPrimary">
          <Flex align="center" gap={2.5} wrap="wrap" rowGap={3}>
            <Box color="accentPrimary">
              <Table2 size={20} />
            </Box>
            <Box>
              <Text fontSize="lg" color="textPrimary">
                {title}
              </Text>
              <Text fontFamily={MONO} fontSize="xs" fontWeight="normal" color="textSecondary">
                {rows.length} rows × {CSV_COLUMNS.length} columns
                {rows.length !== books.length && ` (of ${books.length})`}
              </Text>
            </Box>
            <Flex gap={2} ml={{ base: 0, md: 'auto' }} w={{ base: 'full', md: 'auto' }} direction={{ base: 'column', sm: 'row' }}>
              <Select
                size="sm"
                w={{ base: 'full', sm: '220px' }}
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                aria-label="Filter by category"
                borderRadius="lg"
                bg="surfaceHover"
                borderColor={category ? 'accentPrimary' : 'borderPrimary'}
                color={category ? 'textPrimary' : 'textSecondary'}
                fontWeight="normal"
                _focusVisible={{ borderColor: 'accentPrimary', boxShadow: '0 0 0 1px var(--chakra-colors-accentPrimary)' }}
              >
                <option value="">All categories</option>
                {categoryOptions.map(([name, count]) => (
                  <option key={name} value={name}>
                    {name} ({count})
                  </option>
                ))}
              </Select>
              <Select
                size="sm"
                w={{ base: 'full', sm: '200px' }}
                value={recommender}
                onChange={(e) => handleRecommenderChange(e.target.value)}
                aria-label="Filter by recommender"
                borderRadius="lg"
                bg="surfaceHover"
                borderColor={recommender ? 'accentPrimary' : 'borderPrimary'}
                color={recommender ? 'textPrimary' : 'textSecondary'}
                fontWeight="normal"
                isDisabled={recommenderOptions.length === 0}
                _focusVisible={{ borderColor: 'accentPrimary', boxShadow: '0 0 0 1px var(--chakra-colors-accentPrimary)' }}
              >
                <option value="">All recommenders</option>
                {recommenderOptions.map(([name, count]) => (
                  <option key={name} value={name}>
                    {name} ({count})
                  </option>
                ))}
              </Select>
              <ColumnSearch label="Search title" value={titleQuery} onChange={handleTitleChange} />
              <ColumnSearch label="Search author" value={authorQuery} onChange={handleAuthorChange} />
            </Flex>
          </Flex>
        </ModalHeader>
        <ModalCloseButton color="textSecondary" />

        <ModalBody px={0} py={0} bg="tableBg" data-lenis-prevent overscrollBehavior="contain">
          <Box
            as="table"
            w="max-content"
            fontSize="sm"
            sx={{ borderCollapse: 'separate', borderSpacing: 0 }}
          >
            <Box as="thead">
              <Box as="tr">
                <Box as="th" {...headCell} {...indexCell} bg="tableHeadBg" top={0} zIndex={3} />
                {CSV_COLUMNS.map(([header]) => (
                  <Box
                    as="th"
                    key={header}
                    {...headCell}
                    w={COLUMN_WIDTH[header]}
                    minW={COLUMN_WIDTH[header]}
                    maxW={COLUMN_WIDTH[header]}
                    aria-sort={sort?.col === header ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}
                  >
                    <Box
                      as="button"
                      type="button"
                      onClick={() => toggleSort(header)}
                      display="inline-flex"
                      alignItems="center"
                      gap={1}
                      _hover={{ color: 'accentPrimary' }}
                      title="Sort"
                    >
                      {header}
                      {sort?.col === header &&
                        (sort.dir === 1 ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
            <Box as="tbody">
              {rows.slice(0, limit).map(({ book, index }, i) => (
                <Box
                  as="tr"
                  key={`${book.title}-${index}`}
                  bg={i % 2 ? 'tableRowAlt' : 'tableBg'}
                  _hover={{ bg: 'tableRowHover' }}
                >
                  {/* "inherit" keeps the sticky index cell the same colour as its row. */}
                  <Box as="td" {...indexCell} bg="inherit" borderColor="tableBorder" py={2} verticalAlign="top">
                    {index}
                  </Box>
                  {CSV_COLUMNS.map(([header, get]) => {
                    const value = get(book) || '';
                    return (
                      <Box
                        as="td"
                        key={header}
                        px={3}
                        py={2}
                        verticalAlign="top"
                        color={header === 'Title' ? 'textPrimary' : 'textSecondary'}
                        fontWeight={header === 'Title' ? 'medium' : 'normal'}
                        borderBottomWidth="1px"
                        borderColor="tableBorder"
                      >
                        {header === 'Title' && onBookSelect ? (
                          // Opens the book's detail drawer on top of the table.
                          <Box
                            as="button"
                            type="button"
                            onClick={() => onBookSelect(book)}
                            textAlign="left"
                            cursor="pointer"
                            title={`Open details for ${value}`}
                            _hover={{ color: 'accentPrimary', textDecoration: 'underline', textUnderlineOffset: '3px' }}
                            _focusVisible={{ outline: '2px solid', outlineColor: 'accentPrimary', outlineOffset: '2px', borderRadius: 'sm' }}
                          >
                            <Text as="span" noOfLines={2}>
                              {value}
                            </Text>
                          </Box>
                        ) : header === 'Link' && value ? (
                          <Link href={value} isExternal color="accentPrimary" fontSize="xs" noOfLines={1} wordBreak="break-all">
                            {value}
                          </Link>
                        ) : (
                          <Text noOfLines={header === 'Description' ? 3 : 2} title={value}>
                            {value || <Box as="span" fontFamily={MONO} fontSize="xs" opacity={0.6}>NaN</Box>}
                          </Text>
                        )}
                      </Box>
                    );
                  })}
                </Box>
              ))}
            </Box>
          </Box>
          {rows.length === 0 && (
            <Text textAlign="center" py={10} color="textSecondary">
              No books match {[
                category && `category “${category}”`,
                recommender && `recommended by ${recommender}`,
                titleQuery.trim() && `title “${titleQuery.trim()}”`,
                authorQuery.trim() && `author “${authorQuery.trim()}”`,
              ]
                .filter(Boolean)
                .join(' and ')}.
            </Text>
          )}
          {limit < rows.length && (
            <Flex justify="center" py={4}>
              <Button size="sm" variant="outline" borderColor="borderPrimary" color="textPrimary" onClick={() => setLimit((l) => l + PAGE_SIZE)}>
                Show {Math.min(PAGE_SIZE, rows.length - limit)} more rows
              </Button>
            </Flex>
          )}
        </ModalBody>

        <ModalFooter gap={2} borderTopWidth="1px" borderColor="borderPrimary">
          <Text fontFamily={MONO} fontSize="xs" color="textSecondary" mr="auto">
            Showing {Math.min(limit, rows.length)} of {rows.length}
          </Text>
          <Button variant="ghost" color="textSecondary" onClick={handleClose}>
            Close
          </Button>
          <Button
            leftIcon={<Download size={16} />}
            bg="accentPrimary"
            color="bg"
            _hover={{ opacity: 0.9 }}
            onClick={handleDownload}
            isDisabled={rows.length === 0}
          >
            Download CSV
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
