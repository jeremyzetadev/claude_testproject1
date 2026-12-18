// eslint-disable-next-line no-unused-vars
export default function errorHandler(err, req, res, next) {
  // Malformed JSON body from express.json()
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }
  console.error(err);
  res.status(err.status || 500).json({ error: 'Something went wrong' });
}
