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
  useColorModeValue,
} from '@chakra-ui/react';

const SERIF = `'Lora', Georgia, 'Times New Roman', serif`;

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

export default function ReadingBenefitsDrawer({ isOpen, onClose }) {
  const subtleRule = useColorModeValue('rgba(20, 20, 19, 0.1)', 'rgba(198, 208, 245, 0.12)');

  return (
    <Drawer isOpen={isOpen} onClose={onClose} placement="right" size="md">
      <DrawerOverlay bg="blackAlpha.500" backdropFilter="blur(4px)" />
      <DrawerContent
        bg="bg"
        color="textPrimary"
        borderLeftWidth="1px"
        borderColor="borderPrimary"
        maxW={{ base: '100vw', sm: '34rem' }}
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

        <DrawerBody px={{ base: 6, sm: 10 }} pt={10} pb={12}>
          {/* Headline */}
          <Heading
            as="h2"
            fontFamily="'Rye', serif"
            fontWeight="400"
            fontSize={{ base: '20px', sm: '24px' }}
            lineHeight="1.25"
            letterSpacing={{ base: '0.02em', md: '0.04em' }}
            color="textPrimary"
            pr={8}
            pb={5}
            borderBottomWidth="1px"
            borderBottomColor="textPrimary"
            sx={{ textWrap: 'balance' }}
          >
            Ten Amazing Benefits of Reading Books
          </Heading>

          {/* 10 Points */}
          <Box as="ol" listStyleType="none" m={0} p={0}>
            {BENEFITS.map((benefit, index) => (
              <Flex
                as="li"
                key={benefit}
                align="baseline"
                gap={4}
                py={4}
                borderBottomWidth="1px"
                borderBottomColor={subtleRule}
              >
                <Text
                  as="span"
                  fontFamily={SERIF}
                  fontStyle="italic"
                  fontSize={{ base: '16px', sm: '17px' }}
                  color="textSecondary"
                  w="26px"
                  flexShrink={0}
                  sx={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {index + 1}.
                </Text>
                <Text
                  fontFamily="'Faculty Glyphic', serif"
                  fontSize={{ base: '18px', sm: '19px' }}
                  lineHeight="1.45"
                  color="textPrimary"
                >
                  {benefit}
                </Text>
              </Flex>
            ))}
          </Box>

          <Text
            mt={5}
            textAlign="right"
            fontSize="12px"
            color="textSecondary"
            aria-hidden
          >
            &#9632;
          </Text>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
