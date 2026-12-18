// Turns a transfer service's { missingIds } or { tooMuch } into the HTTP error.
// Returns true when it sent a response.
export function sendTransferProblem(res, result, { place, verb }) {
  if (result.missingIds) {
    res.status(404).json({ error: 'Item not found', missingIds: result.missingIds });
    return true;
  }
  if (result.tooMuch) {
    const [first] = result.tooMuch;
    res.status(400).json({
      error: `Can't ${verb} ${first.requested} ${first.name}: only ${first.available} on the ${place}`,
      tooMuch: result.tooMuch,
    });
    return true;
  }
  return false;
}
