import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import RootNavigator from './navigation/RootNavigator';
import { AlertProvider } from './context/AlertContext';
import { GuideProvider } from './context/GuideContext';
import { LocationProvider } from './context/LocationContext';

export default function App() {
  return (
    <LocationProvider>
      <AlertProvider>
        <GuideProvider>
          <NavigationContainer>
            <RootNavigator />
          </NavigationContainer>
        </GuideProvider>
      </AlertProvider>
    </LocationProvider>
  );
}