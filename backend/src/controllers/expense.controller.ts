import { Response } from 'express';
import { BaseController } from './base.controller.js';
import { expenseService } from '../services/index.js';
import { AuthenticatedRequest, SplitType } from '../types/index.js';

class ExpenseController extends BaseController {
  // Create expense
  create = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const { description, amount, category, emoji, notes, splitType, payerId, groupId, splits } = req.body;

    // Validation
    if (!description || !amount || !splits || splits.length === 0) {
      return this.error(res, 'Description, amount, and splits are required');
    }

    if (amount <= 0) {
      return this.error(res, 'Amount must be positive');
    }

    const expense = await expenseService.createWithSplits(userId, {
      description,
      amount,
      category,
      emoji,
      notes,
      splitType: splitType || SplitType.EQUAL,
      payerId: payerId || userId,
      groupId,
      splits,
    });

    return this.created(res, expense, 'Expense created');
  });

  // Get expense by ID
  getById = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const expense = await expenseService.findByIdWithSplits(id);

    if (!expense) {
      return this.notFound(res, 'Expense not found');
    }

    return this.success(res, expense);
  });

  // Get user's expenses
  getMyExpenses = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const { page, limit, groupId, category, startDate, endDate, status } = req.query;

    const result = await expenseService.getUserExpenses(userId, {
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      groupId: groupId as string,
      category: category as string,
      startDate: startDate as string,
      endDate: endDate as string,
      status: status as any,
    });

    return this.successWithMeta(res, result.data, result.meta);
  });

  // Get group expenses
  getGroupExpenses = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { groupId } = req.params;
    const { page, limit, category, startDate, endDate } = req.query;

    const result = await expenseService.getGroupExpenses(groupId, {
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      category: category as string,
      startDate: startDate as string,
      endDate: endDate as string,
    });

    return this.successWithMeta(res, result.data, result.meta);
  });

  // Settle a split
  settleSplit = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const { expenseId, splitUserId } = req.params;

    try {
      const split = await expenseService.settleSplit(expenseId, splitUserId, userId);
      return this.success(res, split, 'Split settled');
    } catch (error) {
      if (error instanceof Error) {
        return this.error(res, error.message);
      }
      throw error;
    }
  });

  // Update expense
  update = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { description, amount, category, notes } = req.body;

    const expense = await expenseService.findById(id);
    if (!expense) {
      return this.notFound(res, 'Expense not found');
    }

    const updated = await expenseService.update(id, {
      description,
      amount,
      category,
      notes,
    });

    return this.success(res, updated, 'Expense updated');
  });

  // Delete expense
  delete = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;

    const expense = await expenseService.findById(id);
    if (!expense) {
      return this.notFound(res, 'Expense not found');
    }

    await expenseService.delete(id);
    return this.success(res, null, 'Expense deleted');
  });

  // Get categories
  getCategories = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const categories = await expenseService.getCategoriesWithCounts(userId);
    return this.success(res, categories);
  });
}

export const expenseController = new ExpenseController();
