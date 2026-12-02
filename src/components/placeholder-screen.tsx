import { AppText } from '@/components/app-text';


type PlaceholderScreenProps = {
  number: string;
  name: string;
};

export function PlaceholderScreen({ number, name }: PlaceholderScreenProps) {
  return <AppText>{number} {name}</AppText>;
}
