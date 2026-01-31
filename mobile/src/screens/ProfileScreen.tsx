import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { Colors, Spacing, FontSizes, BorderRadius } from '../utils/theme';
import { useAuthStore } from '../hooks/useAuth';

const menuItems = [
  { icon: 'wallet-outline', label: 'Payment Methods', description: 'UPI, Cards, Bank', badge: '2' },
  { icon: 'card-outline', label: 'Transaction History', description: 'All your payments' },
  { icon: 'notifications-outline', label: 'Notifications', description: 'Manage alerts', badge: '3' },
  { icon: 'shield-outline', label: 'Privacy & Security', description: 'Password, 2FA' },
  { icon: 'moon-outline', label: 'Appearance', description: 'Dark mode, Theme' },
  { icon: 'share-outline', label: 'Invite Friends', description: 'Get ₹100 each!' },
  { icon: 'help-circle-outline', label: 'Help & Support', description: 'FAQs, Contact us' },
];

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    logout();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Animated.View entering={FadeInDown.delay(100)} style={styles.header}>
          <Text style={styles.title}>Profile</Text>
          <TouchableOpacity 
            style={styles.settingsButton}
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
          >
            <Ionicons name="settings-outline" size={22} color={Colors.text.primary} />
          </TouchableOpacity>
        </Animated.View>

        {/* Profile Card */}
        <Animated.View entering={FadeInDown.delay(200)} style={styles.profileCard}>
          <View style={styles.profileGradient} />
          <View style={styles.profileContent}>
            <View style={styles.avatarContainer}>
              <LinearGradient
                colors={[Colors.accent.purple, Colors.accent.pink]}
                style={styles.avatarGradient}
              >
                <Image
                  source={{ uri: user?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username || 'user'}` }}
                  style={styles.avatar}
                />
              </LinearGradient>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.displayName}>{user?.displayName || 'User'}</Text>
              <Text style={styles.username}>@{user?.username || 'username'}</Text>
              <Text style={styles.phone}>{user?.phone}</Text>
            </View>
            <TouchableOpacity 
              style={styles.editButton}
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
            >
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>
          </View>

          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>4</Text>
              <Text style={styles.statLabel}>Groups</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>12</Text>
              <Text style={styles.statLabel}>Friends</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>₹45K</Text>
              <Text style={styles.statLabel}>Total Split</Text>
            </View>
          </View>
        </Animated.View>

        {/* Balance Summary */}
        <Animated.View entering={FadeInDown.delay(300)} style={styles.balanceContainer}>
          <View style={[styles.balanceCard, { backgroundColor: 'rgba(74, 222, 128, 0.1)', borderColor: 'rgba(74, 222, 128, 0.2)' }]}>
            <Text style={[styles.balanceLabel, { color: 'rgba(74, 222, 128, 0.7)' }]}>You're owed</Text>
            <Text style={[styles.balanceValue, { color: Colors.success }]}>
              ₹{(user?.totalOwed || 2450).toLocaleString('en-IN')}
            </Text>
          </View>
          <View style={[styles.balanceCard, { backgroundColor: 'rgba(251, 191, 36, 0.1)', borderColor: 'rgba(251, 191, 36, 0.2)' }]}>
            <Text style={[styles.balanceLabel, { color: 'rgba(251, 191, 36, 0.7)' }]}>You owe</Text>
            <Text style={[styles.balanceValue, { color: Colors.warning }]}>
              ₹{(user?.totalOwing || 1520).toLocaleString('en-IN')}
            </Text>
          </View>
        </Animated.View>

        {/* Menu Items */}
        <View style={styles.menuContainer}>
          {menuItems.map((item, index) => (
            <Animated.View
              key={item.label}
              entering={FadeInRight.delay(400 + index * 30)}
            >
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
              >
                <View style={styles.menuItemIcon}>
                  <Ionicons name={item.icon as any} size={20} color={Colors.text.muted} />
                </View>
                <View style={styles.menuItemInfo}>
                  <Text style={styles.menuItemLabel}>{item.label}</Text>
                  <Text style={styles.menuItemDesc}>{item.description}</Text>
                </View>
                {item.badge && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.badge}</Text>
                  </View>
                )}
                <Ionicons name="chevron-forward" size={20} color={Colors.text.muted} />
              </TouchableOpacity>
            </Animated.View>
          ))}

          {/* Logout */}
          <Animated.View entering={FadeInRight.delay(700)}>
            <TouchableOpacity 
              style={[styles.menuItem, styles.logoutItem]}
              onPress={handleLogout}
            >
              <View style={[styles.menuItemIcon, { backgroundColor: 'rgba(248, 113, 113, 0.1)' }]}>
                <Ionicons name="log-out-outline" size={20} color={Colors.danger} />
              </View>
              <Text style={styles.logoutText}>Log Out</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>

        {/* Version */}
        <Text style={styles.version}>splitz v1.0.0 · Made with 💜</Text>
      </ScrollView>
    </SafeAreaView>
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
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.glass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCard: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.background.card,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    overflow: 'hidden',
  },
  profileGradient: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.accent.purple,
    opacity: 0.1,
  },
  profileContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  avatarContainer: {
    marginRight: Spacing.md,
  },
  avatarGradient: {
    padding: 3,
    borderRadius: 40,
  },
  avatar: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: Colors.background.primary,
  },
  profileInfo: {
    flex: 1,
  },
  displayName: {
    fontSize: FontSizes.xl,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  username: {
    fontSize: FontSizes.sm,
    color: Colors.text.muted,
  },
  phone: {
    fontSize: FontSizes.sm,
    color: Colors.text.muted,
    marginTop: 2,
  },
  editButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.glass,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  editButtonText: {
    fontSize: FontSizes.sm,
    fontWeight: '500',
    color: Colors.text.primary,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.lg,
    marginTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.glassBorder,
    marginHorizontal: Spacing.lg,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: FontSizes.xl,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  statLabel: {
    fontSize: FontSizes.xs,
    color: Colors.text.muted,
    marginTop: 2,
  },
  balanceContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    gap: Spacing.sm,
  },
  balanceCard: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  balanceLabel: {
    fontSize: FontSizes.sm,
    marginBottom: 4,
  },
  balanceValue: {
    fontSize: FontSizes.xxl,
    fontWeight: '700',
  },
  menuContainer: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    gap: Spacing.sm,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.glass,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  menuItemIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.background.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  menuItemInfo: {
    flex: 1,
  },
  menuItemLabel: {
    fontSize: FontSizes.md,
    fontWeight: '500',
    color: Colors.text.primary,
  },
  menuItemDesc: {
    fontSize: FontSizes.sm,
    color: Colors.text.muted,
  },
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.accent.purple,
    marginRight: Spacing.sm,
  },
  badgeText: {
    fontSize: FontSizes.xs,
    fontWeight: '600',
    color: Colors.text.primary,
  },
  logoutItem: {
    marginTop: Spacing.md,
  },
  logoutText: {
    fontSize: FontSizes.md,
    fontWeight: '500',
    color: Colors.danger,
    flex: 1,
  },
  version: {
    textAlign: 'center',
    fontSize: FontSizes.xs,
    color: Colors.text.muted,
    marginTop: Spacing.xl,
    marginBottom: Spacing.xxl,
  },
});
