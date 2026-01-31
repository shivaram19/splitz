import { Response } from 'express';
import { BaseController } from './base.controller.js';
import { transactionService } from '../services/index.js';
import { AuthenticatedRequest } from '../types/index.js';

class TransactionController extends BaseController {
  // Create transaction (initiate payment)
  create = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const { receiverId, amount, method, note } = req.body;

    if (!receiverId || !amount) {
      return this.error(res, 'Receiver ID and amount are required');
    }

    if (amount <= 0) {
      return this.error(res, 'Amount must be positive');
    }

    try {
      const transaction = await transactionService.createTransaction(userId, {
        receiverId,
        amount,
        method,
        note,
      });
      return this.created(res, transaction, 'Payment initiated');
    } catch (error) {
      if (error instanceof Error) {
        return this.error(res, error.message);
      }
      throw error;
    }
  });

  // Get transaction by ID
  getById = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const transaction = await transactionService.findById(id);

    if (!transaction) {
      return this.notFound(res, 'Transaction not found');
    }

    return this.success(res, transaction);
  });

  // Get user's transactions
  getMyTransactions = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const { page, limit, status } = req.query;

    const result = await transactionService.getUserTransactions(userId, {
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      status: status as any,
    });

    return this.successWithMeta(res, result.data, result.meta);
  });

  // Settle transaction
  settle = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;
    const { referenceId } = req.body;

    try {
      const transaction = await transactionService.settleTransaction(id, userId, referenceId);
      return this.success(res, transaction, 'Payment settled');
    } catch (error) {
      if (error instanceof Error) {
        return this.error(res, error.message);
      }
      throw error;
    }
  });

  // Cancel transaction
  cancel = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;

    try {
      const transaction = await transactionService.cancelTransaction(id, userId);
      return this.success(res, transaction, 'Payment cancelled');
    } catch (error) {
      if (error instanceof Error) {
        return this.error(res, error.message);
      }
      throw error;
    }
  });
}

export const transactionController = new TransactionController();
