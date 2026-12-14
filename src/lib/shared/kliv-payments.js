export const payments = {
  async createCheckout() { return { url: '' }; },
  async verify() { return { verified: false }; },
};
export default payments;
