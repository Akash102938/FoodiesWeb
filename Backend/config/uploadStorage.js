import path from 'path';
import { fileURLToPath } from 'url';

const configDirectory = path.dirname(fileURLToPath(import.meta.url));

export const uploadsPath = path.resolve(
  process.env.UPLOADS_DIR || path.join(configDirectory, '..', 'uploads')
);
