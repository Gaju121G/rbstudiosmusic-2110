export const email = {
  async send(payload) { return { success: true, id: Date.now(), ...payload }; },
};
export default email;
