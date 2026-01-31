import { Response } from 'express';
import { BaseController } from './base.controller.js';
import { groupService } from '../services/index.js';
import { AuthenticatedRequest } from '../types/index.js';

class GroupController extends BaseController {
  // Create group
  create = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const { name, description, emoji, memberIds } = req.body;

    if (!name) {
      return this.error(res, 'Group name is required');
    }

    const group = await groupService.createWithMembers(userId, {
      name,
      description,
      emoji,
      memberIds: memberIds || [],
    });

    const fullGroup = await groupService.findByIdWithDetails(group.id);
    return this.created(res, fullGroup, 'Group created');
  });

  // Get group by ID
  getById = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const group = await groupService.findByIdWithDetails(id);

    if (!group) {
      return this.notFound(res, 'Group not found');
    }

    return this.success(res, group);
  });

  // Get user's groups
  getMyGroups = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const groups = await groupService.getUserGroups(userId);
    return this.success(res, groups);
  });

  // Update group
  update = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { name, description, emoji, simplifyDebts } = req.body;

    const group = await groupService.findById(id);
    if (!group) {
      return this.notFound(res, 'Group not found');
    }

    const updated = await groupService.update(id, {
      name,
      description,
      emoji,
      simplifyDebts,
    });

    return this.success(res, updated, 'Group updated');
  });

  // Add member
  addMember = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;
    const { memberId } = req.body;

    if (!memberId) {
      return this.error(res, 'Member ID is required');
    }

    try {
      const member = await groupService.addMember(id, memberId, userId);
      return this.created(res, member, 'Member added');
    } catch (error) {
      if (error instanceof Error) {
        return this.error(res, error.message);
      }
      throw error;
    }
  });

  // Remove member
  removeMember = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const { id, memberId } = req.params;

    try {
      await groupService.removeMember(id, memberId, userId);
      return this.success(res, null, 'Member removed');
    } catch (error) {
      if (error instanceof Error) {
        return this.error(res, error.message);
      }
      throw error;
    }
  });

  // Get group balances
  getBalances = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const balances = await groupService.getGroupBalances(id);
    return this.success(res, balances);
  });

  // Get simplified debts
  getSimplifiedDebts = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const settlements = await groupService.simplifyDebts(id);
    return this.success(res, settlements);
  });

  // Delete group
  delete = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;

    const group = await groupService.findById(id);
    if (!group) {
      return this.notFound(res, 'Group not found');
    }

    // Only creator can delete
    if (group.creatorId !== userId) {
      return this.forbidden(res, 'Only group creator can delete the group');
    }

    await groupService.delete(id);
    return this.success(res, null, 'Group deleted');
  });
}

export const groupController = new GroupController();
