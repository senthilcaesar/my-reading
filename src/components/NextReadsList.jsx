import { Box, Text } from "@chakra-ui/react";
import { motion, useReducedMotion } from "framer-motion";

// "Read next" in BookDetailDrawer: each book is a slim rounded box with its
// title and author. Hovering eases the box right and tints it with the accent.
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


export default function NextReadsList({ books, onSelect }) {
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
            alignItems="stretch"
            w="full"
            textAlign="left"
            bg="surface"
            borderWidth="1px"
            borderColor="borderPrimary"
            borderRadius="lg"
            overflow="hidden"
            transitionProperty="background-color, border-color, box-shadow"
            transitionDuration="0.2s"
            _hover={{ bg: "surfaceHover", borderColor: "accentPrimary", boxShadow: "sm" }}
            _focusVisible={{ outline: "2px solid", outlineColor: "accentPrimary", outlineOffset: "2px" }}
            data-group
          >
            <Text
              px={3.5}
              py={2.5}
              minW={0}
              fontSize="sm"
              lineHeight="short"
              noOfLines={1}
            >
              <Box
                as="span"
                fontWeight="medium"
                color="textPrimary"
                transition="color 0.2s"
                _groupHover={{ color: "accentPrimary" }}
              >
                {book.title}
              </Box>
              <Box as="span" color="textSecondary" fontSize="xs" ml={2}>
                {book.author}
              </Box>
            </Text>
          </MotionItem>
        </li>
      ))}
    </MotionList>
  );
}
