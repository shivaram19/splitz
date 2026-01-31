import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInRight, Layout } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { Colors, Spacing, FontSizes, BorderRadius } from '../utils/theme';
import type { Activity } from '../types';

type FilterType = 'all' | 'pending' | 'settled';

const mockActivities: Activity[] = [
  { id: '1', type: 'expense', user: 'Priya', action: 'added', desc: 'Dinner at Toit', amount: 4500, emoji: '🍕', status: 'pending', createdAt: '2h ago' },
  { id: '2', type: 'payment', user: 'You', action: 'paid', desc: 'to Rahul', amount: 1200, emoji: '💸', status: 'settled', createdAt: '5h ago' },
  { id: '3', type: 'expense', user: 'Vikram', action: 'added', desc: 'Uber to Airport', amount: 850, emoji: '🚗', status: 'pending', createdAt: '1d ago' },
  { id: '4', type: 'settlement', user: 'Sneha', action: 'settled', desc: 'Groceries split', amount: 650, emoji: '✅', status: 'settled', createdAt: '2d ago' },
  { id: '5', type: 'expense', user: 'Ananya', action: 'added', desc: 'Movie tickets', amount: 1800, emoji: '🎬', status: 'pending', createdAt: '3d ago' },
];

export default function ActivityScreen() {
  const [filter, setFilter] = useState<FilterType>('all');

  const filteredActivities = mockActivities.filter((a) => {
    if (filter === 'all') return true;
    return a.status === filter;
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <Animated.View entering={FadeInDown.delay(100)} style={styles.header}>
        <Text style={styles.title}>Activity</Text>
      </Animated.View>

      {/* Filter Tabs */}
      <Animated.View entering={FadeInDown.delay(200)} style={styles.filterContainer}>
        {(['all', 'pending', 'settled'] as FilterType[]).map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setFilter(f);
            }}
            style={[
              styles.filterTab,
              filter === f && styles.filterTabActive,
            ]}
          >
            {f === 'pending' && (
              <Ionicons 
                name="time-outline" 
                size={14} 
                color={filter === f ? Colors.text.primary : Colors.text.muted} 
              />
            )}
            {f === 'settled' && (
              <Ionicons 
                name="checkmark" 
                size={14} 
                color={filter === f ? Colors.text.primary : Colors.text.muted} 
              />
            )}
            <Text style={[
              styles.filterTabText,
              filter === f && styles.filterTabTextActive,
            ]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </Animated.View>

      {/* Activity List */}
      <FlatList
        data={filteredActivities}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item, index }) => (
          <ActivityItem activity={item} index={index} />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="filter-outline" size={64} color={Colors.text.muted} />
            <Text style={styles.emptyText}>No {filter} activities</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function ActivityItem({ activity, index }: { activity: Activity; index: number }) {
  const isPending = activity.status === 'pending';
  const amountColor = activity.type === 'payment' 
    ? Colors.danger 
    : activity.status === 'settled' 
      ? Colors.success 
      : Colors.text.primary;

  return (
    <Animated.View 
      entering={FadeInRight.delay(index * 50)}
      layout={Layout.springify()}
    >
      <TouchableOpacity 
        style={[
          styles.activityItem,
          isPending && styles.activityItemPending,
        ]}
        onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
      >
        {isPending && <View style={styles.pendingIndicator} />}
        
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
          <Text style={[styles.activityAmount, { color: amountColor }]}>
            {activity.type === 'payment' ? '-' : ''}₹{activity.amount.toLocaleString('en-IN')}
          </Text>
          <Text style={styles.activityTime}>{activity.createdAt}</Text>
        </View>

        {isPending && (
          <View style={styles.pendingBadge}>
            <Text style={styles.pendingBadgeText}>pending</Text>
          </View>
        )}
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
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  title: {
    fontSize: FontSizes.xxl,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.background.card,
    gap: 4,
  },
  filterTabActive: {
    backgroundColor: Colors.accent.purple,
  },
  filterTabText: {
    fontSize: FontSizes.sm,
    fontWeight: '500',
    color: Colors.text.muted,
    textTransform: 'capitalize',
  },
  filterTabTextActive: {
    color: Colors.text.primary,
  },
  listContainer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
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
    overflow: 'hidden',
  },
  activityItemPending: {
    borderLeftWidth: 2,
    borderLeftColor: Colors.warning,
  },
  pendingIndicator: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: Colors.warning,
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
  pendingBadge: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(251, 191, 36, 0.2)',
  },
  pendingBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.warning,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: Spacing.xxl * 2,
  },
  emptyText: {
    fontSize: FontSizes.md,
    color: Colors.text.muted,
    marginTop: Spacing.md,
  },
});
