import { Transaction } from '@prisma/client';
import { BaseService, ServiceUtils } from './base.service.js';
import { CreateTransactionDTO, PaginationQuery, TransactionStatus } from '../types/index.js';
import { userService } from './user.service.js';

interface UpdateTransactionDTO {
  status?: TransactionStatus;
  referenceId?: string;
  settledAt?: Date;
}

export class TransactionService extends BaseService<Transaction, CreateTransactionDTO, UpdateTransactionDTO> {
  protected modelName = 'transaction';

  // Create a new transaction (payment)
  async createTransaction(senderId: string, data: CreateTransactionDTO) {
    const { receiverId, amount, method = 'UPI', note } = data;

    // Validate receiver exists
    const receiver = await userService.findById(receiverId);
    if (!receiver) {
      throw new Error('Receiver not found');
    }

    if (senderId === receiverId) {
      throw new Error('Cannot send payment to yourself');
    }

    return this.prisma.$transaction(async (tx) => {
      // Create transaction
      const transaction = await tx.transaction.create({
        data: {
          senderId,
          receiverId,
          amount: ServiceUtils.roundCurrency(amount),
          method,
          note,
          status: 'PENDING',
        },
      });

      // Create activity
      await tx.activity.create({
        data: {
          userId: senderId,
          action: 'initiated_payment',
          description: `initiated payment of ₹${amount}`,
        },
      });

      // Notify receiver
      await tx.notification.create({
        data: {
          userId: receiverId,
          type: 'SPLIT_REQUEST',
          title: 'Payment initiated',
          message: `₹${amount} payment initiated${note ? `: ${note}` : ''}`,
          data: { transactionId: transaction.id },
        },
      });

      return transaction;
    });
  }

  // Settle a transaction
  async settleTransaction(transactionId: string, userId: string, referenceId?: string) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id: transactionId },
      include: {
        sender: { select: { id: true, displayName: true } },
        receiver: { select: { id: true, displayName: true } },
      },
    });

    if (!transaction) {
      throw new Error('Transaction not found');
    }

    if (transaction.status === 'SETTLED') {
      throw new Error('Transaction already settled');
    }

    // Only sender or receiver can settle
    if (transaction.senderId !== userId && transaction.receiverId !== userId) {
      throw new Error('Not authorized to settle this transaction');
    }

    return this.prisma.$transaction(async (tx) => {
      const settled = await tx.transaction.update({
        where: { id: transactionId },
        data: {
          status: 'SETTLED',
          settledAt: new Date(),
          referenceId,
        },
      });

      // Update friendship balance
      await userService.updateFriendshipBalance(
        transaction.senderId,
        transaction.receiverId,
        transaction.amount
      );

      // Create activity
      await tx.activity.create({
        data: {
          userId,
          action: 'settled_payment',
          description: `settled payment of ₹${transaction.amount}`,
        },
      });

      // Notify the other party
      const notifyUserId = userId === transaction.senderId 
        ? transaction.receiverId 
        : transaction.senderId;

      await tx.notification.create({
        data: {
          userId: notifyUserId,
          type: 'SETTLEMENT',
          title: 'Payment settled',
          message: `₹${transaction.amount} payment has been settled`,
          data: { transactionId },
        },
      });

      // Recalculate balances
      await userService.recalculateBalances(transaction.senderId);
      await userService.recalculateBalances(transaction.receiverId);

      return settled;
    });
  }

  // Get user's transactions
  async getUserTransactions(userId: string, filters: PaginationQuery & { status?: TransactionStatus } = {}) {
    const { page = 1, limit = 20, status } = filters;
    const skip = (page - 1) * limit;

    const where: any = {
      OR: [{ senderId: userId }, { receiverId: userId }],
    };

    if (status) {
      where.status = status;
    }

    const [transactions, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        include: {
          sender: {
            select: { id: true, displayName: true, username: true, avatarUrl: true },
          },
          receiver: {
            select: { id: true, displayName: true, username: true, avatarUrl: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.transaction.count({ where }),
    ]);

    // Add direction flag for easier frontend consumption
    const enrichedTransactions = transactions.map((t) => ({
      ...t,
      direction: t.senderId === userId ? 'sent' : 'received',
      otherUser: t.senderId === userId ? t.receiver : t.sender,
    }));

    return {
      data: enrichedTransactions,
      meta: ServiceUtils.paginationMeta(page, limit, total),
    };
  }

  // Get transactions between two users
  async getTransactionsBetweenUsers(userId1: string, userId2: string, limit = 10) {
    return this.prisma.transaction.findMany({
      where: {
        OR: [
          { senderId: userId1, receiverId: userId2 },
          { senderId: userId2, receiverId: userId1 },
        ],
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  // Cancel a pending transaction
  async cancelTransaction(transactionId: string, userId: string) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id: transactionId },
    });

    if (!transaction) {
      throw new Error('Transaction not found');
    }

    if (transaction.status !== 'PENDING') {
      throw new Error('Can only cancel pending transactions');
    }

    if (transaction.senderId !== userId) {
      throw new Error('Only sender can cancel transaction');
    }

    return this.prisma.$transaction(async (tx) => {
      const cancelled = await tx.transaction.update({
        where: { id: transactionId },
        data: { status: 'CANCELLED' },
      });

      await tx.notification.create({
        data: {
          userId: transaction.receiverId,
          type: 'SETTLEMENT',
          title: 'Payment cancelled',
          message: `₹${transaction.amount} payment has been cancelled`,
          data: { transactionId },
        },
      });

      return cancelled;
    });
  }
}

export const transactionService = new TransactionService();
