import React, { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  Text,
  Heading,
  Input,
  Button,
  Code,
  Divider,
  useToast,
  Flex,
  Icon,
  Tooltip,
  Checkbox,
  CheckboxGroup,
  Stack,
  Collapse,
  useDisclosure,
  Switch,
  Select,
  Textarea,
} from '@chakra-ui/react';
import { AttachmentIcon, RepeatClockIcon, InfoIcon } from '@chakra-ui/icons';
import axios from 'axios';

const countryOptions = [
  { code: 'LK', name: 'Sri Lanka' },
  { code: 'US', name: 'United States' },
  { code: 'IN', name: 'India' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'AU', name: 'Australia' },
  { code: 'CA', name: 'Canada' },
  { code: 'DE', name: 'Germany' },
];

const SecureLinkApp = () => {
  const toast = useToast();
  const [selectedFile, setSelectedFile] = useState(null);
  const [expiryRules, setExpiryRules] = useState([]);
  const [secureLink, setSecureLink] = useState('');
  const [allowedEmails, setAllowedEmails] = useState('');
  const [allowedCountries, setAllowedCountries] = useState([]);
  const [deviceLockEnabled, setDeviceLockEnabled] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const { isOpen, onToggle } = useDisclosure();

  // Generate device ID for device locking
  useEffect(() => {
    if (!localStorage.getItem('deviceId')) {
      const newId = crypto.randomUUID();
      localStorage.setItem('deviceId', newId);
    }
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);
  };

  const handleSubmit = async () => {
    if (!selectedFile) {
      toast({
        title: 'No file selected',
        description: 'Please select a file to upload.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    if (expiryRules.length === 0) {
      toast({
        title: 'No expiry rule selected',
        description: 'Please choose at least one expiry option.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('expiryRule', expiryRules[0]);
      formData.append('allowedEmails', allowedEmails);
      formData.append('allowedCountries', allowedCountries.join(','));
      formData.append(
        'deviceId',
        deviceLockEnabled ? localStorage.getItem('deviceId') : ''
      );

      const response = await axios.post(
        'http://localhost:3000/api/links/upload',
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        }
      );

      setSecureLink(response.data.downloadLink);

      toast({
        title: 'Secure Link Created',
        description: 'File uploaded and encrypted successfully!',
        status: 'success',
        duration: 4000,
        isClosable: true,
      });
    } catch (err) {
      console.error(err);
      toast({
        title: 'Upload Failed',
        description: 'Server error while uploading file.',
        status: 'error',
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setIsUploading(false);
    }
  };

  const resetForm = () => {
    setSelectedFile(null);
    setSecureLink('');
    setExpiryRules([]);
    setAllowedEmails('');
    setAllowedCountries([]);
    setDeviceLockEnabled(false);
  };

  return (
    <Box bg="#d8f9ff" minH="100vh" py={10}>
      <Box
        w="full"
        maxW="4xl"
        bg="#EBE8FC"
        p={[6, 10]}
        mt={4}
        borderRadius="2xl"
        boxShadow="dark-lg"
        mx="auto"
        fontFamily="Poppins, sans-serif"
      >
        <VStack spacing={8} align="stretch">
          <Heading size="lg" textAlign="center" color="purple.800" fontWeight="bold">
            🔐 Create Your Encrypted URLs
          </Heading>

          {/* File Upload */}
          <Box>
            <Text mb={2} fontWeight="semibold" color="purple.700">
              Select File 📎
            </Text>
            <Input type="file" onChange={handleFileChange} borderColor="purple.400" bg="white" />
          </Box>

          {/* Expiry Options */}
          <Box>
            <Button onClick={onToggle} colorScheme="purple" variant="outline" mb={2} size="sm">
              {isOpen ? 'Hide Expiry Options ⬆️' : 'Set Expiry Options ⬇️'}
            </Button>
            <Collapse in={isOpen} animateOpacity>
              <Box mt={4} p={4} rounded="md" bg="purple.200" border="1px solid" borderColor="purple.400">
                <Flex align="center" justify="space-between" mb={2}>
                  <Text fontWeight="semibold" color="purple.800">
                    Choose Expiry Rules ⏳
                  </Text>
                  <Tooltip label="You can select one" bg="purple.300">
                    <span><Icon as={InfoIcon} color="purple.600" /></span>
                  </Tooltip>
                </Flex>
                <CheckboxGroup value={expiryRules} onChange={setExpiryRules}>
                  <Stack spacing={2} direction="column" color="purple.900">
                    <Checkbox value="1 hour">1 Hour</Checkbox>
                    <Checkbox value="6 hours">6 Hours</Checkbox>
                    <Checkbox value="12 hours">12 Hours</Checkbox>
                    <Checkbox value="24 hours">1 Day</Checkbox>
                    <Checkbox value="48 hours">2 Days</Checkbox>
                  </Stack>
                </CheckboxGroup>
              </Box>
            </Collapse>
          </Box>

          {/* Emails */}
          <Box>
            <Text mb={1} fontWeight="semibold" color="purple.700">
              Restrict by Email (optional)
            </Text>
            <Textarea
              value={allowedEmails}
              onChange={(e) => setAllowedEmails(e.target.value)}
              placeholder="Enter allowed emails, separated by commas"
              bg="white"
              borderColor="purple.400"
            />
          </Box>

          {/* Country Restrictions */}
          <Box>
            <Text mb={1} fontWeight="semibold" color="purple.700">
              Restrict by Country (optional)
            </Text>
            <Select
              multiple
              height="auto"
              value={allowedCountries}
              onChange={(e) =>
                setAllowedCountries(Array.from(e.target.selectedOptions, (option) => option.value))
              }
              bg="white"
              borderColor="purple.400"
            >
              {countryOptions.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.name}
                </option>
              ))}
            </Select>
          </Box>

          {/* Device Locking */}
          <Box>
            <Flex align="center" justify="space-between">
              <Text fontWeight="semibold" color="purple.700">
                Lock access to this device only
              </Text>
              <Switch
                colorScheme="purple"
                isChecked={deviceLockEnabled}
                onChange={(e) => setDeviceLockEnabled(e.target.checked)}
              />
            </Flex>
          </Box>

          {/* Submit Button */}
          <Button
            colorScheme="purple"
            onClick={handleSubmit}
            isLoading={isUploading}
            leftIcon={<AttachmentIcon />}
            fontWeight="bold"
            fontSize="lg"
          >
            Generate Secure Link
          </Button>

          {/* Secure Link Output */}
          {secureLink && (
            <>
              <Divider borderColor="purple.300" />
              <Box bg="white" p={5} rounded="xl" shadow="md" border="2px dashed purple.200">
                <Text mb={2} fontWeight="semibold" color="purple.700">
                  🔗 Your Secure Link
                </Text>
                <Code
                  p={3}
                  w="100%"
                  borderRadius="md"
                  fontSize="sm"
                  bg="purple.50"
                  wordBreak="break-all"
                  border="1px solid"
                  borderColor="purple.100"
                  colorScheme="purple"
                >
                  {secureLink}
                </Code>
              </Box>
              <Button
                onClick={resetForm}
                colorScheme="gray"
                variant="outline"
                leftIcon={<RepeatClockIcon />}
                fontWeight="medium"
              >
                Create New
              </Button>
            </>
          )}
        </VStack>
      </Box>
    </Box>
  );
};

export default SecureLinkApp;
