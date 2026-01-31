import { Response } from 'express';
import { BaseController } from './base.controller.js';
import { userService } from '../services/index.js';
import { AuthenticatedRequest } from '../types/index.js';

class UserController extends BaseController {
  // Get current user profile
  getMe = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const user = await userService.findByIdWithRelations(userId);

    if (!user) {
      return this.notFound(res, 'User not found');
    }

    return this.success(res, user);
  });

  // Get user by ID
  getById = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const user = await userService.findByIdWithRelations(id);

    if (!user) {
      return this.notFound(res, 'User not found');
    }

    return this.success(res, user);
  });

  // Update current user
  updateMe = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const { displayName, avatarUrl, upiId, email } = req.body;

    const user = await userService.update(userId, {
      displayName,
      avatarUrl,
      upiId,
      email,
    });

    return this.success(res, user, 'Profile updated');
  });

  // Get balance summary
  getBalance = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const balance = await userService.getBalanceSummary(userId);
    return this.success(res, balance);
  });

  // Get friend balances
  getFriendBalances = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const balances = await userService.getFriendBalances(userId);
    return this.success(res, balances);
  });

  // Search users
  searchUsers = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const { q } = req.query;

    if (!q || typeof q !== 'string' || q.length < 2) {
      return this.error(res, 'Search query must be at least 2 characters');
    }

    const users = await userService.searchUsers(q, userId);
    return this.success(res, users);
  });

  // Add friend
  addFriend = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const { friendId } = req.body;

    if (!friendId) {
      return this.error(res, 'Friend ID is required');
    }

    if (friendId === userId) {
      return this.error(res, 'Cannot add yourself as friend');
    }

    try {
      const friendship = await userService.addFriend(userId, friendId);
      return this.created(res, friendship, 'Friend added');
    } catch (error) {
      if (error instanceof Error && error.message === 'Already friends') {
        return this.error(res, 'Already friends');
      }
      throw error;
    }
  });

  // Get friends list
  getFriends = this.handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const friends = await userService.getFriendBalances(userId);
    return this.success(res, friends);
  });
}

export const userController = new UserController();
