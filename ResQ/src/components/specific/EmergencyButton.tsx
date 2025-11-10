import React, { useRef } from 'react';
import { Text, StyleSheet, Pressable, View } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { FontAwesome5 } from '@expo/vector-icons';

interface EmergencyButtonProps {
  title: string;
  number: string;
  icon: keyof typeof FontAwesome5.glyphMap;
  color: string;
  onPress?: () => void;
}

export default function EmergencyButton({ title, number, icon, color, onPress }: EmergencyButtonProps) {
  const buttonRef = useRef<Animatable.View & View>(null);

  const handlePress = () => {
    buttonRef.current?.animate('pulse', 500).then(() => {
      if (onPress) onPress();
    });
  };

  return (
    <Pressable onPress={handlePress}>
      <Animatable.View
        ref={buttonRef}
        style={[styles.container, { backgroundColor: color }]}
        animation="fadeInUp"
        duration={800}
      >
        <Animatable.View
          animation="pulse"
          iterationCount="infinite"
          duration={2000}
        >
          <FontAwesome5 name={icon} size={40} color="#fff" />
        </Animatable.View>
        <Animatable.Text 
          style={styles.title}
          animation="fadeIn"
          delay={200}
        >
          {title}
        </Animatable.Text>
        <Animatable.Text 
          style={styles.number}
          animation="fadeIn"
          delay={400}
        >
          {number}
        </Animatable.Text>
      </Animatable.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: 150,
    borderRadius: 12,
    padding: 15,
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    margin: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  number: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
});