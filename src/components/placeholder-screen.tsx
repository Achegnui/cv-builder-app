import { Text } from 'react-native';

type PlaceholderScreenProps = {
  number: string;
  name: string;
};

export function PlaceholderScreen({ number, name }: PlaceholderScreenProps) {
  return <Text>{number} {name}</Text>;
}
