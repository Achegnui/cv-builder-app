import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { z } from 'zod';

import { AppText, Button, Card, Icon, OnboardingScreen, ProfileFormField, useTranslate } from '@/components';
import { useAuthStore } from '@/store/auth';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

const profileSetupSchema = z.object({
  phone: z.string(),
  location: z.string(),
  role: z.string(),
  link: z.string(),
});

type ProfileSetupForm = z.infer<typeof profileSetupSchema>;

export default function ProfileSetupScreen() {
  const t = useTranslate();
  const user = useAuthStore((state) => state.user);
  const setHasCompletedProfileSetup = useAuthStore((state) => state.setHasCompletedProfileSetup);
  const saveProfileDefaults = useCvBuilderStore((state) => state.saveProfileDefaults);
  const profilePersonal = useCvBuilderStore((state) => state.profile.personal);

  const { control, handleSubmit } = useForm<ProfileSetupForm>({
    resolver: zodResolver(profileSetupSchema),
    defaultValues: {
      phone: profilePersonal.phone,
      location: profilePersonal.location,
      role: profilePersonal.role,
      link: profilePersonal.link,
    },
  });

  const handleContinue = handleSubmit((values) => {
    saveProfileDefaults({
      phone: values.phone,
      location: values.location,
      role: values.role,
      link: values.link,
    });
    setHasCompletedProfileSetup(true);
    router.replace('/(welcome)/44-import-choice' as any);
  });

  const handleSkip = () => {
    setHasCompletedProfileSetup(true);
    router.replace('/(tabs)/home');
  };

  const fullName = user?.name || 'Alex Morgan';
  const email = user?.email || 'alex@example.com';

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <View style={styles.header}>
        <AppText accessibilityRole="header" style={styles.step}>
          Step 1 of 2
        </AppText>
        <AppText style={styles.title}>Set up once, reuse everywhere</AppText>
        <AppText style={styles.subtitle}>
          This fills every new CV for you. You can change it any time.
        </AppText>
      </View>

      <Card style={styles.userCard}>
        <View style={styles.userInfo}>
          <AppText style={styles.userName}>{fullName}</AppText>
          <AppText style={styles.userEmail}>{email}, from sign up</AppText>
        </View>
        <View style={styles.checkBadge}>
          <Icon icon={Check} color={Colors.primary} size={Spacing.iconSize} />
        </View>
      </Card>

      <ProfileFormField
        control={control}
        keyboardType="phone-pad"
        label="Phone"
        name="phone"
        placeholder="+237 ..."
      />
      <ProfileFormField control={control} label="Location" name="location" placeholder="City, country" />
      <ProfileFormField
        control={control}
        label="Role you want"
        name="role"
        placeholder="e.g. Frontend developer"
      />
      <ProfileFormField
        autoCapitalize="none"
        control={control}
        keyboardType="url"
        label="LinkedIn or portfolio"
        name="link"
        placeholder="Link"
      />

      <View style={styles.actions}>
        <Button label="Continue" onPress={() => void handleContinue()} />
        <View style={styles.footerLinks}>
          <AppText
            accessibilityRole="button"
            accessibilityLabel={t('Import from an existing CV')}
            onPress={() => {
              setHasCompletedProfileSetup(true);
              router.replace({ pathname: '/(welcome)/44-import-choice', params: { from: 'setup' } } as any);
            }}
            style={styles.linkText}>
            Import from an existing CV
          </AppText>
          <AppText style={styles.orText}> or </AppText>
          <AppText
            accessibilityRole="button"
            onPress={handleSkip}
            style={styles.linkText}>
            Skip for now
          </AppText>
        </View>
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.medium,
  },
  header: {
    gap: Spacing.extraSmall,
    marginTop: Spacing.small,
  },
  step: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.small,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
  },
  subtitle: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.cardSurface,
    paddingVertical: Spacing.medium,
  },
  userInfo: {
    gap: Spacing.extraSmall / 2,
    flex: 1,
  },
  userName: {
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  userEmail: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
  },
  checkBadge: {
    width: Spacing.touchTarget - Spacing.extraSmall,
    height: Spacing.touchTarget - Spacing.extraSmall,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.radiusInput,
    backgroundColor: Colors.mint,
  },
  actions: {
    gap: Spacing.medium,
    marginTop: Spacing.small,
    paddingBottom: Spacing.large,
  },
  footerLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    minHeight: Spacing.touchTarget,
  },
  linkText: {
    color: Colors.primary,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.label,
  },
  orText: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.label,
  },
});