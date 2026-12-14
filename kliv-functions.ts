// Standalone fallback adapter for Kliv Edge Functions SDK
export const functions = {
  async invoke(_name: string, _payload?: any) {
    return { data: null, error: null };
  },
};
export default functions;
