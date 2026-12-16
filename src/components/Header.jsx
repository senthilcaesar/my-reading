import {
  Box,
  Flex,
  Heading,
  Text,
  useColorMode,
  Button,
  useDisclosure,
  Icon,
  IconButton,
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
} from '@chakra-ui/react';
import { Moon, Sun, Code, Search, X, Info, BookOpen } from 'lucide-react';
import { memo, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import TechStackModal from './TechStackModal';
import AboutModal from './AboutModal';
import ReadingBenefitsDrawer from './ReadingBenefitsDrawer';
import OpenLibraryBadge from './OpenLibraryBadge';

const MotionBox = motion(Box);

function Header({ bookCount, showSearch, searchQuery, onSearchChange, onReset }) {
  const { colorMode, toggleColorMode } = useColorMode();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const about = useDisclosure();
  const benefits = useDisclosure();
  const [scrolled, setScrolled] = useState(false);
  // The compact search replaces the title once the page's own search box has
  // scrolled away (App hands the cursor back to that box when it returns).
  const searchVisible = showSearch;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const glassLight = 'rgba(252, 248, 232, 0.82)';
  const glassDark  = 'rgba(5, 5, 7, 0.82)';
  const glassBg    = colorMode === 'dark' ? glassDark : glassLight;
  const pillBg     = colorMode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(67,52,34,0.06)';

  const handleThemeToggle = () => {
    if (
      typeof document !== 'undefined' &&
      'startViewTransition' in document &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      document.startViewTransition(() => toggleColorMode());
      return;
    }
    toggleColorMode();
  };

  return (
    <>
      <Box
        as="header"
        position="sticky"
        top={0}
        zIndex={100}
        w="full"
        bg={glassBg}
        backdropFilter="blur(16px) saturate(180%)"
        sx={{ WebkitBackdropFilter: 'blur(16px) saturate(180%)' }}
        borderBottom="1px solid"
        borderColor={colorMode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(67,52,34,0.12)'}
        transition="padding 0.35s ease, box-shadow 0.35s ease, background-color 0.35s ease, border-color 0.35s ease"
        pt={{ base: scrolled ? 1 : 1.5, md: scrolled ? 1.5 : 2.5 }}
        pb={{ base: scrolled ? 1 : 1.5, md: scrolled ? 1.5 : 2.5 }}
        px={{ base: 3, sm: 4, md: 5 }}
        boxShadow={scrolled
          ? colorMode === 'dark'
            ? '0 4px 32px rgba(0,242,255,0.06)'
            : '0 4px 32px rgba(176,141,87,0.12)'
          : 'none'}
      >
        <Flex align="center" justify="space-between" maxW="1400px" mx="auto" gap={2}>

          {/* Left — Open Library Badge & Book Count (makes room for search on phones) */}
          <Box display={{ base: searchVisible ? 'none' : 'block', sm: 'block' }} flexShrink={0}>
            <OpenLibraryBadge bookCount={bookCount} />
          </Box>

          {/* Center — Title, or search once the page's search box is out of view */}
          {searchVisible ? (
            <MotionBox
              key="search"
              flex={1}
              display="flex"
              justifyContent="center"
              minW={0}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
            >
              <InputGroup maxW="520px" size="sm">
                <InputLeftElement pointerEvents="none" h="full" color="searchInputPlaceholder">
                  <Search size={16} />
                </InputLeftElement>
                <Input
                  aria-label="Search books"
                  placeholder="Search books…"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  h="36px"
                  pl={9}
                  pr={searchQuery ? 9 : 3}
                  borderRadius="full"
                  bg="searchInputBg"
                  color="searchInputText"
                  borderColor="borderPrimary"
                  fontSize="sm"
                  _placeholder={{ color: 'searchInputPlaceholder' }}
                  _focusVisible={{ borderColor: 'accentPrimary', boxShadow: '0 0 0 1px var(--chakra-colors-accentPrimary)' }}
                />
                {searchQuery && (
                  <InputRightElement h="full">
                    <IconButton
                      aria-label="Clear search"
                      icon={<X size={14} />}
                      size="xs"
                      variant="ghost"
                      borderRadius="full"
                      color="searchInputPlaceholder"
                      _hover={{ bg: 'blackAlpha.100', color: 'searchInputText' }}
                      // Keep focus in the box so the reader can type a new search.
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => onSearchChange('')}
                    />
                  </InputRightElement>
                )}
              </InputGroup>
            </MotionBox>
          ) : (
            <Heading
              as="h1"
              fontFamily="'Rye', serif"
              fontSize={scrolled
                ? { base: 'sm', sm: 'md', md: 'xl' }
                : { base: 'md', sm: 'lg', md: '2xl' }
              }
              lineHeight="shorter"
              fontWeight="400"
              color="textPrimary"
              letterSpacing={{ base: '0.02em', md: '0.04em' }}
              transition="font-size 0.35s ease, color 0.2s ease"
              userSelect="none"
              cursor="pointer"
              textAlign="center"
              onClick={onReset}
              title="Back to the full collection"
              _hover={{ color: 'accentPrimary' }}
              noOfLines={1}
              flex={1}
            >
              Book Collection
            </Heading>
          )}

          {/* Right — Controls */}
          <Flex align="center" gap={{ base: 1.5, sm: 2 }} flexShrink={0}>
            {/* Click me (reading benefits drawer) — text label on lg+, icon-only on md, hidden below so the title keeps its room */}
            <Button
              onClick={benefits.onOpen}
              aria-label="Click me"
              leftIcon={<Icon as={BookOpen} boxSize={4} />}
              variant="ghost"
              size="sm"
              borderRadius="full"
              bg={pillBg}
              borderWidth="1px"
              borderColor="borderPrimary"
              color="textSecondary"
              fontSize="xs"
              fontWeight="medium"
              px={3}
              transition="all 0.3s"
              _hover={{
                shadow: 'lg',
                transform: 'translateY(-1px)',
                borderColor: 'accentPrimary',
                color: 'accentPrimary',
                bg: colorMode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(176,141,87,0.08)',
              }}
              display={{ base: 'none', md: 'flex' }}
            >
              <Text display={{ base: 'none', lg: 'inline' }}>Click me</Text>
            </Button>

            {/* About — text label on md+, icon-only on sm, hidden on base */}
            <Button
              onClick={about.onOpen}
              aria-label="About"
              leftIcon={<Icon as={Info} boxSize={{ base: 3.5, sm: 4 }} />}
              variant="ghost"
              size="sm"
              borderRadius="full"
              bg={pillBg}
              borderWidth="1px"
              borderColor="borderPrimary"
              color="textSecondary"
              fontSize="xs"
              fontWeight="medium"
              px={{ base: 2, sm: 3 }}
              transition="all 0.3s"
              _hover={{
                shadow: 'lg',
                transform: 'translateY(-1px)',
                borderColor: 'accentPrimary',
                color: 'accentPrimary',
                bg: colorMode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(176,141,87,0.08)',
              }}
              display={{ base: 'none', sm: 'flex' }}
            >
              <Text display={{ base: 'none', md: 'inline' }}>About</Text>
            </Button>

                        {/* Tech Stack — text label on md+, icon-only on sm, hidden on base */}
            <Button
              onClick={onOpen}
              leftIcon={<Icon as={Code} boxSize={{ base: 3.5, sm: 4 }} />}
              variant="ghost"
              size="sm"
              borderRadius="full"
              bg={pillBg}
              borderWidth="1px"
              borderColor="borderPrimary"
              color="textSecondary"
              fontSize="xs"
              fontWeight="medium"
              px={{ base: 2, sm: 3 }}
              transition="all 0.3s"
              _hover={{
                shadow: 'lg',
                transform: 'translateY(-1px)',
                borderColor: 'accentPrimary',
                color: 'accentPrimary',
                bg: colorMode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(176,141,87,0.08)',
              }}
              display={{ base: 'none', sm: 'flex' }}
            >
              <Text display={{ base: 'none', md: 'inline' }}>Tech Stack</Text>
            </Button>

            {/* Theme Toggle */}
            <Flex
              as="button"
              align="center" justify="center" gap={1.5}
              px={{ base: 2, sm: 3 }} py={1.5}
              bg={pillBg}
              backdropFilter="blur(4px)"
              borderWidth="1px" borderColor="borderPrimary"
              borderRadius="full" shadow="sm"
              transition="all 0.3s"
              _hover={{ shadow: 'lg', transform: 'translateY(-1px)', borderColor: 'accentPrimary', color: 'accentPrimary' }}
              fontSize="sm" fontWeight="medium" color="textSecondary"
              onClick={handleThemeToggle}
              minW={{ base: '32px', sm: 'auto' }}
            >
              <MotionBox
                key={colorMode}
                display="flex"
                initial={{ rotate: -90, opacity: 0, scale: 0.7 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
              >
                {colorMode === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              </MotionBox>
              <Text display={{ base: 'none', sm: 'inline' }} fontSize="xs">
                {colorMode === 'dark' ? 'Light' : 'Dark'}
              </Text>
            </Flex>
          </Flex>
        </Flex>

        {/* Animated amber accent line */}
        <Box
          position="absolute" bottom={0} left="50%"
          transform="translateX(-50%)"
          h="2px"
          w={scrolled ? '100%' : '60%'}
          bgGradient="linear(to-r, transparent, accentPrimary, transparent)"
          opacity={scrolled ? 0.7 : 0.35}
          transition="width 0.5s ease, opacity 0.4s ease"
          borderRadius="full" pointerEvents="none"
        />
      </Box>

      <ReadingBenefitsDrawer isOpen={benefits.isOpen} onClose={benefits.onClose} />
      <AboutModal isOpen={about.isOpen} onClose={about.onClose} />
      <TechStackModal isOpen={isOpen} onClose={onClose} />
    </>
  );
}

// Memoised so opening a drawer or modal (state in App) doesn't re-render it.
export default memo(Header);
