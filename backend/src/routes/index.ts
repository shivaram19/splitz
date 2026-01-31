import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware.js';
import {
  authController,
  userController,
  groupController,
  expenseController,
  transactionController,
} from '../controllers/index.js';

const router = Router();

// ============== Auth Routes (Public) ==============
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.post('/auth/request-otp', authController.requestOTP);
router.post('/auth/verify-otp', authController.verifyOTPAndLogin);
router.get('/auth/verify', authController.verifyToken);

// ============== Protected Routes ==============
// All routes below require authentication
router.use(authMiddleware);

// User Routes
router.get('/users/me', userController.getMe);
router.put('/users/me', userController.updateMe);
router.get('/users/me/balance', userController.getBalance);
router.get('/users/me/friends', userController.getFriends);
router.get('/users/me/friend-balances', userController.getFriendBalances);
router.get('/users/search', userController.searchUsers);
router.post('/users/friends', userController.addFriend);
router.get('/users/:id', userController.getById);

// Group Routes
router.post('/groups', groupController.create);
router.get('/groups', groupController.getMyGroups);
router.get('/groups/:id', groupController.getById);
router.put('/groups/:id', groupController.update);
router.delete('/groups/:id', groupController.delete);
router.post('/groups/:id/members', groupController.addMember);
router.delete('/groups/:id/members/:memberId', groupController.removeMember);
router.get('/groups/:id/balances', groupController.getBalances);
router.get('/groups/:id/simplified-debts', groupController.getSimplifiedDebts);

// Expense Routes
router.post('/expenses', expenseController.create);
router.get('/expenses', expenseController.getMyExpenses);
router.get('/expenses/categories', expenseController.getCategories);
router.get('/expenses/:id', expenseController.getById);
router.put('/expenses/:id', expenseController.update);
router.delete('/expenses/:id', expenseController.delete);
router.post('/expenses/:expenseId/splits/:splitUserId/settle', expenseController.settleSplit);
router.get('/groups/:groupId/expenses', expenseController.getGroupExpenses);

// Transaction Routes
router.post('/transactions', transactionController.create);
router.get('/transactions', transactionController.getMyTransactions);
router.get('/transactions/:id', transactionController.getById);
router.post('/transactions/:id/settle', transactionController.settle);
router.post('/transactions/:id/cancel', transactionController.cancel);

export default router;
