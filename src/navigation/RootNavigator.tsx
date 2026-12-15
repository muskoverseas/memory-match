import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GameScreen } from '../screens/GameScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { PassportScreen } from '../screens/PassportScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { StageScreen } from '../screens/StageScreen';
import { TimeUpScreen } from '../screens/TimeUpScreen';
import { TripMapScreen } from '../screens/TripMapScreen';
import { WelcomeScreen } from '../screens/WelcomeScreen';
import { WinScreen } from '../screens/WinScreen';
import { RootStackParamList } from '../types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Home">
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Game" component={GameScreen} />
      <Stack.Screen name="Win" component={WinScreen} />
      <Stack.Screen name="TimeUp" component={TimeUpScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="TripMap" component={TripMapScreen} />
      <Stack.Screen name="Stage" component={StageScreen} />
      <Stack.Screen name="Passport" component={PassportScreen} />
    </Stack.Navigator>
  );
}
