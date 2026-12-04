import {
  Flex,
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  Button,
  Box,
  Circle,
  HStack,
  Menu,
  MenuButton,
  MenuDivider,
  MenuItem,
  MenuList,
  Portal,
  Text,
} from '@chakra-ui/react';
import {
  Check,
  ChevronDown,
  Dices,
  Download,
  LibraryBig,
  Search,
  Shuffle,
  Table2,
  UsersRound,
  X,
} from 'lucide-react';
import RaisingHandIcon from './RaisingHandIcon';
import { READING_TAG_CONTROLS_PL } from './readingTagLayout';
import { motion } from 'framer-motion';
import { memo, useMemo, useState } from 'react';

const MotionBox = motion(Box);
const MotionButton = motion(Button);

// Faint top highlight plus a soft drop shadow for the Shuffle and Ask buttons.
const PREMIUM_BUTTON_SHADOW = 'inset 0 1px 0 rgba(255,255,255,0.18), 0 1px 3px rgba(0,0,0,0.12)';
const PREMIUM_BUTTON_SHADOW_HOVER = 'inset 0 1px 0 rgba(255,255,255,0.22), 0 6px 18px rgba(0,0,0,0.18)';
const MotionInputGroup = motion(InputGroup);

function FilterMenu({
  icon,
  placeholder,
  options,
  value,
  onChange,
  activeBorderColor = 'accentPrimary',
}) {
  const IconComponent = icon;
  const selectedLabel = value || placeholder;
  const isActive = Boolean(value);

  return (
    <Menu matchWidth isLazy>
      {({ isOpen }) => (
        <Box flex='1' minW={{ base: 'full', sm: '200px' }}>
          <MenuButton
            as={Button}
            w='full'
            h={{ base: '40px', md: '44px' }}
            px={{ base: 3, md: 4 }}
            py={1}
            bg='surfaceHover'
            border='1px solid'
            borderColor={isActive ? activeBorderColor : 'borderPrimary'}
            borderRadius='xl'
            boxShadow={isActive ? 'md' : 'sm'}
            color='textPrimary'
            fontWeight='semibold'
            justifyContent='flex-start'
            textAlign='left'
            _hover={{ bg: 'surface', transform: 'translateY(-1px)' }}
            _active={{ bg: 'surface' }}
            _expanded={{ borderColor: activeBorderColor, boxShadow: 'lg' }}
            transition='background-color 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease'
          >
            <Flex align='center' gap={3} minW={0} w='full'>
              <Box
                display='grid'
                placeItems='center'
                flex='0 0 auto'
                w={{ base: 7, md: 8 }}
                h={{ base: 7, md: 8 }}
                borderRadius='lg'
                bg={isActive ? 'accentPrimary' : 'surface'}
                color={isActive ? 'bg' : 'accentPrimary'}
                >
                  <IconComponent size={16} />
                </Box>
              <Box minW={0} flex='1'>
                <Text
                  as='span'
                  display='block'
                  color={isActive ? 'accentPrimary' : 'textPrimary'}
                  fontSize={{ base: 'sm', md: 'md' }}
                  lineHeight='1.35'
                  noOfLines={1}
                >
                  {selectedLabel}
                </Text>
              </Box>
              <MotionBox
                display='flex'
                flex='0 0 auto'
                color='textSecondary'
                animate={{ rotate: isOpen ? 180 : 0 }}
                transition={{ duration: 0.18 }}
              >
                <ChevronDown size={18} />
              </MotionBox>
            </Flex>
          </MenuButton>

          <Portal>
            <MenuList
              zIndex='popover'
              maxH={{ base: '320px', md: '380px' }}
              overflowY='auto'
              p={2}
              bg='surface'
              border='1px solid'
              borderColor='borderPrimary'
              borderRadius='xl'
              boxShadow='2xl'
            >
              <MenuItem
                minH='40px'
                borderRadius='lg'
                bg={!value ? 'surfaceHover' : 'transparent'}
                color={!value ? 'accentPrimary' : 'textPrimary'}
                fontWeight={!value ? 'bold' : 'medium'}
                _focus={{ bg: 'surfaceHover' }}
                _hover={{ bg: 'surfaceHover' }}
                onClick={() => onChange('')}
              >
                <HStack w='full' justify='space-between' spacing={3}>
                  <Text noOfLines={1}>{placeholder}</Text>
                  {!value && <Check size={16} />}
                </HStack>
              </MenuItem>

              {options.map((option) => {
                const selected = option === value;
                return (
                  <MenuItem
                    key={option}
                    minH='40px'
                    borderRadius='lg'
                    bg={selected ? 'surfaceHover' : 'transparent'}
                    color={selected ? 'accentPrimary' : 'textPrimary'}
                    fontWeight={selected ? 'bold' : 'medium'}
                    _focus={{ bg: 'surfaceHover' }}
                    _hover={{ bg: 'surfaceHover' }}
                    onClick={() => onChange(option)}
                  >
                    <HStack w='full' justify='space-between' spacing={3}>
                      <Text noOfLines={1}>{option}</Text>
                      {selected && <Check size={16} />}
                    </HStack>
                  </MenuItem>
                );
              })}
            </MenuList>
          </Portal>
        </Box>
      )}
    </Menu>
  );
}

function Controls({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  selectedRecommender,
  setSelectedRecommender,
  categories,
  recommenders,
  resultCount,
  totalCount,
  isSearchSettling,
  onShuffle,
  onRoulette,
  onAsk,
  isFiltered,
  onExportView,
  onExportAll,
  onViewTable,
}) {
  const [isShuffling, setIsShuffling] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isAskHovered, setIsAskHovered] = useState(false);
  const bg = 'searchInputBg';
  const borderColor = 'borderPrimary';
  const focusBorderColor = 'searchInputFocusBorder';
  const iconColor = 'searchInputPlaceholder';
  const categoryOptions = useMemo(() => Array.from(categories).sort(), [categories]);
  const recommenderOptions = useMemo(
    () => Array.from(recommenders).sort(),
    [recommenders],
  );

  return (
    <Flex
      direction='column'
      maxW='7xl'
      mx='auto'
      ps={READING_TAG_CONTROLS_PL}
      pe={{ base: 3, sm: 4, md: 6, lg: 8 }}
      mb={{ base: 4, sm: 6, md: 8 }}
      gap={{ base: 2.5, sm: 3, md: 4 }}
    >
      <MotionInputGroup
        size={{ base: 'md', md: 'lg' }}
        animate={{
          scale: isSearchFocused ? 1.012 : 1,
        }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
      >
        <MotionBox
          position='absolute'
          inset='-3px'
          borderRadius='full'
          pointerEvents='none'
          bg='searchInputFocusHalo'
          initial={false}
          animate={{
            opacity: isSearchFocused ? 0.34 : 0,
            scale: isSearchFocused ? 1 : 0.98,
          }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
          filter='blur(10px)'
        />
        <InputLeftElement pointerEvents='none' h='full'>
          <Box color={searchQuery || isSearchFocused ? 'accentSecondary' : iconColor}>
            <Search size={20} />
          </Box>
        </InputLeftElement>
        <Input
          backdropFilter='blur(10px)'
          bg={bg}
          color='searchInputText'
          caretColor='accentSecondary'
          border='1px solid'
          borderColor={searchQuery || isSearchFocused ? focusBorderColor : borderColor}
          transition='background-color 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease, color 0.25s ease'
          focusBorderColor={focusBorderColor}
          borderRadius='full'
          shadow={isSearchFocused || searchQuery ? 'xl' : 'lg'}
          pl={12}
          pr={{ base: searchQuery ? 28 : 4, sm: searchQuery ? 36 : 4 }}
          placeholder='Search by title, author, category, or recommender...'
          value={searchQuery}
          onFocus={() => setIsSearchFocused(true)}
          onBlur={() => setIsSearchFocused(false)}
          onChange={(e) => setSearchQuery(e.target.value)}
          _placeholder={{ color: 'searchInputPlaceholder' }}
          _focusVisible={{
            boxShadow: '0 0 0 1px var(--chakra-colors-searchInputFocusBorder), 0 16px 36px rgba(0,0,0,0.12)',
          }}
        />
        {searchQuery && (
          <InputRightElement
            width={{ base: '7rem', sm: '9rem' }}
            h='full'
            pointerEvents='none'
          >
            <HStack spacing={2} pointerEvents='auto'>
              <HStack
                spacing={1.5}
                display={{ base: 'none', sm: 'flex' }}
                px={2.5}
                py={1}
                borderRadius='full'
                bg='surface'
                color='textSecondary'
                fontSize='xs'
                fontWeight='bold'
                lineHeight='1'
                whiteSpace='nowrap'
              >
                {isSearchSettling && (
                  <Circle
                    size='6px'
                    bg='accentPrimary'
                    as={motion.span}
                    animate={{ opacity: [0.35, 1, 0.35] }}
                    transition={{ duration: 0.9, repeat: Infinity }}
                  />
                )}
                <Text as='span'>{resultCount}/{totalCount}</Text>
              </HStack>
              <MotionBox
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.15 }}
              >
                <Button
                  h='1.9rem'
                  w='1.9rem'
                  minW='1.9rem'
                  px={0}
                  size='sm'
                  onClick={() => setSearchQuery('')}
                  variant='ghost'
                  borderRadius='full'
                  color='searchInputPlaceholder'
                  _hover={{ bg: 'blackAlpha.100', color: 'searchInputText' }}
                  aria-label='Clear search'
                >
                  <X size={16} />
                </Button>
              </MotionBox>
            </HStack>
          </InputRightElement>
        )}
        {searchQuery && (
          <Box
            position='absolute'
            inset={0}
            borderRadius='full'
            pointerEvents='none'
            border='1px solid'
            borderColor='searchInputFocusBorder'
            opacity={0.65}
          />
        )}
      </MotionInputGroup>

      {searchQuery && (
        <MotionBox
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
        >
          <HStack
            justify='space-between'
            px={{ base: 1, md: 2 }}
            color='textSecondary'
            fontSize='sm'
            minH='20px'
          >
            <HStack spacing={2} minW={0}>
              <Circle
                size='7px'
                bg={isSearchSettling ? 'accentPrimary' : 'accentSecondary'}
                as={motion.span}
                animate={isSearchSettling ? { opacity: [0.35, 1, 0.35] } : { opacity: 1 }}
                transition={{ duration: 0.9, repeat: isSearchSettling ? Infinity : 0 }}
              />
              <Text noOfLines={1}>
                {isSearchSettling
                  ? 'Searching...'
                  : `${resultCount} ${resultCount === 1 ? 'result' : 'results'}`}
              </Text>
            </HStack>
            <Text
              display={{ base: 'none', sm: 'block' }}
              color='textSecondary'
              noOfLines={1}
            >
              {searchQuery}
            </Text>
          </HStack>
        </MotionBox>
      )}

      <Flex
        gap={{ base: 2, sm: 3 }}
        direction={{ base: 'column', sm: 'row' }}
        flexWrap='wrap'
      >
        <FilterMenu
          icon={LibraryBig}
          placeholder='All Categories'
          options={categoryOptions}
          value={selectedCategory}
          onChange={setSelectedCategory}
        />

        <FilterMenu
          icon={UsersRound}
          placeholder="People's Picks"
          options={recommenderOptions}
          value={selectedRecommender}
          onChange={setSelectedRecommender}
        />

        <Button
          leftIcon={
            <MotionBox
              display="flex"
              animate={isShuffling ? { rotate: 360 } : { rotate: 0 }}
              transition={{ duration: 0.45, ease: 'easeInOut' }}
            >
              <Shuffle size={18} />
            </MotionBox>
          }
          size={{ base: 'md', md: 'lg' }}
          borderRadius='xl'
          shadow={PREMIUM_BUTTON_SHADOW}
          fontWeight='bold'
          bg='shuffleBg'
          color='shuffleText'
          border='1px solid'
          borderColor='shuffleBorder'
          _hover={{ bg: 'shuffleBgHover', transform: 'translateY(-1px)', shadow: PREMIUM_BUTTON_SHADOW_HOVER }}
          _active={{ bg: 'shuffleBgHover' }}
          onClick={() => {
            setIsShuffling(true);
            onShuffle();
            window.setTimeout(() => setIsShuffling(false), 500);
          }}
          w={{ base: 'full', sm: 'auto' }}
          minW={{ base: 'unset', sm: '130px' }}
        >
          Shuffle
        </Button>

        <Button
          leftIcon={<Dices size={18} />}
          size={{ base: 'md', md: 'lg' }}
          borderRadius='xl'
          shadow='sm'
          fontWeight='bold'
          variant='outline'
          borderColor='borderPrimary'
          color='textPrimary'
          _hover={{ bg: 'surfaceHover', transform: 'translateY(-1px)' }}
          _active={{ bg: 'surfaceHover' }}
          onClick={onRoulette}
          w={{ base: 'full', sm: 'auto' }}
          minW={{ base: 'unset', sm: '150px' }}
        >
          Roulette
        </Button>

        {onAsk && (
          <MotionButton
            leftIcon={
              <MotionBox
                display="inline-flex"
                alignItems="center"
                animate={
                  isAskHovered
                    ? {
                        rotate: [0, -14, 14, -10, 8, 0],
                        y: [0, -2, 0, -1, 0],
                      }
                    : { rotate: 0, y: 0 }
                }
                transition={{ duration: 0.55, ease: 'easeInOut' }}
              >
                <RaisingHandIcon size={18} />
              </MotionBox>
            }
            size={{ base: 'md', md: 'lg' }}
            borderRadius='xl'
            shadow={PREMIUM_BUTTON_SHADOW}
            fontWeight='bold'
            bg='askBg'
            color='askText'
            border='1px solid'
            borderColor='askBorder'
            whileHover={{
              scale: 1.03,
              y: -2,
              boxShadow: PREMIUM_BUTTON_SHADOW_HOVER,
            }}
            whileTap={{ scale: 0.97, y: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            _hover={{ bg: 'askBgHover' }}
            _active={{ bg: 'askBgHover' }}
            onMouseEnter={() => setIsAskHovered(true)}
            onMouseLeave={() => setIsAskHovered(false)}
            onClick={onAsk}
            w={{ base: 'full', sm: 'auto' }}
            minW={{ base: 'unset', sm: '130px' }}
          >
            Ask
          </MotionButton>
        )}

        <Menu placement='bottom-end' isLazy>
          <MenuButton
            as={Button}
            leftIcon={<Download size={18} />}
            size={{ base: 'md', md: 'lg' }}
            borderRadius='xl'
            shadow='sm'
            fontWeight='bold'
            variant='outline'
            borderColor='borderPrimary'
            color='textPrimary'
            _hover={{ bg: 'surfaceHover', transform: 'translateY(-1px)' }}
            _expanded={{ bg: 'surfaceHover' }}
            w={{ base: 'full', sm: 'auto' }}
          >
            Export
          </MenuButton>
          <Portal>
            <MenuList
              zIndex='popover'
              p={2}
              bg='bg'
              border='1px solid'
              borderColor='borderPrimary'
              borderRadius='xl'
              boxShadow='2xl'
            >
              {isFiltered && (
                <MenuItem
                  borderRadius='lg'
                  bg='transparent'
                  _focus={{ bg: 'surfaceHover' }}
                  _hover={{ bg: 'surfaceHover' }}
                  isDisabled={resultCount === 0}
                  onClick={onExportView}
                >
                  <Box>
                    <Text fontWeight='semibold' color='textPrimary'>
                      Shown books ({resultCount})
                    </Text>
                    <Text fontSize='xs' color='textSecondary'>
                      Matching your current search and filters
                    </Text>
                  </Box>
                </MenuItem>
              )}
              <MenuItem
                borderRadius='lg'
                bg='transparent'
                _focus={{ bg: 'surfaceHover' }}
                _hover={{ bg: 'surfaceHover' }}
                onClick={onExportAll}
              >
                <Box>
                  <Text fontWeight='semibold' color='textPrimary'>
                    All books ({totalCount})
                  </Text>
                  <Text fontSize='xs' color='textSecondary'>
                    The whole collection
                  </Text>
                </Box>
              </MenuItem>
              <Text px={3} pt={2} pb={1} fontSize='xs' color='textSecondary'>
                CSV: title, author, category, recommender, link, description
              </Text>
              <MenuDivider borderColor='borderPrimary' />
              <MenuItem
                borderRadius='lg'
                bg='transparent'
                _focus={{ bg: 'surfaceHover' }}
                _hover={{ bg: 'surfaceHover' }}
                isDisabled={isFiltered && resultCount === 0}
                onClick={onViewTable}
                icon={<Table2 size={18} />}
              >
                <Box>
                  <Text fontWeight='semibold' color='textPrimary'>
                    View as table ({isFiltered ? resultCount : totalCount})
                  </Text>
                  <Text fontSize='xs' color='textSecondary'>
                    {isFiltered ? 'The shown books' : 'The whole collection'}, as a dataframe
                  </Text>
                </Box>
              </MenuItem>
            </MenuList>
          </Portal>
        </Menu>
      </Flex>
    </Flex>
  );
}

// Memoised so opening a drawer or modal (state in App) doesn't re-render it.
export default memo(Controls);
