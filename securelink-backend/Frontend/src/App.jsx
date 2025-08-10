import React, { useState } from 'react';
import {
  ChakraProvider,
  Box,
  Heading,
  Input,
  Button,
  Text,
  VStack,
  useToast,
  Flex,
  Image,
  extendTheme,
} from '@chakra-ui/react';
import { motion } from 'framer-motion';
import SecureLinkApp from './SecureLinkApp';

const MotionBox = motion(Box);

const App = () => {
  const [password, setPassword] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const toast = useToast();

  const handleLogin = () => {
    if (password === '123') {
      setIsLoggedIn(true);
    } else {
      toast({
        title: 'Incorrect Password',
        description: 'Hint: Password is 123 😉',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleLogin();
    }
  };

  return (
    <ChakraProvider>
      {isLoggedIn ? (
        <SecureLinkApp />
      ) : (
        <Flex
          minH="100vh"
          align="center"
          justify="center"
          bg="#d8f9ff"
          px={4}
        >
          <MotionBox
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            bg="#EBE8FC"
            p={10}
            borderRadius="3xl"
            boxShadow="dark-lg"
            w="full"
            maxW="lg"
            textAlign="center"
          >
            {/* Logo aligned to the left inside the card */}
            <Flex w="full" justify="flex-start" mb={4}>
              <Image
                src="/logo.png"
                alt="SecureLink Logo"
                circleSize="70px"
                borderRadius="3xl"
              />
            </Flex>

            {/* Login Form */}
            <VStack spacing={10}>
              <Heading size="lg" color="purple.700">
                🔐 SecureLink Login
              </Heading>
            <VStack spacing={10}></VStack>
              <Text color="gray.600">
                Enter password to continue. (Password is <b>123</b>)
              </Text>
              <Input
                placeholder="Enter password"
                size="lg"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={handleKeyPress}
                borderColor="purple.400"
                focusBorderColor="purple.600"
              />
              <Button
                colorScheme="purple"
                size="lg"
                w="20"
                onClick={handleLogin}
                fontWeight="bold"
              >
                Login
              </Button>
            </VStack>
          </MotionBox>
        </Flex>
      )}
    </ChakraProvider>
  );
};

export default App;
