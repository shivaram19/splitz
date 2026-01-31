import { User } from '@prisma/client';
import { BaseService } from './base.service.js';
import { CreateUserDTO, UpdateUserDTO, BalanceSummary, FriendBalance } from '../types/index.js';

export class UserService extends BaseService<User, CreateUserDTO, UpdateUserDTO> {
  protected modelName = 'user';

  // Find by phone (for auth)
  async findByPhone(phone: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { phone } });
  }

  // Find by username
  async findByUsername(username: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { username } });
  }

  // Get user with all relations
  async findByIdWithRelations(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        groups: {
          include: {
            group: true,
          },
        },
        friendsInitiated: {
          include: {
            friend: {
              select: {
                id: true,
                displayName: true,
                username: true,
                avatarUrl: true,
              },
            },
          },
        },
        friendsReceived: {
          include: {
            user: {
              select: {
                id: true,
                displayName: true,
                username: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });
  }

  // Get user's balance summary
  async getBalanceSummary(userId: string): Promise<BalanceSummary> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        totalOwed: true,
        totalOwing: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return {
      totalOwed: user.totalOwed,
      totalOwing: user.totalOwing,
      netBalance: user.totalOwed - user.totalOwing,
    };
  }

  // Get balances with friends
  async getFriendBalances(userId: string): Promise<FriendBalance[]> {
    const friendships = await this.prisma.friendship.findMany({
      where: {
        OR: [{ userId }, { friendId: userId }],
      },
      include: {
        user: {
          select: { id: true, displayName: true, avatarUrl: true },
        },
        friend: {
          select: { id: true, displayName: true, avatarUrl: true },
        },
      },
    });

    return friendships.map((f) => {
      const isInitiator = f.userId === userId;
      const friend = isInitiator ? f.friend : f.user;
      const balance = isInitiator ? f.balance : -f.balance;

      return {
        friendId: friend.id,
        friendName: friend.displayName,
        friendAvatar: friend.avatarUrl || undefined,
        balance,
      };
    });
  }

  // Search users by username or phone
  async searchUsers(query: string, excludeUserId?: string) {
    return this.prisma.user.findMany({
      where: {
        AND: [
          excludeUserId ? { id: { not: excludeUserId } } : {},
          {
            OR: [
              { username: { contains: query, mode: 'insensitive' } },
              { displayName: { contains: query, mode: 'insensitive' } },
              { phone: { contains: query } },
            ],
          },
        ],
      },
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        phone: true,
      },
      take: 10,
    });
  }

  // Add friend
  async addFriend(userId: string, friendId: string) {
    // Check if already friends
    const existing = await this.prisma.friendship.findFirst({
      where: {
        OR: [
          { userId, friendId },
          { userId: friendId, friendId: userId },
        ],
      },
    });

    if (existing) {
      throw new Error('Already friends');
    }

    return this.prisma.friendship.create({
      data: {
        userId,
        friendId,
        balance: 0,
      },
    });
  }

  // Update friendship balance
  async updateFriendshipBalance(userId: string, friendId: string, amount: number) {
    const friendship = await this.prisma.friendship.findFirst({
      where: {
        OR: [
          { userId, friendId },
          { userId: friendId, friendId: userId },
        ],
      },
    });

    if (!friendship) {
      throw new Error('Friendship not found');
    }

    const isInitiator = friendship.userId === userId;
    const balanceChange = isInitiator ? amount : -amount;

    return this.prisma.friendship.update({
      where: { id: friendship.id },
      data: {
        balance: { increment: balanceChange },
      },
    });
  }

  // Recalculate user balances from splits
  async recalculateBalances(userId: string) {
    // Money others owe this user (from expenses they paid)
    const owedResult = await this.prisma.split.aggregate({
      where: {
        expense: { payerId: userId },
        userId: { not: userId },
        status: 'PENDING',
      },
      _sum: { amount: true },
    });

    // Money this user owes others
    const owingResult = await this.prisma.split.aggregate({
      where: {
        userId,
        expense: { payerId: { not: userId } },
        status: 'PENDING',
      },
      _sum: { amount: true },
    });

    return this.prisma.user.update({
      where: { id: userId },
      data: {
        totalOwed: owedResult._sum.amount || 0,
        totalOwing: owingResult._sum.amount || 0,
      },
    });
  }
}

export const userService = new UserService();
