import {
  Box,
  Drawer,
  DrawerOverlay,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerCloseButton,
  Flex,
} from '@chakra-ui/react';
import { motion, useReducedMotion } from 'framer-motion';

// A library card lying on a wooden desk. When the drawer opens, the benefits are
// stamped onto its ruled lines one at a time, each landing slightly askew (`tilt`,
// in degrees) as a hand stamp does. All ten stay on the card.
const benefits = [
  { text: 'Strengthens your writing skills', tilt: -1.2 },
  { text: 'Improves your memory and focus', tilt: 0.8 },
  { text: 'Enhances your imagination', tilt: -0.6 },
  { text: 'Increases your vocabulary', tilt: 1.4 },
  { text: 'Expands your knowledge', tilt: -1 },
  { text: 'Stimulates your brain', tilt: 0.5 },
  { text: 'Boosts your mood', tilt: -1.8 },
  { text: 'Deepens empathy', tilt: 1 },
  { text: 'Helps you relax', tilt: -0.4 },
  { text: 'Lowers stress', tilt: 1.2 },
];

const START_DELAY = 0.5; // seconds; lets the drawer finish sliding in
const STAMP_INTERVAL = 0.42;

const WOOD_GRAIN =
  'repeating-linear-gradient(91deg, transparent 0 21px, rgba(0,0,0,0.07) 21px 23px, transparent 23px 58px, rgba(255,255,255,0.035) 58px 61px)';

const MotionBox = motion(Box);

function StampedLine({ text, tilt, index, reduceMotion }) {
  const delay = START_DELAY + index * STAMP_INTERVAL;
  return (
    <Flex as="li" align="center" flex="1 0 38px" maxH="66px" px={7} borderBottomWidth="1px" borderColor="cardRule">
      <MotionBox
        as="span"
        display="inline-block"
        color="cardInk"
        fontFamily="'Special Elite', 'Courier New', monospace"
        fontSize="clamp(17px, 2.4vh, 21px)"
        lineHeight="1.2"
        transformOrigin="center"
        initial={reduceMotion ? false : { opacity: 0, scale: 1.6, rotate: tilt }}
        animate={{ opacity: 1, scale: 1, rotate: tilt }}
        transition={{
          opacity: { delay, duration: 0.08 },
          scale: { delay, duration: 0.15, ease: 'easeIn' },
        }}
      >
        {text}
      </MotionBox>
    </Flex>
  );
}

export default function ReadingBenefitsDrawer({ isOpen, onClose }) {
  const reduceMotion = useReducedMotion();

  return (
    <Drawer isOpen={isOpen} onClose={onClose} placement="right" size="md">
      <DrawerOverlay bg="blackAlpha.500" backdropFilter="blur(6px)" />
      <DrawerContent bgColor="deskWood" bgImage={WOOD_GRAIN}>
        <DrawerCloseButton color="white" top={3} right={4} zIndex={2} _hover={{ bg: 'blackAlpha.400' }} />
        <DrawerBody px={{ base: 5, sm: 9 }} pt="60px" pb="40px" display="flex" flexDirection="column" overflowX="hidden">
          <Flex
            direction="column"
            flex="1 0 auto"
            bg="cardStock"
            borderRadius="5px"
            boxShadow="0 1px 2px rgba(0,0,0,0.4), 0 16px 32px rgba(0,0,0,0.4)"
            transform="rotate(-1deg)"
          >
            <DrawerHeader
              color="cardText"
              fontFamily="'Rye', serif"
              fontWeight="400"
              fontSize={{ base: '24px', sm: '28px' }}
              lineHeight="1.25"
              px={7}
              pt={6}
              pb={4}
              borderBottomWidth="2px"
              borderColor="cardMargin"
              sx={{ textWrap: 'balance' }}
            >
              Ten Amazing Benefits of Reading Books
            </DrawerHeader>
            <Flex as="ul" direction="column" flex="1 0 auto" listStyleType="none">
              {benefits.map((benefit, index) => (
                <StampedLine key={benefit.text} {...benefit} index={index} reduceMotion={reduceMotion} />
              ))}
            </Flex>
            {/* The punched hole where the catalogue drawer's rod goes */}
            <Box
              aria-hidden
              flexShrink={0}
              boxSize="18px"
              my={3}
              mx="auto"
              borderRadius="full"
              bg="deskWood"
              boxShadow="inset 0 2px 3px rgba(0,0,0,0.5)"
            />
          </Flex>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
