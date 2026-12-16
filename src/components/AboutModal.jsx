import {
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerOverlay,
  Heading,
  Text,
  VStack,
} from '@chakra-ui/react';

const SERIF = `'Lora', Georgia, 'Times New Roman', serif`;

const paragraphs = [
  'I want to experience the many different things and perspectives that life has to offer on this Earth. But I am constrained by time, mobility, work, and money.',
  'This is where I find reading books to be an incredible opportunity to open my mind to a multitude of experiences, points of view, and perspectives that I might otherwise never encounter.',
  'It is a kind of transformative journey that humbles me every time I begin to think I know better.',
];

export default function AboutModal({ isOpen, onClose }) {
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
          >
            Why I read
          </Heading>

          <VStack align="stretch" spacing={5} pt={6}>
            {paragraphs.map((p) => (
              <Text
                key={p}
                fontFamily={SERIF}
                fontSize={{ base: '17px', sm: '18px' }}
                lineHeight="1.8"
                color="textPrimary"
              >
                {p}
              </Text>
            ))}
          </VStack>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
