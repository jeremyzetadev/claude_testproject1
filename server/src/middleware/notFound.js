import path from 'node:path';

// Unknown /api URLs get JSON; anything else gets the 404 HTML page.
export default function notFound(pagesDir) {
  return (req, res) => {
    if (req.originalUrl.startsWith('/api')) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.status(404).sendFile(path.join(pagesDir, '404.html'));
  };
}
