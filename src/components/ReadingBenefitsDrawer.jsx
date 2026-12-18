import {
  Box,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerOverlay,
  Flex,
  Heading,
  Text,
} from '@chakra-ui/react';
import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const MotionBox = motion(Box);

const BENEFITS = [
  'Strengthens your writing skills',
  'Improves your memory and focus',
  'Enhances your imagination',
  'Increases your vocabulary',
  'Expands your knowledge',
  'Stimulates your brain',
  'Boosts your mood',
  'Deepens empathy',
  'Helps you relax',
  'Lowers stress',
];

const NUMBERED = BENEFITS.map((text, i) => ({ n: i + 1, text }));

// Real signposts never hang perfectly level: each plank gets its own small tilt.
const TILTS = [-2.5, 1.8, -1.2, 2.4, -1.8];

// Plank lettering follows the screen: the smaller of a share of the height (ten planks
// must fit) and of the width (two planks side by side), kept between 12px and 19px.
const PLANK_FONT = 'clamp(12px, min(2.1dvh, 3.9vw), 19px)';
// Below this the lettering would be crushed, so very short screens scroll instead.
const MIN_POST_HEIGHT = '420px';

const REST_SHADOW = 'drop-shadow(0px 3px 4px rgba(0,0,0,0.18))';
const HOVER_SHADOW = 'drop-shadow(0px 6px 8px rgba(0,0,0,0.26))';

const ARROW = 18; // depth of the pointed end, px
const ARROW_CLIP = {
  left: `polygon(${ARROW}px 0, 100% 0, 100% 100%, ${ARROW}px 100%, 0 50%)`,
  right: `polygon(0 0, calc(100% - ${ARROW}px) 0, 100% 50%, calc(100% - ${ARROW}px) 100%, 0 100%)`,
};

// Painted wood: a lighter top edge, then faint horizontal grain lines.
const WOOD_GRAIN = [
  'linear-gradient(180deg, rgba(255,255,255,0.22), rgba(255,255,255,0) 40%, rgba(0,0,0,0.06))',
  'repeating-linear-gradient(178deg, rgba(0,0,0,0.045) 0 1px, transparent 1px 7px)',
].join(', ');

function Nail({ side }) {
  return (
    <Box
      position="absolute"
      top="50%"
      {...{ [side]: "6px" }}
      transform="translateY(-50%)"
      w="6px"
      h="6px"
      borderRadius="full"
      bg="signWoodEdge"
      boxShadow="inset 1px 1px 0 rgba(255,255,255,0.25)"
    />
  );
}

function Plank({ text, direction, index, reduceMotion, gridColumn, gridRow }) {
  const tilt = TILTS[index % TILTS.length];
  // The pointed end faces outward; the nails sit on the end fixed to the pole.
  const nailSide = direction === 'left' ? 'right' : 'left';
  // Once the plank has swung in, drop the entrance delay so it settles back straight
  // away when the pointer leaves it.
  const [entered, setEntered] = useState(false);

  return (
    <MotionBox
      as="li"
      gridColumn={gridColumn}
      gridRow={gridRow}
      h="100%"
      minH={0}
      position="relative"
      zIndex={1}
      style={{ transformOrigin: direction === 'left' ? 'right center' : 'left center' }}
      initial={reduceMotion ? false : { opacity: 0, rotate: direction === 'left' ? 14 : -14, y: -10 }}
      animate={{ opacity: 1, rotate: tilt, x: 0, y: 0, filter: REST_SHADOW }}
      // Hover: the plank straightens, nudges a few pixels the way it points and casts a
      // slightly deeper shadow.
      whileHover={
        reduceMotion
          ? undefined
          : {
              rotate: 0,
              x: direction === 'left' ? -5 : 5,
              y: -2,
              filter: HOVER_SHADOW,
              transition: { type: 'spring', stiffness: 260, damping: 18 },
            }
      }
      transition={{
        default: {
          type: 'spring',
          stiffness: entered ? 260 : 160,
          damping: entered ? 18 : 11,
          delay: entered ? 0 : 0.25 + index * 0.14,
        },
        filter: { duration: 0.2 },
      }}
      onAnimationComplete={() => setEntered(true)}
    >
      {/* A faint 1px edge: the plank's shape in signPlankBorder, with the paint inset. */}
      <Box h="100%" p="1px" bg="signPlankBorder" sx={{ clipPath: ARROW_CLIP[direction] }}>
        <Flex
          align="center"
          h="100%"
          py="clamp(3px, 0.8dvh, 10px)"
          pl={direction === 'left' ? `${ARROW + 6}px` : { base: 3.5, sm: 5 }}
          pr={direction === 'left' ? { base: 3.5, sm: 5 } : `${ARROW + 6}px`}
          bg={`signPlank.${index + 1}`}
          bgImage={WOOD_GRAIN}
          color="signText"
          sx={{ clipPath: ARROW_CLIP[direction] }}
        >
          <Text
            fontFamily="'Lora', Georgia, serif"
            fontWeight="600"
            fontSize={PLANK_FONT}
            lineHeight="1.2"
            textAlign="center"
            textShadow="0 1px 0 rgba(255,255,255,0.35)"
            flex="1"
          >
            {text}
          </Text>
        </Flex>
      </Box>
      <Nail side={nailSide} />
    </MotionBox>
  );
}

function SignPost({ reduceMotion }) {
  return (
    <Flex direction="column" align="stretch" position="relative" pt={3} flex="1" minH={0}>
      {/* The pole runs behind the planks, from the cap down into the ground. */}
      <Box
        position="absolute"
        top="0"
        bottom="14px"
        left="50%"
        transform="translateX(-50%)"
        w="20px"
        bg="signPole"
        bgImage="linear-gradient(90deg, rgba(255,255,255,0.12), rgba(0,0,0,0.18))"
        borderTopRadius="3px"
      />
      {/* Pointed cap on the pole */}
      <Box
        position="absolute"
        top="-14px"
        left="50%"
        transform="translateX(-50%)"
        w="28px"
        h="16px"
        bg="signPole"
        sx={{ clipPath: 'polygon(50% 0, 100% 100%, 0 100%)' }}
      />

      {/* One post, one plank per level: odd benefits point left, even benefits point right,
          zigzagging down the pole in reading order. */}
      <Box
        as="ol"
        listStyleType="none"
        m={0}
        p={0}
        display="grid"
        flex="1"
        minH={MIN_POST_HEIGHT}
        gridTemplateColumns="1fr 1fr"
        gridTemplateRows={`repeat(${BENEFITS.length}, minmax(0, 1fr))`}
        columnGap="8px"
        rowGap="clamp(3px, 0.9dvh, 10px)"
        position="relative"
        zIndex={1}
      >
        {NUMBERED.map((b, i) => (
          <Plank
            key={b.n}
            text={b.text}
            direction={b.n % 2 === 1 ? 'left' : 'right'}
            index={i}
            gridColumn={b.n % 2 === 1 ? 1 : 2}
            gridRow={b.n}
            reduceMotion={reduceMotion}
          />
        ))}
      </Box>

      {/* Slate stone base the post stands in: cool grey against the warm brown pole */}
      <Box
        mt="clamp(10px, 2dvh, 24px)"
        alignSelf="center"
        w="40%"
        flexShrink={0}
        h="clamp(12px, 2dvh, 20px)"
        bg="signBase"
        bgImage="linear-gradient(180deg, rgba(255,255,255,0.18), rgba(0,0,0,0.12))"
        boxShadow="0 2px 3px rgba(0,0,0,0.2)"
        borderTopRadius="50%"
        position="relative"
        zIndex={0}
      />
    </Flex>
  );
}

export default function ReadingBenefitsDrawer({ isOpen, onClose }) {
  const reduceMotion = useReducedMotion();

  return (
    <Drawer isOpen={isOpen} onClose={onClose} placement="right" size="lg">
      <DrawerOverlay bg="blackAlpha.500" backdropFilter="blur(4px)" />
      <DrawerContent
        bg="bg"
        color="textPrimary"
        borderLeftWidth="1px"
        borderColor="borderPrimary"
        maxW={{ base: '100vw', sm: '42rem' }}
        h="100dvh"
        maxH="100dvh"
        overflowY="auto"
        overscrollBehavior="contain"
        boxShadow="-12px 0 40px rgba(0, 0, 0, 0.18)"
      >
        <DrawerCloseButton
          top={4}
          right={5}
          zIndex={2}
          borderRadius="none"
          color="textSecondary"
          _hover={{ bg: 'surfaceHover', color: 'textPrimary' }}
        />

        {/* The body is a column sized to the screen: the post takes whatever height the
            heading leaves, and the planks and their lettering scale with it. */}
        <DrawerBody
          px={{ base: 3, sm: 8 }}
          pt="clamp(20px, 4dvh, 40px)"
          pb="clamp(12px, 3dvh, 32px)"
          display="flex"
          flexDirection="column"
        >
          <Heading
            as="h2"
            fontFamily="'Rye', serif"
            fontWeight="400"
            fontSize="clamp(18px, min(3dvh, 5.4vw), 24px)"
            lineHeight="1.25"
            letterSpacing={{ base: '0.02em', md: '0.04em' }}
            color="textPrimary"
            pr={8}
            pb="clamp(8px, 1.8dvh, 20px)"
            mb="clamp(16px, 3.5dvh, 40px)"
            flexShrink={0}
            borderBottomWidth="1px"
            borderBottomColor="textPrimary"
            sx={{ textWrap: 'balance' }}
          >
            Ten Amazing Benefits of Reading Books
          </Heading>

          <SignPost reduceMotion={reduceMotion} />
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
