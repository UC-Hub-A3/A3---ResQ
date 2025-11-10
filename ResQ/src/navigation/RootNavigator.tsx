import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import TabNavigator from './TabNavigator';

// 1. Importe a nova tela
import GuideDetailScreen from '../screens/GuideDetailScreen';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Tabs"
        component={TabNavigator}
        options={{ headerShown: false }}
      />
      {/* 2. Adicione a nova tela à pilha */}
      <Stack.Screen
        name="GuideDetail"
        component={GuideDetailScreen}
        options={({ route }: any) => ({
          title: route.params.title, // Define o título do header dinamicamente
        })}
      />
    </Stack.Navigator>
  );
}