import { View, Text } from 'react-native';

interface UnitBannerProps {
  title: string;
  description: string;
  unitNumber: number;
}

export function UnitBanner({ title, description, unitNumber }: UnitBannerProps) {
  // Alternate colors for different units
  const colors = ['#58CC02', '#1CB0F6', '#CE82FF', '#FF4B4B', '#FFC800'];
  const backgroundColor = colors[(unitNumber - 1) % colors.length];

  return (
    <View
      className="mx-4 rounded-2xl p-4"
      style={{ backgroundColor }}
    >
      <Text className="text-white text-xs font-bold opacity-80 mb-1">
        UNIT {unitNumber}
      </Text>
      <Text className="text-white text-xl font-bold mb-1">
        {title}
      </Text>
      <Text className="text-white text-sm opacity-90">
        {description}
      </Text>
    </View>
  );
}
