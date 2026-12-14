// Standalone fallback adapter for Kliv Edge Functions SDK
export const functions = {
  async invoke(_name, _payload) {
    return { data: null, error: null };
  },
};
export default functions;
