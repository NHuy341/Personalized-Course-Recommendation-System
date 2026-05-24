import paypal from "@paypal/checkout-server-sdk";

// Configure PayPal environment (Sandbox for testing)
function environment() {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error(
      "PayPal credentials not found. Please set PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET in your .env file"
    );
  }

  // Use Sandbox environment for testing
  return new paypal.core.SandboxEnvironment(clientId, clientSecret);
}

// Create PayPal client
export function client() {
  return new paypal.core.PayPalHttpClient(environment());
}

