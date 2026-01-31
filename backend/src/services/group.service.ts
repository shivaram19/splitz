import { Group } from '@prisma/client';
import { BaseService, ServiceUtils } from './base.service.js';
import { CreateGroupDTO, UpdateGroupDTO, GroupBalance } from '../types/index.js';

export class GroupService extends BaseService<Group, CreateGroupDTO, UpdateGroupDTO> {
  protected modelName = 'group';

  // Create group with initial members
  async createWithMembers(creatorId: string, data: CreateGroupDTO) {
    const { memberIds, ...groupData } = data;

    // Ensure creator is included in members
    const allMemberIds = [...new Set([creatorId, ...memberIds])];

    return this.prisma.$transaction(async (tx) => {
      // Create group
      const group = await tx.group.create({
        data: {
          name: groupData.name,
          description: groupData.description,
          emoji: groupData.emoji || '👥',
          creatorId,
        },
      });

      // Add members
      await tx.groupMember.createMany({
        data: allMemberIds.map((userId, index) => ({
          groupId: group.id,
          userId,
          isAdmin: userId === creatorId,
          balance: 0,
        })),
      });

      // Create activity
      await tx.activity.create({
        data: {
          userId: creatorId,
          action: 'created_group',
          description: `created group "${groupData.name}"`,
          groupId: group.id,
        },
      });

      // Notify members
      const notifications = allMemberIds
        .filter((id) => id !== creatorId)
        .map((userId) => ({
          userId,
          type: 'GROUP_INVITE' as const,
          title: 'Added to group',
          message: `You were added to "${groupData.name}"`,
          data: { groupId: group.id },
        }));

      if (notifications.length > 0) {
        await tx.notification.createMany({ data: notifications });
      }

      return group;
    });
  }

  // Get group with all relations
  async findByIdWithDetails(id: string) {
    return this.prisma.group.findUnique({
      where: { id },
      include: {
        creator: {
          select: { id: true, displayName: true, avatarUrl: true },
        },
        members: {
          include: {
            user: {
              select: { id: true, displayName: true, username: true, avatarUrl: true },
            },
          },
          orderBy: { joinedAt: 'asc' },
        },
        _count: {
          select: { expenses: true },
        },
      },
    });
  }

  // Get user's groups
  async getUserGroups(userId: string) {
    const memberships = await this.prisma.groupMember.findMany({
      where: { userId },
      include: {
        group: {
          include: {
            members: {
              include: {
                user: {
                  select: { id: true, displayName: true, avatarUrl: true },
                },
              },
              take: 5,
            },
            _count: {
              select: { members: true, expenses: true },
            },
          },
        },
      },
      orderBy: { joinedAt: 'desc' },
    });

    return memberships.map((m) => ({
      ...m.group,
      userBalance: m.balance,
      isAdmin: m.isAdmin,
    }));
  }

  // Add member to group
  async addMember(groupId: string, userId: string, addedByUserId: string) {
    // Check if already a member
    const existing = await this.prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId, userId } },
    });

    if (existing) {
      throw new Error('User is already a member');
    }

    const group = await this.prisma.group.findUnique({ where: { id: groupId } });
    if (!group) {
      throw new Error('Group not found');
    }

    return this.prisma.$transaction(async (tx) => {
      const member = await tx.groupMember.create({
        data: {
          groupId,
          userId,
          balance: 0,
        },
      });

      await tx.activity.create({
        data: {
          userId: addedByUserId,
          action: 'added_member',
          description: `added a new member to the group`,
          groupId,
        },
      });

      await tx.notification.create({
        data: {
          userId,
          type: 'GROUP_INVITE',
          title: 'Added to group',
          message: `You were added to "${group.name}"`,
          data: { groupId },
        },
      });

      return member;
    });
  }

  // Remove member from group
  async removeMember(groupId: string, userId: string, removedByUserId: string) {
    const member = await this.prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId, userId } },
    });

    if (!member) {
      throw new Error('User is not a member');
    }

    // Check if member has unsettled balance
    if (member.balance !== 0) {
      throw new Error('Cannot remove member with unsettled balance');
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.groupMember.delete({
        where: { groupId_userId: { groupId, userId } },
      });

      await tx.activity.create({
        data: {
          userId: removedByUserId,
          action: 'removed_member',
          description: `removed a member from the group`,
          groupId,
        },
      });

      return { success: true };
    });
  }

  // Get group balances (who owes whom)
  async getGroupBalances(groupId: string) {
    const members = await this.prisma.groupMember.findMany({
      where: { groupId },
      include: {
        user: {
          select: { id: true, displayName: true, avatarUrl: true },
        },
      },
    });

    return members.map((m) => ({
      userId: m.userId,
      userName: m.user.displayName,
      userAvatar: m.user.avatarUrl,
      balance: m.balance,
    }));
  }

  // Calculate simplified debts for a group
  async simplifyDebts(groupId: string) {
    const balances = await this.getGroupBalances(groupId);
    
    // Separate into creditors (positive balance) and debtors (negative balance)
    const creditors = balances.filter((b) => b.balance > 0).sort((a, b) => b.balance - a.balance);
    const debtors = balances.filter((b) => b.balance < 0).sort((a, b) => a.balance - b.balance);

    const settlements: { from: string; to: string; amount: number }[] = [];

    let i = 0;
    let j = 0;

    while (i < debtors.length && j < creditors.length) {
      const debtor = debtors[i];
      const creditor = creditors[j];

      const amount = Math.min(-debtor.balance, creditor.balance);

      if (amount > 0.01) {
        settlements.push({
          from: debtor.userId,
          to: creditor.userId,
          amount: ServiceUtils.roundCurrency(amount),
        });
      }

      debtor.balance += amount;
      creditor.balance -= amount;

      if (Math.abs(debtor.balance) < 0.01) i++;
      if (Math.abs(creditor.balance) < 0.01) j++;
    }

    return settlements;
  }

  // Update member balances after expense
  async updateMemberBalances(groupId: string, payerId: string, splits: { userId: string; amount: number }[]) {
    const updates = splits.map((split) => {
      // Payer's balance increases (others owe them)
      // Other members' balance decreases (they owe)
      const balanceChange = split.userId === payerId 
        ? splits.reduce((sum, s) => sum + (s.userId !== payerId ? s.amount : 0), 0)
        : -split.amount;

      return this.prisma.groupMember.update({
        where: { groupId_userId: { groupId, userId: split.userId } },
        data: { balance: { increment: balanceChange } },
      });
    });

    await Promise.all(updates);
  }
}

export const groupService = new GroupService();
