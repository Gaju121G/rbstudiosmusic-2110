// Standalone fallback adapter for Kliv Storage SDK
export const storage = {
  async upload(file: File, path?: string) {
    const url = URL.createObjectURL(file);
    return { url, path: path || file.name, name: file.name };
  },
  getPublicUrl(path: string) {
    return path;
  },
  async remove(_path: string) {
    return true;
  },
};
export default storage;
