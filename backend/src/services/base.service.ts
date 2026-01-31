import { prisma } from '../config/database.js';
import { PaginationQuery } from '../types/index.js';

// Abstract Base Service - DRY principle for common operations
export abstract class BaseService<T, CreateDTO, UpdateDTO> {
  protected prisma = prisma;
  protected abstract modelName: string;

  // Get the Prisma model dynamically
  protected get model() {
    return (this.prisma as any)[this.modelName];
  }

  // Common find by ID
  async findById(id: string): Promise<T | null> {
    return this.model.findUnique({ where: { id } });
  }

  // Common find many with pagination
  async findMany(
    options: PaginationQuery & { where?: Record<string, unknown> } = {}
  ): Promise<{ data: T[]; total: number; hasMore: boolean }> {
    const { page = 1, limit = 20, where = {} } = options;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.model.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.model.count({ where }),
    ]);

    return {
      data,
      total,
      hasMore: skip + data.length < total,
    };
  }

  // Common create
  async create(data: CreateDTO): Promise<T> {
    return this.model.create({ data });
  }

  // Common update
  async update(id: string, data: UpdateDTO): Promise<T> {
    return this.model.update({
      where: { id },
      data,
    });
  }

  // Common delete
  async delete(id: string): Promise<T> {
    return this.model.delete({ where: { id } });
  }

  // Check if exists
  async exists(id: string): Promise<boolean> {
    const count = await this.model.count({ where: { id } });
    return count > 0;
  }
}

// Utility class for common operations - KISS principle
export class ServiceUtils {
  // Calculate split amounts based on type
  static calculateSplits(
    totalAmount: number,
    splits: { userId: string; percentage?: number; shares?: number; amount?: number }[],
    splitType: 'EQUAL' | 'PERCENTAGE' | 'EXACT' | 'SHARES'
  ): { userId: string; amount: number }[] {
    switch (splitType) {
      case 'EQUAL':
        const equalAmount = totalAmount / splits.length;
        return splits.map((s) => ({ userId: s.userId, amount: equalAmount }));

      case 'PERCENTAGE':
        return splits.map((s) => ({
          userId: s.userId,
          amount: (totalAmount * (s.percentage || 0)) / 100,
        }));

      case 'EXACT':
        return splits.map((s) => ({
          userId: s.userId,
          amount: s.amount || 0,
        }));

      case 'SHARES':
        const totalShares = splits.reduce((sum, s) => sum + (s.shares || 1), 0);
        return splits.map((s) => ({
          userId: s.userId,
          amount: (totalAmount * (s.shares || 1)) / totalShares,
        }));

      default:
        return splits.map((s) => ({ userId: s.userId, amount: s.amount || 0 }));
    }
  }

  // Round to 2 decimal places for currency
  static roundCurrency(amount: number): number {
    return Math.round(amount * 100) / 100;
  }

  // Generate pagination meta
  static paginationMeta(page: number, limit: number, total: number) {
    return {
      page,
      limit,
      total,
      hasMore: page * limit < total,
      totalPages: Math.ceil(total / limit),
    };
  }
}
