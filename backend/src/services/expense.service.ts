import { Expense, Split } from '@prisma/client';
import { BaseService, ServiceUtils } from './base.service.js';
import { CreateExpenseDTO, UpdateExpenseDTO, ExpenseFilters, SplitType } from '../types/index.js';
import { userService } from './user.service.js';

export class ExpenseService extends BaseService<Expense, CreateExpenseDTO, UpdateExpenseDTO> {
  protected modelName = 'expense';

  // Create expense with splits - main business logic
  async createWithSplits(creatorId: string, data: CreateExpenseDTO) {
    const { splits, ...expenseData } = data;

    // Calculate split amounts based on type
    const calculatedSplits = ServiceUtils.calculateSplits(
      expenseData.amount,
      splits,
      expenseData.splitType
    );

    // Create expense and splits in transaction
    const expense = await this.prisma.$transaction(async (tx) => {
      // Create the expense
      const newExpense = await tx.expense.create({
        data: {
          description: expenseData.description,
          amount: expenseData.amount,
          category: expenseData.category || 'general',
          emoji: expenseData.emoji || '💸',
          notes: expenseData.notes,
          splitType: expenseData.splitType,
          creatorId,
          payerId: expenseData.payerId,
          groupId: expenseData.groupId,
        },
      });

      // Create splits
      await tx.split.createMany({
        data: calculatedSplits.map((split) => ({
          expenseId: newExpense.id,
          userId: split.userId,
          amount: ServiceUtils.roundCurrency(split.amount),
          status: split.userId === expenseData.payerId ? 'SETTLED' : 'PENDING',
          settledAt: split.userId === expenseData.payerId ? new Date() : null,
        })),
      });

      // Create activity
      await tx.activity.create({
        data: {
          userId: creatorId,
          action: 'created_expense',
          description: `added "${expenseData.description}" - ₹${expenseData.amount}`,
          expenseId: newExpense.id,
          groupId: expenseData.groupId,
        },
      });

      // Create notifications for all split participants (except payer)
      const notifications = calculatedSplits
        .filter((s) => s.userId !== expenseData.payerId)
        .map((s) => ({
          userId: s.userId,
          type: 'SPLIT_REQUEST' as const,
          title: 'New expense added',
          message: `You owe ₹${ServiceUtils.roundCurrency(s.amount)} for "${expenseData.description}"`,
          data: { expenseId: newExpense.id },
        }));

      if (notifications.length > 0) {
        await tx.notification.createMany({ data: notifications });
      }

      return newExpense;
    });

    // Recalculate balances for all involved users
    const userIds = [...new Set([data.payerId, ...splits.map((s) => s.userId)])];
    await Promise.all(userIds.map((id) => userService.recalculateBalances(id)));

    return this.findByIdWithSplits(expense.id);
  }

  // Get expense with all relations
  async findByIdWithSplits(id: string) {
    return this.prisma.expense.findUnique({
      where: { id },
      include: {
        creator: {
          select: { id: true, displayName: true, username: true, avatarUrl: true },
        },
        payer: {
          select: { id: true, displayName: true, username: true, avatarUrl: true },
        },
        group: {
          select: { id: true, name: true, emoji: true },
        },
        splits: {
          include: {
            user: {
              select: { id: true, displayName: true, username: true, avatarUrl: true },
            },
          },
        },
      },
    });
  }

  // Get user's expenses with filters
  async getUserExpenses(userId: string, filters: ExpenseFilters = {}) {
    const { page = 1, limit = 20, groupId, category, startDate, endDate, status } = filters;
    const skip = (page - 1) * limit;

    const where: any = {
      OR: [
        { creatorId: userId },
        { payerId: userId },
        { splits: { some: { userId } } },
      ],
    };

    if (groupId) where.groupId = groupId;
    if (category) where.category = category;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }
    if (status) {
      where.splits = { some: { userId, status } };
    }

    const [expenses, total] = await Promise.all([
      this.prisma.expense.findMany({
        where,
        include: {
          payer: {
            select: { id: true, displayName: true, avatarUrl: true },
          },
          group: {
            select: { id: true, name: true, emoji: true },
          },
          splits: {
            where: { userId },
            select: { amount: true, status: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.expense.count({ where }),
    ]);

    return {
      data: expenses,
      meta: ServiceUtils.paginationMeta(page, limit, total),
    };
  }

  // Get group expenses
  async getGroupExpenses(groupId: string, filters: ExpenseFilters = {}) {
    const { page = 1, limit = 20, category, startDate, endDate } = filters;
    const skip = (page - 1) * limit;

    const where: any = { groupId };
    if (category) where.category = category;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const [expenses, total] = await Promise.all([
      this.prisma.expense.findMany({
        where,
        include: {
          payer: {
            select: { id: true, displayName: true, avatarUrl: true },
          },
          splits: {
            include: {
              user: {
                select: { id: true, displayName: true, avatarUrl: true },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.expense.count({ where }),
    ]);

    return {
      data: expenses,
      meta: ServiceUtils.paginationMeta(page, limit, total),
    };
  }

  // Settle a split
  async settleSplit(expenseId: string, userId: string, settledByUserId: string) {
    const split = await this.prisma.split.findUnique({
      where: {
        expenseId_userId: { expenseId, userId },
      },
      include: {
        expense: true,
      },
    });

    if (!split) {
      throw new Error('Split not found');
    }

    if (split.status === 'SETTLED') {
      throw new Error('Split already settled');
    }

    const updatedSplit = await this.prisma.$transaction(async (tx) => {
      // Update split status
      const settled = await tx.split.update({
        where: { id: split.id },
        data: {
          status: 'SETTLED',
          settledAt: new Date(),
        },
      });

      // Create activity
      await tx.activity.create({
        data: {
          userId: settledByUserId,
          action: 'settled_split',
          description: `settled ₹${split.amount} for "${split.expense.description}"`,
          expenseId,
        },
      });

      // Create notification for the payer
      await tx.notification.create({
        data: {
          userId: split.expense.payerId,
          type: 'PAYMENT_RECEIVED',
          title: 'Payment received',
          message: `₹${split.amount} received for "${split.expense.description}"`,
          data: { expenseId, splitId: split.id },
        },
      });

      return settled;
    });

    // Recalculate balances
    await userService.recalculateBalances(userId);
    await userService.recalculateBalances(split.expense.payerId);

    return updatedSplit;
  }

  // Get expense categories with counts
  async getCategoriesWithCounts(userId: string) {
    const categories = await this.prisma.expense.groupBy({
      by: ['category', 'emoji'],
      where: {
        OR: [
          { creatorId: userId },
          { payerId: userId },
          { splits: { some: { userId } } },
        ],
      },
      _count: true,
      _sum: { amount: true },
    });

    return categories.map((c) => ({
      category: c.category,
      emoji: c.emoji,
      count: c._count,
      totalAmount: c._sum.amount || 0,
    }));
  }
}

export const expenseService = new ExpenseService();
