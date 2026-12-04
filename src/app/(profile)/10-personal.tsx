import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { StyleSheet } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, OnboardingScreen, ProfileFormField, ScreenHeader } from '@/components';
import { personalSchema, type PersonalForm } from '@/features/profile/schemas';
import { useAuthStore } from '@/store/auth';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

export default function PersonalScreen() {
  const authUser = useAuthStore((state) => state.user);
  const personal = useCvBuilderStore((state) => state.profile.personal);
  const updateProfile = useCvBuilderStore((state) => state.updateProfile);
  const saveProfileDefaults = useCvBuilderStore((state) => state.saveProfileDefaults);
  const profile = useCvBuilderStore((state) => state.profile);
  const initialValues: PersonalForm = {
    fullName: personal.fullName || authUser?.name || '',
    email: personal.email || authUser?.email || '',
    phone: personal.phone,
    location: personal.location,
    role: personal.role,
    link: personal.link,
  };
  const { control, handleSubmit, reset } = useForm<PersonalForm>({
    defaultValues: initialValues,
    resolver: zodResolver(personalSchema),
  });

  useEffect(() => {
    reset({
      fullName: personal.fullName || authUser?.name || '',
      email: personal.email || authUser?.email || '',
      phone: personal.phone,
      location: personal.location,
      role: personal.role,
      link: personal.link,
    });
  }, [authUser?.email, authUser?.name, personal, reset]);

  const save = handleSubmit((values) => {
    updateProfile({ ...profile, personal: values });
    saveProfileDefaults({
      phone: values.phone,
      location: values.location,
      role: values.role,
      link: values.link,
    });
    router.replace('/(profile)/09-hub');
  });

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Personal info" />
      <ProfileFormField control={control} label="Full name" name="fullName" placeholder="Your full name" />
      <ProfileFormField
        autoCapitalize="none"
        control={control}
        keyboardType="email-address"
        label="Email"
        name="email"
        placeholder="you@example.com"
      />
      <ProfileFormField
        control={control}
        keyboardType="phone-pad"
        label="Phone"
        name="phone"
        placeholder="+1 ..."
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
        placeholder="https://..."
      />
      <Card style={styles.hint}>
        <AppText style={styles.hintText}>
          Photo and date of birth are optional. Whether to include them depends on the format you
          pick.
        </AppText>
      </Card>
      <Button label="Save" onPress={() => void save()} />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  hint: {
    backgroundColor: Colors.mint,
    borderColor: Colors.mint,
  },
  hintText: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});
