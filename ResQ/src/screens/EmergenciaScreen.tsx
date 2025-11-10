import React from 'react';
import { StyleSheet, View, Text, ScrollView } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';
import EmergencyButton from '../components/specific/EmergencyButton';
import { makePhoneCall } from '../services/PhoneService';

export default function EmergenciaScreen() {
  const emergencyServices = [
    {
      title: 'Polícia Militar',
      number: '190',
      icon: 'shield-alt' as const,
      color: '#3498db',
    },
    {
      title: 'Ambulância (SAMU)',
      number: '192',
      icon: 'ambulance' as const,
      color: '#e74c3c',
    },
    {
      title: 'Bombeiros',
      number: '193',
      icon: 'fire-extinguisher' as const,
      color: '#f39c12',
    },
    {
      title: 'Defesa Civil',
      number: '199',
      icon: 'house-damage' as const,
      color: '#2ecc71',
    },
  ];

  return (
    <ScrollView style={styles.container}>
      <LinearGradient
        colors={['#e74c3c', '#c0392b']}
        style={styles.header}
      >
        <Animatable.Text animation="fadeInDown" style={styles.headerTitle}>
          Disque Rápido
        </Animatable.Text>
        <Animatable.Text animation="fadeIn" delay={300} style={styles.headerSubtitle}>
          Números de emergência para o Brasil
        </Animatable.Text>
      </LinearGradient>

      <Animatable.View animation="fadeInUp" delay={400} style={styles.grid}>
        <View style={styles.gridContainer}>
          <Animatable.View 
            animation="fadeInUp" 
            delay={500} 
            style={styles.cardRow}
          >
            <LinearGradient
              colors={['#ffffff', '#f8f9fa']}
              style={[styles.serviceCard, styles.cardLeft]}
            >
              <EmergencyButton {...emergencyServices[0]} onPress={() => makePhoneCall(emergencyServices[0].number)} />
            </LinearGradient>

            <LinearGradient
              colors={['#ffffff', '#f8f9fa']}
              style={[styles.serviceCard, styles.cardRight]}
            >
              <EmergencyButton {...emergencyServices[1]} onPress={() => makePhoneCall(emergencyServices[1].number)} />
            </LinearGradient>
          </Animatable.View>

          <Animatable.View 
            animation="fadeInUp" 
            delay={650} 
            style={styles.cardRow}
          >
            <LinearGradient
              colors={['#ffffff', '#f8f9fa']}
              style={[styles.serviceCard, styles.cardLeft]}
            >
              <EmergencyButton {...emergencyServices[2]} onPress={() => makePhoneCall(emergencyServices[2].number)} />
            </LinearGradient>

            <LinearGradient
              colors={['#ffffff', '#f8f9fa']}
              style={[styles.serviceCard, styles.cardRight]}
            >
              <EmergencyButton {...emergencyServices[3]} onPress={() => makePhoneCall(emergencyServices[3].number)} />
            </LinearGradient>
          </Animatable.View>
        </View>
      </Animatable.View>
    </ScrollView>
  );
}

// Os estilos (styles) permanecem os mesmos
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa'
  },
  header: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center'
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.8,
    textAlign: 'center',
    marginTop: 5
  },
  grid: {
    padding: 16
  },
  gridContainer: {
    marginTop: 8
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16
  },
  serviceCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 1.5,
  },
  cardLeft: {
    marginRight: 8
  },
  cardRight: {
    marginLeft: 8
  }
});