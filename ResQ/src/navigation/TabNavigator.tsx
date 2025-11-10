import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { FontAwesome5 } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';

import AlertasScreen from '../screens/AlertasScreen';
import HistoricoScreen from '../screens/HistoricoScreen';
import GuiaScreen from '../screens/GuiaScreen';
import EmergenciaScreen from '../screens/EmergenciaScreen';

type IconProps = {
  focused: boolean;
  color: string;
  size: number;
};

type AnimatedIconProps = {
  animation?: string;
  iterationCount?: number | 'infinite';
  name: keyof typeof FontAwesome5.glyphMap;
  size: number;
  color: string;
  style?: any;
};

const AnimatedIcon = Animatable.createAnimatableComponent(FontAwesome5) as React.ComponentType<AnimatedIconProps>;

const TabIcon: React.FC<IconProps & { name: keyof typeof FontAwesome5.glyphMap }> = ({ focused, color, size, name }) => (
  <AnimatedIcon
    animation={focused ? 'pulse' : undefined}
    iterationCount={focused ? 'infinite' : undefined}
    name={name}
    size={size}
    color={color}
  />
);

const Tab = createBottomTabNavigator();

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#fff',
    borderTopWidth: 0,
    elevation: 10,
    height: Platform.OS === 'ios' ? 64 : 56,
    paddingBottom: Platform.OS === 'ios' ? 12 : 8,
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: Platform.OS === 'ios' ? 12 : 10,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 6
    ,
    zIndex: 999,
    overflow: 'visible'
  },
  tabBarLabel: {
    fontSize: 12,
    fontWeight: '600'
  }
});

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#3498db',
        tabBarInactiveTintColor: '#95a5a6',
        tabBarShowLabel: true,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
        headerShown: false
      }}>
      <Tab.Screen
        name="Alertas"
        component={AlertasScreen}
        options={{
          tabBarIcon: (props: IconProps) => (
            <TabIcon {...props} name="exclamation-triangle" />
          )
        }}
      />
      <Tab.Screen
        name="Histórico"
        component={HistoricoScreen}
        options={{
          tabBarIcon: (props: IconProps) => (
            <TabIcon {...props} name="history" />
          )
        }}
      />
      <Tab.Screen
        name="Guia"
        component={GuiaScreen}
        options={{
          tabBarIcon: (props: IconProps) => (
            <TabIcon {...props} name="book-open" />
          )
        }}
      />
      <Tab.Screen
        name="Emergência"
        component={EmergenciaScreen}
        options={{
          tabBarIcon: (props: IconProps) => (
            <TabIcon {...props} name="phone-alt" />
          ),
        }}
      />
    </Tab.Navigator>
  );
}