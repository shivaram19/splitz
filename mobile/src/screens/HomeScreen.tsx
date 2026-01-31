import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { Colors, Spacing, FontSizes, BorderRadius } from '../utils/theme';
import { useAuthStore } from '../hooks/useAuth';
import type { FriendBalance, Activity } from '../types';

// Mock data
const mockFriends: FriendBalance[] = [
  { friendId: '1', friendName: 'Priya', friendAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=priya', balance: 450 },
  { friendId: '2', friendName: 'Rahul', friendAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rahul', balance: -1200 },
  { friendId: '3', friendName: 'Sneha', friendAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sneha', balance: 850 },
  { friendId: '4', friendName: 'Vikram', friendAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=vikram', balance: -320 },
];

const mockActivities: Activity[] = [
  { id: '1', type: 'expense', user: 'Priya', action: 'paid you', desc: 'Dinner at Toit', amount: 450, emoji: '🍕', status: 'settled', createdAt: '2h ago' },
  { id: '2', type: 'expense', user: 'You', action: 'added', desc: 'Uber to Airport', amount: 850, emoji: '🚗', status: 'pending', createdAt: '5h ago' },
  { id: '3', type: 'expense', user: 'Rahul', action: 'owes you', desc: 'Movie tickets', amount: 1200, emoji: '🎬', status: 'pending', createdAt: '1d ago' },
];

export default function HomeScreen() {
  const { user } = useAuthStore();
  const totalOwed = user?.totalOwed || 2450;
  const totalOwing = user?.totalOwing || 1520;
  const netBalance = totalOwed - totalOwing;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Animated.View entering={FadeInDown.delay(100)} style={styles.header}>
          <Text style={styles.logo}>splitz</Text>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.iconButton}>
              <Ionicons name="search" size={22} color={Colors.text.primary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton}>
              <Ionicons name="notifications-outline" size={22} color={Colors.text.primary} />
              <View style={styles.notifBadge} />
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Stories / Friends */}
        <Animated.View entering={FadeInDown.delay(200)}>
          <FlatList
            horizontal
            data={mockFriends}
            keyExtractor={(item) => item.friendId}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.storiesContainer}
            renderItem={({ item, index }) => (
              <FriendStory friend={item} index={index} />
            )}
            ListHeaderComponent={
              <TouchableOpacity style={styles.addStory}>
                <View style={styles.addStoryCircle}>
                  <Text style={styles.addStoryIcon}>+</Text>
                </View>
                <Text style={styles.storyName}>Add</Text>
              </TouchableOpacity>
            }
          />
        </Animated.View>

        {/* Quick Actions */}
        <Animated.View entering={FadeInDown.delay(300)} style={styles.actionsContainer}>
          <QuickAction icon="receipt-outline" label="Split" colors={[Colors.accent.purple, Colors.accent.violet]} />
          <QuickAction icon="send-outline" label="Request" colors={[Colors.accent.pink, '#f43f5e']} />
          <QuickAction icon="wallet-outline" label="Pay" colors={[Colors.success, '#059669']} />
          <QuickAction icon="people-outline" label="Group" colors={[Colors.warning, '#ea580c']} />
        </Animated.View>

        {/* Balance Card */}
        <Animated.View entering={FadeInDown.delay(400)} style={styles.cardContainer}>
          <LinearGradient
            colors={[Colors.accent.purple, Colors.accent.violet, Colors.accent.pink]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.balanceCard}
          >
            <View style={styles.balanceCardDecor} />
            <Text style={styles.balanceLabel}>Net Balance</Text>
            <Text style={styles.balanceAmount}>
              {netBalance >= 0 ? '+' : ''}₹{Math.abs(netBalance).toLocaleString('en-IN')}
            </Text>
            <View style={styles.balanceRow}>
              <View>
                <Text style={styles.balanceSubLabel}>You're owed</Text>
                <Text style={[styles.balanceSub, { color: Colors.success }]}>
                  ↑ ₹{totalOwed.toLocaleString('en-IN')}
                </Text>
              </View>
              <View>
                <Text style={styles.balanceSubLabel}>You owe</Text>
                <Text style={[styles.balanceSub, { color: Colors.warning }]}>
                  ↓ ₹{totalOwing.toLocaleString('en-IN')}
                </Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Activity Feed */}
        <Animated.View entering={FadeInDown.delay(500)} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>

          {mockActivities.map((activity, index) => (
            <ActivityItem key={activity.id} activity={activity} index={index} />
          ))}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

function FriendStory({ friend, index }: { friend: FriendBalance; index: number }) {
  const borderColor = friend.balance > 0 
    ? [Colors.success, '#059669'] 
    : friend.balance < 0 
      ? [Colors.warning, '#ea580c']
      : [Colors.glassBorder, Colors.glassBorder];

  return (
    <Animated.View entering={FadeInRight.delay(index * 50)}>
      <TouchableOpacity 
        style={styles.story}
        onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
      >
        <LinearGradient colors={borderColor as [string, string]} style={styles.storyRing}>
          <View style={styles.storyImageContainer}>
            <Image source={{ uri: friend.friendAvatar }} style={styles.storyImage} />
          </View>
        </LinearGradient>
        <Text style={styles.storyName} numberOfLines={1}>{friend.friendName}</Text>
        <Text style={[
          styles.storyBalance,
          { color: friend.balance > 0 ? Colors.success : friend.balance < 0 ? Colors.warning : Colors.text.muted }
        ]}>
          {friend.balance > 0 ? `+₹${friend.balance}` : friend.balance < 0 ? `₹${friend.balance}` : 'settled'}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

function QuickAction({ icon, label, colors }: { icon: string; label: string; colors: string[] }) {
  return (
    <TouchableOpacity 
      style={styles.action}
      onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
    >
      <LinearGradient colors={colors as [string, string]} style={styles.actionIcon}>
        <Ionicons name={icon as any} size={22} color="white" />
      </LinearGradient>
      <Text style={styles.actionLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

function ActivityItem({ activity, index }: { activity: Activity; index: number }) {
  return (
    <Animated.View entering={FadeInRight.delay(500 + index * 50)}>
      <TouchableOpacity 
        style={styles.activityItem}
        onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
      >
        <View style={styles.activityEmoji}>
          <Text style={styles.emoji}>{activity.emoji}</Text>
        </View>
        <View style={styles.activityInfo}>
          <Text style={styles.activityTitle}>
            <Text style={{ color: Colors.text.primary }}>{activity.user}</Text>
            <Text style={{ color: Colors.text.muted }}> {activity.action}</Text>
          </Text>
          <Text style={styles.activityDesc}>{activity.desc}</Text>
        </View>
        <View style={styles.activityRight}>
          <Text style={[
            styles.activityAmount,
            { color: activity.status === 'settled' ? Colors.success : Colors.text.primary }
          ]}>
            ₹{activity.amount.toLocaleString('en-IN')}
          </Text>
          <Text style={styles.activityTime}>{activity.createdAt}</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  logo: {
    fontSize: FontSizes.xxxl,
    fontWeight: '800',
    color: Colors.accent.purple,
  },
  headerRight: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.glass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.danger,
  },
  storiesContainer: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  addStory: {
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  addStoryCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.text.muted,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background.card,
  },
  addStoryIcon: {
    fontSize: 24,
    color: Colors.text.primary,
  },
  story: {
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  storyRing: {
    padding: 3,
    borderRadius: 37,
  },
  storyImageContainer: {
    width: 62,
    height: 62,
    borderRadius: 31,
    padding: 3,
    backgroundColor: Colors.background.primary,
  },
  storyImage: {
    width: '100%',
    height: '100%',
    borderRadius: 28,
  },
  storyName: {
    fontSize: FontSizes.xs,
    color: Colors.text.muted,
    marginTop: Spacing.xs,
    maxWidth: 68,
    textAlign: 'center',
  },
  storyBalance: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  actionsContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  action: {
    flex: 1,
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.glass,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  actionLabel: {
    fontSize: FontSizes.xs,
    color: Colors.text.muted,
    fontWeight: '500',
  },
  cardContainer: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
  },
  balanceCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    overflow: 'hidden',
  },
  balanceCardDecor: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  balanceLabel: {
    fontSize: FontSizes.sm,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: Spacing.xs,
  },
  balanceAmount: {
    fontSize: FontSizes.display,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.lg,
  },
  balanceRow: {
    flexDirection: 'row',
    gap: Spacing.xl,
  },
  balanceSubLabel: {
    fontSize: FontSizes.xs,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 2,
  },
  balanceSub: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
    marginBottom: Spacing.xxl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSizes.xl,
    fontWeight: '600',
    color: Colors.text.primary,
  },
  seeAll: {
    fontSize: FontSizes.sm,
    color: Colors.accent.purple,
    fontWeight: '500',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.glass,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    marginBottom: Spacing.sm,
  },
  activityEmoji: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.background.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  emoji: {
    fontSize: 24,
  },
  activityInfo: {
    flex: 1,
  },
  activityTitle: {
    fontSize: FontSizes.sm,
    fontWeight: '500',
  },
  activityDesc: {
    fontSize: FontSizes.sm,
    color: Colors.text.muted,
    marginTop: 2,
  },
  activityRight: {
    alignItems: 'flex-end',
  },
  activityAmount: {
    fontSize: FontSizes.md,
    fontWeight: '600',
  },
  activityTime: {
    fontSize: FontSizes.xs,
    color: Colors.text.muted,
    marginTop: 2,
  },
});
