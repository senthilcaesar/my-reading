import { Box, Text } from "@chakra-ui/react";
import { motion, useReducedMotion } from "framer-motion";
import { BookOpen } from "lucide-react";

// "Read next" in BookDetailDrawer: a plain list (no box per book), matching
// "Papers cited in the book": a book icon, the title, then the author.
// Hovering eases the row right and tints the title with the accent.
// The list reveals once, book by book, when it scrolls into view.

const MotionList = motion(Box);
const MotionItem = motion(Box);


const listVariants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, x: -10 },
  shown: { opacity: 1, x: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
  rest: { x: 0 },
  hover: { x: 3, transition: { type: "spring", stiffness: 400, damping: 28 } },
};


// Also lists "More by …" in the drawer, where showAuthor={false} drops the
// repeated author name.
export default function NextReadsList({ books, onSelect, showAuthor = true }) {
  const reduceMotion = useReducedMotion();

  return (
    <MotionList
      as="ul"
      listStyleType="none"
      display="grid"
      gap={2}
      variants={listVariants}
      initial={reduceMotion ? false : "hidden"}
      whileInView="shown"
      viewport={{ once: true, amount: 0.2 }}
    >
      {books.map((book) => (
        <li key={book.id}>
          <MotionItem
            as="button"
            type="button"
            onClick={() => onSelect(book)}
            variants={reduceMotion ? undefined : itemVariants}
            initial={reduceMotion ? false : undefined}
            whileHover={reduceMotion ? undefined : "hover"}
            whileFocus={reduceMotion ? undefined : "hover"}
            whileTap={reduceMotion ? undefined : { scale: 0.985 }}
            display="flex"
            alignItems="flex-start"
            gap={2.5}
            w="full"
            textAlign="left"
            borderRadius="sm"
            _focusVisible={{ outline: "2px solid", outlineColor: "accentPrimary", outlineOffset: "2px" }}
            data-group
          >
            <Box color="accentPrimary" flexShrink={0} mt={0.5}>
              <BookOpen size={16} />
            </Box>
            <Text minW={0} fontSize="sm" lineHeight="short">
              <Box
                as="span"
                fontWeight="medium"
                color="textPrimary"
                transition="color 0.2s"
                _groupHover={{ color: "accentPrimary", textDecoration: "underline" }}
              >
                {book.title}
              </Box>
              {showAuthor && (
                <Box as="span" color="textSecondary" fontSize="xs" ml={2}>
                  {book.author}
                </Box>
              )}
            </Text>
          </MotionItem>
        </li>
      ))}
    </MotionList>
  );
}
