import React, { useEffect, useRef } from 'react';
import { Text, StyleSheet, TouchableOpacity, Pressable, View } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';

interface AlertCardProps {
  title: string;
  location: string;
  severity: 'Alto' | 'Moderado' | 'Baixo';
  time: string;
  onPress?: () => void;
  delay?: number;
}

// Mapeia a severidade para uma cor específica
const severityColors = {
  Alto: '#e74c3c',      // Vermelho
  Moderado: '#f39c12', // Laranja
  Baixo: '#f1c40f',     // Amarelo
};

export default function AlertCard({ title, location, severity, time, onPress, delay = 0 }: AlertCardProps) {
  const color = severityColors[severity];

  return (
    <Animatable.View
      animation="fadeInUp"
      delay={delay}
      duration={800}
      useNativeDriver
    >
      <Pressable
        style={[styles.card, { borderLeftColor: color }]}
        onPress={onPress}
        android_ripple={{ color: 'rgba(0,0,0,0.1)' }}
      >
        <Animatable.View 
          style={styles.iconContainer}
          animation="pulse" 
          iterationCount="infinite"
          useNativeDriver
        >
          <FontAwesome5 name="exclamation-triangle" size={24} color={color} />
        </Animatable.View>
        <Animatable.View style={styles.contentContainer}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.location}>{location}</Text>
          <Text style={styles.time}>{time}</Text>
        </Animatable.View>
        <Animatable.View style={styles.chevronContainer}>
          <FontAwesome5 name="chevron-right" size={16} color="#ccc" />
        </Animatable.View>
      </Pressable>
    </Animatable.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginVertical: 8,
    marginHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
    borderLeftWidth: 5,
  },
  iconContainer: {
    marginRight: 15,
  },
  contentContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  location: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  time: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  chevronContainer: {
    padding: 10,
  },
});