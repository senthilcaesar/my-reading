import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Text,
  VStack,
  Box,
} from '@chakra-ui/react';

const paragraphs = [
  'I want to experience the many different things and perspectives that life has to offer on this Earth. But I am constrained by time, mobility, work, and money.',
  'This is where I find reading books to be an incredible opportunity to open my mind to a multitude of experiences, points of view, and perspectives that I might otherwise never encounter.',
  'It is a kind of transformative journey that humbles me every time I begin to think I know better.',
];

export default function AboutModal({ isOpen, onClose }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered size="lg" motionPreset="slideInBottom">
      <ModalOverlay bg="blackAlpha.500" backdropFilter="blur(6px)" />
      <ModalContent
        bg="bg"
        color="textPrimary"
        borderWidth="1px"
        borderColor="borderPrimary"
        borderRadius="2xl"
        mx={4}
        overflow="hidden"
      >
        <Box h="3px" bgGradient="linear(to-r, transparent, accentPrimary, transparent)" />
        <ModalHeader
          fontFamily="'Rye', serif"
          fontWeight="400"
          fontSize="2xl"
          letterSpacing="0.04em"
          pt={6}
        >
          Why I read
        </ModalHeader>
        <ModalCloseButton color="textSecondary" top={5} />
        <ModalBody pb={8}>
          <VStack align="stretch" spacing={4}>
            {paragraphs.map((p) => (
              <Text key={p} fontFamily="'Lora', serif" fontSize="md" lineHeight="1.8" color="textPrimary">
                {p}
              </Text>
            ))}
          </VStack>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
