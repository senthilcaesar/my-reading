import {
  Drawer,
  DrawerOverlay,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerCloseButton,
  Badge,
  Box,
  Button,
  Heading,
  Text,
  Image,
  Link,
  List,
  ListItem,
  Wrap,
  WrapItem,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { ChevronDown, ExternalLink, FileText, NotebookPen, ThumbsUp } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { getCategoryStyles } from "../utils/categoryStyles";
import { books } from "../data/parsedBooks";
import NextReadsList from "./NextReadsList";
import { getBooksByAuthor, splitAuthors } from "../utils/authors";

const booksByTitle = new Map(books.map((b) => [b.title, b]));

const MotionBox = motion(Box);

// Name the destination so readers know where the button goes.
function linkLabel(link) {
  try {
    const host = new URL(link).hostname.replace(/^www\./, "");
    if (host.startsWith("amazon.")) return "View on Amazon";
  } catch {
    // not a valid URL; fall through
  }
  return "Open book page";
}

export default function BookDetailDrawer({ book, isOpen, onClose }) {
  // A book picked from "Read next" opens in a second drawer stacked on this one.
  // Remember which book it was picked from, so it never outlives that book.
  const [picked, setPicked] = useState(null);
  const nextBook = isOpen && picked && picked.fromId === book?.id ? picked.book : null;
  const setNextBook = (next) => setPicked(next ? { fromId: book.id, book: next } : null);
  // Clicking an author's name opens "More by …" under it. Like `picked`, it
  // belongs to the book it was opened on, so it closes when the book changes.
  const [openAuthor, setOpenAuthor] = useState(null);
  const shownAuthor = openAuthor && openAuthor.fromId === book?.id ? openAuthor.name : null;
  const toggleAuthor = (name) =>
    setOpenAuthor(shownAuthor === name ? null : { fromId: book.id, name });
  const reduceMotion = useReducedMotion();
  const handleClose = () => {
    setPicked(null);
    setOpenAuthor(null);
    onClose();
  };

  // Chakra's scroll lock only lets the first open drawer scroll, so a drawer
  // stacked on top couldn't. Lock the page ourselves instead (see CLAUDE.md).
  useEffect(() => {
    if (!isOpen) return undefined;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [isOpen]);

  if (!book) return null;

  const nextReads = book.nextReads.map((title) => booksByTitle.get(title)).filter(Boolean);

  const authorParts = splitAuthors(book.author);
  const moreByAuthor = shownAuthor
    ? getBooksByAuthor(shownAuthor)
        .filter((b) => b.id !== book.id)
        .sort((a, b) => a.title.localeCompare(b.title))
    : [];

  const categoryStyles = getCategoryStyles(book.category);
  const tags = book.tags;
  const noteText = book.recommendationNote || (book.recommender ? `Recommended by ${book.recommender}` : null);

  return (
    <>
    <Drawer isOpen={isOpen} onClose={handleClose} placement="right" size="lg" blockScrollOnMount={false}>
      <DrawerOverlay backdropFilter="blur(6px)" />
      {/* The whole drawer scrolls as one panel. When only the body scrolled,
          a tall header (long title) left little room, and the wheel did nothing
          over the header, so the cover at the bottom was unreachable. dvh keeps
          the bottom above mobile browser bars. */}
      <DrawerContent
        bg="bg"
        borderLeftWidth="1px"
        borderColor="borderPrimary"
        // A little wider than Chakra's "lg" drawer (42rem); still full width on phones.
        maxW={{ base: "100vw", md: "48rem" }}
        h="100dvh"
        maxH="100dvh"
        overflowY="auto"
        overscrollBehavior="contain"
      >
        <Box
          h="4px"
          bgGradient="linear(to-r, blue.400, orange.400)"
          flexShrink={0}
        />
        <DrawerCloseButton position="fixed" zIndex={1} bg="bg" color="textSecondary" borderRadius="full" mt={3} />

        <MotionBox
          as={DrawerHeader}
          key={book.id}
          flexShrink={0}
          pt={8}
          pb={5}
          pr={12}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        >
          <Badge
            colorScheme={categoryStyles.colorScheme}
            variant="subtle"
            px={2.5}
            py={1}
            borderRadius="full"
            display="inline-flex"
            alignItems="center"
            gap={1}
          >
            <Text as="span">{categoryStyles.icon}</Text>
            <Text as="span" fontWeight="bold" letterSpacing="wider">
              {book.category}
            </Text>
          </Badge>
          <Heading
            as="h2"
            fontFamily="heading"
            size="lg"
            color="textPrimary"
            lineHeight="short"
            mt={2.5}
          >
            {book.title}
          </Heading>
          <Text color="textSecondary" fontSize="md" fontStyle="italic" mt={1}>
            by{" "}
            {authorParts.map((part, i) =>
              part.isName ? (
                <Box
                  key={i}
                  as="button"
                  type="button"
                  onClick={() => toggleAuthor(part.text)}
                  aria-expanded={shownAuthor === part.text}
                  aria-controls="more-by-author"
                  title={`Show all books by ${part.text}`}
                  display="inline-flex"
                  alignItems="center"
                  gap={0.5}
                  fontStyle="italic"
                  color={shownAuthor === part.text ? "accentPrimary" : "textSecondary"}
                  textDecoration="underline"
                  textDecorationStyle="dotted"
                  textDecorationColor="accentPrimary"
                  textUnderlineOffset="3px"
                  borderRadius="sm"
                  transition="color 0.2s"
                  _hover={{ color: "accentPrimary", textDecorationStyle: "solid" }}
                  _focusVisible={{ outline: "2px solid", outlineColor: "accentPrimary", outlineOffset: "2px" }}
                >
                  {part.text}
                  <Box
                    as="span"
                    display="inline-flex"
                    transition="transform 0.2s"
                    transform={shownAuthor === part.text ? "rotate(180deg)" : undefined}
                  >
                    <ChevronDown size={14} />
                  </Box>
                </Box>
              ) : (
                <span key={i}>{part.text}</span>
              )
            )}
          </Text>

          <AnimatePresence initial={false}>
            {shownAuthor && (
              <MotionBox
                key={shownAuthor}
                id="more-by-author"
                overflow="hidden"
                initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                animate={reduceMotion ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                <Box
                  mt={3}
                  p={4}
                  bg="surface"
                  borderWidth="1px"
                  borderColor="borderPrimary"
                  borderRadius="xl"
                  fontFamily="'Inter', sans-serif"
                >
                  <Text
                    fontSize="xs"
                    fontWeight="semibold"
                    textTransform="uppercase"
                    letterSpacing="wider"
                    color="textSecondary"
                    mb={moreByAuthor.length > 0 ? 2.5 : 0}
                  >
                    {moreByAuthor.length > 0
                      ? `More by ${shownAuthor} on the shelf (${moreByAuthor.length})`
                      : `This is the only book by ${shownAuthor} on the shelf`}
                  </Text>
                  {moreByAuthor.length > 0 && (
                    <NextReadsList books={moreByAuthor} onSelect={setNextBook} showAuthor={false} />
                  )}
                </Box>
              </MotionBox>
            )}
          </AnimatePresence>

          {book.link && (
            <Button
              as="a"
              href={book.link}
              target="_blank"
              rel="noopener noreferrer"
              rightIcon={<ExternalLink size={16} />}
              mt={4}
              bg="accentPrimary"
              color="bg"
              borderRadius="xl"
              fontFamily="heading"
              fontWeight="bold"
              _hover={{ bg: "accentPrimary", filter: "brightness(0.92)", transform: "translateY(-1px)" }}
              _active={{ bg: "accentPrimary", filter: "brightness(0.85)" }}
            >
              {linkLabel(book.link)}
            </Button>
          )}
        </MotionBox>

        <DrawerBody
          pt={5}
          // Room below the 320px cover so it can be scrolled to the middle of the screen.
          pb={book.coverUrl ? "max(2rem, calc(50dvh - 160px))" : 8}
          flex="none"
          overflow="visible"
          borderTopWidth="1px"
          borderColor="borderPrimary"
        >
          {noteText && (
            <Box
              bg="recBg"
              borderWidth="1px"
              borderColor="recBorder"
              borderRadius="xl"
              p={3.5}
              mb={4}
              display="flex"
              alignItems="center"
              gap={3}
            >
              <Box
                p={2}
                borderRadius="full"
                bg="accentPrimary"
                color="bg"
                display="flex"
                alignItems="center"
                justifyContent="center"
              >
                <ThumbsUp size={18} />
              </Box>
              <Text fontFamily="'Faculty Glyphic', serif" fontSize="md" color="textPrimary">
                {noteText}
              </Text>
            </Box>
          )}

          {tags.length > 0 && (
            <Wrap gap={1.5} mb={4}>
              {tags.map((tag) => (
                <WrapItem key={tag}>
                  <Badge
                    colorScheme="gray"
                    variant="subtle"
                    borderRadius="full"
                    px={2.5}
                    py={0.5}
                    fontSize="xs"
                    fontWeight="medium"
                    color="textSecondary"
                    bg="surfaceHover"
                    _dark={{ bg: "rgba(255,255,255,0.05)" }}
                  >
                    {tag}
                  </Badge>
                </WrapItem>
              ))}
            </Wrap>
          )}

          <Text color="textSecondary" fontSize="md" lineHeight="tall">
            {book.summary}
          </Text>

          {book.coverUrl && (
            <Image
              key={book.coverUrl} // remount per book, so a hidden failed cover doesn't stick
              src={book.coverUrl}
              alt={`Cover of ${book.title}`}
              // If the cover host is unreachable, show nothing rather than a broken image.
              onError={(e) => { e.currentTarget.style.display = "none"; }}
              w="220px"
              h="320px"
              maxW="full"
              objectFit="cover"
              borderRadius="lg"
              mt={6}
              mx="auto"
              shadow="lg"
              loading="eager"
              decoding="async"
              fetchPriority="high"
            />
          )}

          {book.readingNote && (
            <Box
              bg="noteBg"
              borderWidth="1px"
              borderColor="noteBorder"
              borderRadius="xl"
              p={3.5}
              mt={6}
              display="flex"
              alignItems="flex-start"
              gap={3}
            >
              <Box color="noteIcon" flexShrink={0} mt={0.5}>
                <NotebookPen size={18} />
              </Box>
              <Box fontFamily="'Inter', sans-serif">
                <Text fontSize="sm" color="textPrimary" lineHeight="tall">
                  {book.readingNote}
                </Text>
                {book.readingNotePoints?.length > 0 && (
                  <List styleType="disc" pl={5} mt={1.5} spacing={0.5}>
                    {book.readingNotePoints.map((point) => (
                      <ListItem key={point} fontSize="sm" color="textPrimary" lineHeight="tall">
                        {point}
                      </ListItem>
                    ))}
                  </List>
                )}
              </Box>
            </Box>
          )}

          {book.citedPapers?.length > 0 && (
            <Box
              mt={6}
              p={4}
              bg="papersBg"
              borderWidth="1px"
              borderColor="papersBorder"
              borderRadius="xl"
              fontFamily="'Inter', sans-serif"
            >
              <Text
                fontSize="xs"
                fontWeight="semibold"
                textTransform="uppercase"
                letterSpacing="wider"
                color="textSecondary"
                mb={2.5}
              >
                Papers cited in the book
              </Text>
              <List spacing={2}>
                {book.citedPapers.map((paper) => (
                  <ListItem key={paper.url} display="flex" alignItems="flex-start" gap={2.5}>
                    <Box color="accentPrimary" flexShrink={0} mt={0.5}>
                      <FileText size={16} />
                    </Box>
                    <Link
                      href={paper.url}
                      isExternal
                      fontFamily="'Fira Sans', sans-serif"
                      fontSize="md"
                      fontWeight="medium"
                      lineHeight="short"
                      textDecorationColor="paperTitleTo"
                      _hover={{ textDecoration: "underline" }}
                    >
                      {/* Crimson-to-purple gradient title, italic blue label (publication-list style). */}
                      <Box
                        as="span"
                        bgGradient="linear(to-r, paperTitleFrom, paperTitleTo)"
                        bgClip="text"
                        color="transparent"
                        sx={{ boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}
                      >
                        {paper.title}
                      </Box>
                      {paper.label && (
                        <Box as="span" ml={1.5} fontStyle="italic" color="paperLabel">
                          ({paper.label})
                        </Box>
                      )}
                      <Box as="span" display="inline-block" ml={1.5} verticalAlign="middle" color="textSecondary">
                        <ExternalLink size={12} />
                      </Box>
                    </Link>
                  </ListItem>
                ))}
              </List>
            </Box>
          )}

          {nextReads.length > 0 && (
            <Box
              mt={6}
              p={4}
              bg="nextReadsBg"
              borderWidth="1px"
              borderColor="nextReadsBorder"
              borderRadius="xl"
              fontFamily="'Inter', sans-serif"
            >
              <Text
                fontSize="xs"
                fontWeight="semibold"
                textTransform="uppercase"
                letterSpacing="wider"
                color="textSecondary"
                mb={2.5}
              >
                Read next: books on similar topics
              </Text>
              <NextReadsList books={nextReads} onSelect={setNextBook} />
            </Box>
          )}

        </DrawerBody>

      </DrawerContent>
    </Drawer>
    <BookDetailDrawer book={nextBook} isOpen={!!nextBook} onClose={() => setNextBook(null)} />
    </>
  );
}
