import { createClient } from '@base44/sdk';
// import { getAccessToken } from '@base44/sdk/utils/auth-utils';

// Create a client with authentication required
export const base44 = createClient({
  appId: "688f4593ef35943f8c363a7e", 
  requiresAuth: true // Ensure authentication is required for all operations
});
