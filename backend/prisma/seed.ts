import { PrismaClient, SplitType, TransactionStatus, PaymentMethod, NotificationType } from '@prisma/client';

const prisma = new PrismaClient();

// ============== SEED DATA ==============
const users = [
  {
    phone: '+919876543210',
    email: 'arjun@gmail.com',
    username: 'arjun_k',
    displayName: 'Arjun Kumar',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=arjun',
    upiId: 'arjun@upi',
  },
  {
    phone: '+919876543211',
    email: 'priya@gmail.com',
    username: 'priya_s',
    displayName: 'Priya Sharma',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=priya',
    upiId: 'priya@upi',
  },
  {
    phone: '+919876543212',
    email: 'rahul@gmail.com',
    username: 'rahul_m',
    displayName: 'Rahul Mehta',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rahul',
    upiId: 'rahul@upi',
  },
  {
    phone: '+919876543213',
    email: 'sneha@gmail.com',
    username: 'sneha_r',
    displayName: 'Sneha Reddy',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sneha',
    upiId: 'sneha@upi',
  },
  {
    phone: '+919876543214',
    email: 'vikram@gmail.com',
    username: 'vikram_p',
    displayName: 'Vikram Patel',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=vikram',
    upiId: 'vikram@upi',
  },
  {
    phone: '+919876543215',
    email: 'ananya@gmail.com',
    username: 'ananya_g',
    displayName: 'Ananya Gupta',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ananya',
    upiId: 'ananya@upi',
  },
];

const groups = [
  {
    name: 'Goa Trip 2024 🏖️',
    description: 'Beach vibes and good times',
    emoji: '🏖️',
  },
  {
    name: 'Flat 302 Expenses',
    description: 'Monthly rent, bills, groceries',
    emoji: '🏠',
  },
  {
    name: 'Weekend Foodies',
    description: 'Cafe hopping crew',
    emoji: '🍕',
  },
  {
    name: 'Office Lunch Gang',
    description: 'Daily dabba expenses',
    emoji: '🍱',
  },
];

const expenseCategories = [
  { name: 'food', emoji: '🍕' },
  { name: 'drinks', emoji: '🍻' },
  { name: 'transport', emoji: '🚗' },
  { name: 'groceries', emoji: '🛒' },
  { name: 'rent', emoji: '🏠' },
  { name: 'utilities', emoji: '💡' },
  { name: 'entertainment', emoji: '🎬' },
  { name: 'shopping', emoji: '🛍️' },
  { name: 'travel', emoji: '✈️' },
  { name: 'general', emoji: '💸' },
];

async function main() {
  console.log('🌱 Starting seed...\n');

  // Clear existing data
  console.log('🧹 Cleaning database...');
  await prisma.activity.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.split.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.groupMember.deleteMany();
  await prisma.group.deleteMany();
  await prisma.friendship.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  console.log('👥 Creating users...');
  const createdUsers = await Promise.all(
    users.map((user) => prisma.user.create({ data: user }))
  );
  console.log(`   ✅ Created ${createdUsers.length} users`);

  // Create friendships (everyone is friends with everyone)
  console.log('🤝 Creating friendships...');
  const friendships = [];
  for (let i = 0; i < createdUsers.length; i++) {
    for (let j = i + 1; j < createdUsers.length; j++) {
      const balance = Math.floor(Math.random() * 2000) - 1000; // Random balance between -1000 and 1000
      friendships.push(
        prisma.friendship.create({
          data: {
            userId: createdUsers[i].id,
            friendId: createdUsers[j].id,
            balance,
          },
        })
      );
    }
  }
  await Promise.all(friendships);
  console.log(`   ✅ Created ${friendships.length} friendships`);

  // Create groups
  console.log('👥 Creating groups...');
  const createdGroups = await Promise.all(
    groups.map((group, index) =>
      prisma.group.create({
        data: {
          ...group,
          creatorId: createdUsers[index % createdUsers.length].id,
        },
      })
    )
  );
  console.log(`   ✅ Created ${createdGroups.length} groups`);

  // Add members to groups
  console.log('➕ Adding group members...');
  for (const group of createdGroups) {
    const memberCount = Math.floor(Math.random() * 3) + 3; // 3-5 members
    const shuffledUsers = [...createdUsers].sort(() => Math.random() - 0.5);
    const selectedUsers = shuffledUsers.slice(0, memberCount);

    for (let i = 0; i < selectedUsers.length; i++) {
      await prisma.groupMember.create({
        data: {
          groupId: group.id,
          userId: selectedUsers[i].id,
          isAdmin: i === 0,
          balance: Math.floor(Math.random() * 1000) - 500,
        },
      });
    }
  }
  console.log('   ✅ Added members to all groups');

  // Create expenses with splits
  console.log('💸 Creating expenses...');
  const expenseData = [
    { desc: 'Dinner at Toit', amount: 4500, category: 'food' },
    { desc: 'Uber to Airport', amount: 850, category: 'transport' },
    { desc: 'Netflix subscription', amount: 649, category: 'entertainment' },
    { desc: 'Groceries from BigBasket', amount: 2300, category: 'groceries' },
    { desc: 'Electricity bill', amount: 1800, category: 'utilities' },
    { desc: 'Coldplay concert tickets', amount: 12000, category: 'entertainment' },
    { desc: 'Zomato order', amount: 780, category: 'food' },
    { desc: 'Petrol refill', amount: 1500, category: 'transport' },
    { desc: 'House rent - January', amount: 45000, category: 'rent' },
    { desc: 'Starbucks coffee', amount: 650, category: 'drinks' },
    { desc: 'Amazon shopping', amount: 3200, category: 'shopping' },
    { desc: 'Goa flight tickets', amount: 8500, category: 'travel' },
    { desc: 'Beach shack dinner', amount: 3500, category: 'food' },
    { desc: 'Scooter rental', amount: 1200, category: 'transport' },
    { desc: 'Club entry + drinks', amount: 5000, category: 'drinks' },
  ];

  for (const exp of expenseData) {
    const payer = createdUsers[Math.floor(Math.random() * createdUsers.length)];
    const group = Math.random() > 0.3 ? createdGroups[Math.floor(Math.random() * createdGroups.length)] : null;
    const category = expenseCategories.find((c) => c.name === exp.category) || expenseCategories[9];

    const expense = await prisma.expense.create({
      data: {
        description: exp.desc,
        amount: exp.amount,
        category: exp.category,
        emoji: category.emoji,
        creatorId: payer.id,
        payerId: payer.id,
        groupId: group?.id,
        splitType: SplitType.EQUAL,
      },
    });

    // Create splits for 2-4 random users
    const splitCount = Math.floor(Math.random() * 3) + 2;
    const shuffledUsers = [...createdUsers].sort(() => Math.random() - 0.5);
    const splitUsers = shuffledUsers.slice(0, splitCount);
    const splitAmount = exp.amount / splitCount;

    for (const user of splitUsers) {
      await prisma.split.create({
        data: {
          expenseId: expense.id,
          userId: user.id,
          amount: splitAmount,
          status: Math.random() > 0.5 ? TransactionStatus.PENDING : TransactionStatus.SETTLED,
          settledAt: Math.random() > 0.5 ? new Date() : null,
        },
      });
    }

    // Create activity
    await prisma.activity.create({
      data: {
        userId: payer.id,
        action: 'created_expense',
        description: `added "${exp.desc}" - ₹${exp.amount}`,
        expenseId: expense.id,
        groupId: group?.id,
      },
    });
  }
  console.log(`   ✅ Created ${expenseData.length} expenses with splits`);

  // Create transactions
  console.log('💳 Creating transactions...');
  const transactions = [];
  for (let i = 0; i < 10; i++) {
    const sender = createdUsers[Math.floor(Math.random() * createdUsers.length)];
    let receiver = createdUsers[Math.floor(Math.random() * createdUsers.length)];
    while (receiver.id === sender.id) {
      receiver = createdUsers[Math.floor(Math.random() * createdUsers.length)];
    }

    transactions.push(
      prisma.transaction.create({
        data: {
          senderId: sender.id,
          receiverId: receiver.id,
          amount: Math.floor(Math.random() * 2000) + 100,
          method: PaymentMethod.UPI,
          status: Math.random() > 0.3 ? TransactionStatus.SETTLED : TransactionStatus.PENDING,
          note: ['Thanks!', 'For dinner', 'Trip expenses', 'Rent share', ''][Math.floor(Math.random() * 5)],
          settledAt: Math.random() > 0.3 ? new Date() : null,
        },
      })
    );
  }
  await Promise.all(transactions);
  console.log(`   ✅ Created ${transactions.length} transactions`);

  // Create notifications
  console.log('🔔 Creating notifications...');
  for (const user of createdUsers) {
    await prisma.notification.create({
      data: {
        userId: user.id,
        type: NotificationType.SPLIT_REQUEST,
        title: 'New expense added',
        message: 'Arjun added "Dinner at Toit" - You owe ₹1,125',
        isRead: Math.random() > 0.5,
      },
    });

    if (Math.random() > 0.5) {
      await prisma.notification.create({
        data: {
          userId: user.id,
          type: NotificationType.PAYMENT_REMINDER,
          title: 'Payment reminder',
          message: 'You have pending payments of ₹2,450',
          isRead: false,
        },
      });
    }
  }
  console.log('   ✅ Created notifications');

  // Update user balances
  console.log('📊 Updating user balances...');
  for (const user of createdUsers) {
    const owedSplits = await prisma.split.aggregate({
      where: {
        expense: { payerId: user.id },
        userId: { not: user.id },
        status: TransactionStatus.PENDING,
      },
      _sum: { amount: true },
    });

    const owingSplits = await prisma.split.aggregate({
      where: {
        userId: user.id,
        expense: { payerId: { not: user.id } },
        status: TransactionStatus.PENDING,
      },
      _sum: { amount: true },
    });

    await prisma.user.update({
      where: { id: user.id },
      data: {
        totalOwed: owedSplits._sum.amount || 0,
        totalOwing: owingSplits._sum.amount || 0,
      },
    });
  }
  console.log('   ✅ Updated balances');

  console.log('\n✨ Seed completed successfully!\n');

  // Summary
  const userCount = await prisma.user.count();
  const groupCount = await prisma.group.count();
  const expenseCount = await prisma.expense.count();
  const transactionCount = await prisma.transaction.count();

  console.log('📈 Summary:');
  console.log(`   Users: ${userCount}`);
  console.log(`   Groups: ${groupCount}`);
  console.log(`   Expenses: ${expenseCount}`);
  console.log(`   Transactions: ${transactionCount}`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
