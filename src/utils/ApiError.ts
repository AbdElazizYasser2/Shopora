class ApiError extends Error {
  statusCode: number;
  status: string;
  isOperational: boolean;
  params?: Record<string, unknown>;

  constructor(
    message: string,
    statusCode: number,
    params?: Record<string, unknown>,
  ) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";
    this.isOperational = true;
    this.params = params;
  }
}

export default ApiError;
