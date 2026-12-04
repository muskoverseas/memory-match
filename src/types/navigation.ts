import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Difficulty } from '../hooks/useGameSettings';

export type RootStackParamList = {
  Home: undefined;
  Game: undefined;
  Win: {
    difficulty: Difficulty;
    moves: number;
    seconds: number;
    matchedPairs: number;
    totalPairs: number;
    newBestTime: boolean;
    newBestMoves: boolean;
  };
  TimeUp: {
    difficulty: Difficulty;
    moves: number;
    matchedPairs: number;
    totalPairs: number;
    timeLimitSec: number;
  };
  Settings: undefined;
  /** World Trip name entry. `editing` is set when the player came to change an existing name. */
  Welcome: { editing?: boolean } | undefined;
  TripMap: undefined;
  Stage: { stageNumber: number };
  Passport: undefined;
};

export type RootStackScreenProps<RouteName extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  RouteName
>;
