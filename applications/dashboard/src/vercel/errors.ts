export class VercelRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "VercelRequestError";
  }
}
