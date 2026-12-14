// Standalone fallback adapter for Kliv Content / Media SDK
export const content = {
  async upload(file, path) {
    const url = typeof file === 'string' ? file : URL.createObjectURL(file);
    return { url, path: path || (file && file.name) || 'file', name: (file && file.name) || 'file' };
  },
  async uploadFile(file, path) {
    return this.upload(file, path);
  },
  getPublicUrl(path) {
    return path || '';
  },
  async list() {
    return [];
  },
  async delete() {
    return true;
  },
  async remove() {
    return true;
  },
};
export default content;
