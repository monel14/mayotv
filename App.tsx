import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider as PaperProvider } from 'react-native-paper';

// Adjust the import paths for the new src directory structure
import ChannelListScreen from './src/screens/ChannelListScreen';
import PlayerScreen from './src/screens/PlayerScreen';

// Define the param list for the stack navigator
export type RootStackParamList = {
  ChannelList: undefined; // No params for ChannelList
  Player: { streamUrl: string; channelName: string }; // Player screen expects streamUrl and channelName
};

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <PaperProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="ChannelList">
          <Stack.Screen
            name="ChannelList"
            component={ChannelListScreen}
            options={{ title: 'MayoTv - Channels' }}
          />
          <Stack.Screen
            name="Player"
            component={PlayerScreen}
            options={{ headerShown: false }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}
