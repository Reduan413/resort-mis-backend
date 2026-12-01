/**
 * ApiError = an error with an HTTP status code.
 *
 * Throw it anywhere (in a route or a service) when the request is wrong:
 *   throw new ApiError(404, "Booking not found.");
 *
 * The error handler (middleware/errorHandler.js) turns it into:
 *   status 404  →  { "error": "Booking not found." }
 */
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
