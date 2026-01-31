import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { Colors, Spacing, FontSizes, BorderRadius } from '../utils/theme';
import type { Group } from '../types';

const mockGroups: Group[] = [
  { id: '1', name: 'Goa Trip 2024 🏖️', emoji: '🏖️', memberCount: 5, balance: 2450, expenseCount: 12 },
  { id: '2', name: 'Flat 302 Expenses', emoji: '🏠', memberCount: 3, balance: -1200, expenseCount: 45 },
  { id: '3', name: 'Weekend Foodies', emoji: '🍕', memberCount: 6, balance: 850, expenseCount: 28 },
  { id: '4', name: 'Office Lunch Gang', emoji: '🍱', memberCount: 8, balance: 0, expenseCount: 120 },
];

export default function GroupsScreen() {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredGroups = mockGroups.filter((g) =>
    g.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <Animated.View entering={FadeInDown.delay(100)} style={styles.header}>
        <Text style={styles.title}>Groups</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)}
        >
          <Ionicons name="add" size={24} color={Colors.text.primary} />
        </TouchableOpacity>
      </Animated.View>

      {/* Search */}
      <Animated.View entering={FadeInDown.delay(200)} style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={Colors.text.muted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search groups..."
          placeholderTextColor={Colors.text.muted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </Animated.View>

      {/* Groups List */}
      <FlatList
        data={filteredGroups}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item, index }) => (
          <GroupItem group={item} index={index} />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={64} color={Colors.text.muted} />
            <Text style={styles.emptyText}>No groups found</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function GroupItem({ group, index }: { group: Group; index: number }) {
  const balanceColor = group.balance && group.balance > 0 
    ? Colors.success 
    : group.balance && group.balance < 0 
      ? Colors.warning 
      : Colors.text.muted;

  return (
    <Animated.View entering={FadeInRight.delay(index * 50)}>
      <TouchableOpacity 
        style={styles.groupItem}
        onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
      >
        <View style={styles.groupEmoji}>
          <Text style={styles.emoji}>{group.emoji}</Text>
        </View>
        <View style={styles.groupInfo}>
          <Text style={styles.groupName} numberOfLines={1}>{group.name}</Text>
          <Text style={styles.groupMeta}>
            {group.memberCount} members · {group.expenseCount} expenses
          </Text>
        </View>
        <View style={styles.groupRight}>
          <Text style={[styles.groupBalance, { color: balanceColor }]}>
            {group.balance && group.balance > 0 
              ? `+₹${group.balance.toLocaleString('en-IN')}`
              : group.balance && group.balance < 0
                ? `₹${group.balance.toLocaleString('en-IN')}`
                : 'settled'}
          </Text>
          <Ionicons name="chevron-forward" size={20} color={Colors.text.muted} />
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
  title: {
    fontSize: FontSizes.xxl,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.accent.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    paddingHorizontal: Spacing.md,
    height: 48,
    backgroundColor: Colors.background.card,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  searchInput: {
    flex: 1,
    marginLeft: Spacing.sm,
    fontSize: FontSizes.md,
    color: Colors.text.primary,
  },
  listContainer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  groupItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.glass,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    marginBottom: Spacing.sm,
  },
  groupEmoji: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.background.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  emoji: {
    fontSize: 28,
  },
  groupInfo: {
    flex: 1,
  },
  groupName: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 2,
  },
  groupMeta: {
    fontSize: FontSizes.sm,
    color: Colors.text.muted,
  },
  groupRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  groupBalance: {
    fontSize: FontSizes.sm,
    fontWeight: '600',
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
