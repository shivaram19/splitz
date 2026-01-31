import { Response } from 'express';
import { ApiResponse } from '../types/index.js';

// Abstract base controller - DRY principle
export abstract class BaseController {
  // Success response
  protected success<T>(res: Response, data: T, message?: string, statusCode = 200): Response {
    const response: ApiResponse<T> = {
      success: true,
      data,
      message,
    };
    return res.status(statusCode).json(response);
  }

  // Success with pagination
  protected successWithMeta<T>(
    res: Response,
    data: T,
    meta: { page: number; limit: number; total: number; hasMore: boolean },
    statusCode = 200
  ): Response {
    const response: ApiResponse<T> = {
      success: true,
      data,
      meta,
    };
    return res.status(statusCode).json(response);
  }

  // Created response
  protected created<T>(res: Response, data: T, message = 'Created successfully'): Response {
    return this.success(res, data, message, 201);
  }

  // Error response
  protected error(res: Response, message: string, statusCode = 400): Response {
    const response: ApiResponse = {
      success: false,
      error: message,
    };
    return res.status(statusCode).json(response);
  }

  // Not found response
  protected notFound(res: Response, message = 'Resource not found'): Response {
    return this.error(res, message, 404);
  }

  // Unauthorized response
  protected unauthorized(res: Response, message = 'Unauthorized'): Response {
    return this.error(res, message, 401);
  }

  // Forbidden response
  protected forbidden(res: Response, message = 'Forbidden'): Response {
    return this.error(res, message, 403);
  }

  // Internal server error
  protected serverError(res: Response, error: unknown): Response {
    console.error('Server error:', error);
    const message = error instanceof Error ? error.message : 'Internal server error';
    return this.error(res, message, 500);
  }

  // Handle async controller methods
  protected handleAsync(
    fn: (req: any, res: Response) => Promise<Response>
  ): (req: any, res: Response) => Promise<Response | void> {
    return async (req, res) => {
      try {
        return await fn(req, res);
      } catch (error) {
        return this.serverError(res, error);
      }
    };
  }
}
