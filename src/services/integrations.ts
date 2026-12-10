export interface IntegrationState {
  configured: false;
  message: string;
}

export const trackingIntegration: IntegrationState = {
  configured: false,
  message: 'Order tracking is not connected yet. Contact support for assistance.',
};

export const paymentsIntegration: IntegrationState = {
  configured: false,
  message: 'Online checkout is not connected yet.',
};
