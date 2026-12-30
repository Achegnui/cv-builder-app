import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { z } from 'zod';

import { AppText, Button, Card, Icon, OnboardingScreen, ProfileFormField, useTranslate } from '@/components';
import { useSession, useAuthActions, useProfile } from '@/data/hooks';
import { Fonts, Spacing, useTheme } from '@/theme';

const profileSetupSchema = z.object({
  phone: z.string(),
  location: z.string(),
  role: z.string(),
  link: z.string(),
});

type ProfileSetupForm = z.infer<typeof profileSetupSchema>;

export default function ProfileSetupScreen() {
  const t = useTranslate();
  const { colors } = useTheme();
  const { user } = useSession();
  const { setHasCompletedProfileSetup } = useAuthActions();
  const { profile, saveProfileDefaults } = useProfile();
  const profilePersonal = profile.personal;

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

  const fullName = user?.name || '';
  const email = user?.email || '';

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <View style={styles.header}>
        <AppText accessibilityRole="header" style={[styles.step, { color: colors.mutedText }]}>Step 1 of 2</AppText>
        <AppText style={[styles.title, { color: colors.ink }]}>Set up once, reuse everywhere</AppText>
        <AppText style={[styles.subtitle, { color: colors.mutedText }]}>This fills every new CV for you. You can change it any time.</AppText>
      </View>

      {(fullName || email) ? (
        <Card style={[styles.userCard, { backgroundColor: colors.cardSurface }]}>
          <View style={styles.userInfo}>
            {fullName ? <AppText style={[styles.userName, { color: colors.ink }]}>{fullName}</AppText> : null}
            {email ? <AppText style={[styles.userEmail, { color: colors.mutedText }]}>{email}, from sign up</AppText> : null}
          </View>
          <View style={[styles.checkBadge, { backgroundColor: colors.mint }]}>
            <Icon icon={Check} color={colors.primary} size={Spacing.iconSize} />
          </View>
        </Card>
      ) : null}

      <ProfileFormField control={control} keyboardType="phone-pad" label="Phone" name="phone" placeholder="+237 ..." />
      <ProfileFormField control={control} label="Location" name="location" placeholder="City, country" />
      <ProfileFormField control={control} label="Role you want" name="role" placeholder="e.g. Frontend developer" />
      <ProfileFormField autoCapitalize="none" control={control} keyboardType="url" label="LinkedIn or portfolio" name="link" placeholder="Link" />

      <View style={styles.actions}>
        <Button label="Continue" onPress={() => void handleContinue()} />
        <View style={styles.footerLinks}>
          <AppText accessibilityRole="button" accessibilityLabel={t('Import from an existing CV')} onPress={() => { setHasCompletedProfileSetup(true); router.replace({ pathname: '/(welcome)/44-import-choice', params: { from: 'setup' } } as any); }} style={[styles.linkText, { color: colors.primary }]}>Import from an existing CV</AppText>
          <AppText style={[styles.orText, { color: colors.mutedText }]}> or </AppText>
          <AppText accessibilityRole="button" onPress={handleSkip} style={[styles.linkText, { color: colors.primary }]}>Skip for now</AppText>
        </View>
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: { gap: Spacing.medium },
  header: { gap: Spacing.extraSmall, marginTop: Spacing.small },
  step: { fontFamily: Fonts.family.bodySemibold, fontSize: Fonts.size.small, textTransform: 'uppercase', letterSpacing: 1 },
  title: { fontFamily: Fonts.family.heading, fontSize: Fonts.size.screenTitle },
  subtitle: { fontFamily: Fonts.family.body, fontSize: Fonts.size.bodySmall },
  userCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: Spacing.medium },
  userInfo: { gap: Spacing.extraSmall / 2, flex: 1 },
  userName: { fontFamily: Fonts.family.bodySemibold, fontSize: Fonts.size.body },
  userEmail: { fontFamily: Fonts.family.body, fontSize: Fonts.size.small },
  checkBadge: { width: Spacing.touchTarget - Spacing.extraSmall, height: Spacing.touchTarget - Spacing.extraSmall, alignItems: 'center', justifyContent: 'center', borderRadius: Spacing.radiusInput },
  actions: { gap: Spacing.medium, marginTop: Spacing.small, paddingBottom: Spacing.large },
  footerLinks: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', minHeight: Spacing.touchTarget },
  linkText: { fontFamily: Fonts.family.bodySemibold, fontSize: Fonts.size.label },
  orText: { fontFamily: Fonts.family.body, fontSize: Fonts.size.label },
});
