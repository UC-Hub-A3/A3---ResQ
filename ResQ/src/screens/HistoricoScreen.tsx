import React, { useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';
import { FontAwesome5 } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function HistoricoScreen() {
  const [selectedFilter, setSelectedFilter] = useState('30days');
  
  const mockHistory = [
    {
      title: 'Deslizamento de Terra',
      location: 'Teresópolis - RJ',
      severity: 'Alto' as const,
      time: '12 de Jan, 2025',
      icon: 'mountain'
    },
    {
      title: 'Chuva Forte',
      location: 'Teresópolis - RJ',
      severity: 'Baixo' as const,
      time: '12 de Jan, 2025',
      icon: 'mountain'
    },
    {
      title: 'Enchente',
      location: 'Petrópolis - RJ',
      severity: 'Moderado' as const,
      time: '10 de Jan, 2025',
      icon: 'water'
    },
    {
      title: 'Queimada',
      location: 'Nova Friburgo - RJ',
      severity: 'Alto' as const,
      time: '8 de Jan, 2025',
      icon: 'fire'
    }
  ];

  return (
    <ScrollView style={styles.container}>
      <LinearGradient
        colors={['#13c8b5', '#13c8b5', '#6cf3d5']}
        style={styles.header}
      >
        <Animatable.Text animation="fadeInDown" style={styles.headerTitle}>
          Histórico de Ocorrências
        </Animatable.Text>
        <Animatable.Text animation="fadeIn" delay={300} style={styles.headerSubtitle}>
          {mockHistory.length} ocorrências registradas
        </Animatable.Text>
      </LinearGradient>

      <Animatable.View animation="fadeInUp" delay={400} style={styles.filterContainer}>
        <TouchableOpacity
          onPress={() => setSelectedFilter('30days')}
          style={styles.quickAction}>
          <LinearGradient
            colors={selectedFilter === '30days' ? ['#ff9a9e', '#fecfef'] : ['#e0e0e0', '#f5f5f5']}
            style={styles.quickActionCircle}>
            <FontAwesome5 name="calendar-alt" size={20} color={selectedFilter === '30days' ? '#8e44ad' : '#95a5a6'} />
          </LinearGradient>
          <Text style={styles.quickActionLabel}>Últimos 30 dias</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setSelectedFilter('region')}
          style={styles.quickAction}>
          <LinearGradient
            colors={selectedFilter === 'region' ? ['#a1c4fd', '#c2e9fb'] : ['#e0e0e0', '#f5f5f5']}
            style={styles.quickActionCircle}>
            <FontAwesome5 name="map-marker-alt" size={20} color={selectedFilter === 'region' ? '#2d6cdf' : '#95a5a6'} />
          </LinearGradient>
          <Text style={styles.quickActionLabel}>Por Região</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setSelectedFilter('type')}
          style={styles.quickAction}>
          <LinearGradient
            colors={selectedFilter === 'type' ? ['#f6d365', '#fda085'] : ['#e0e0e0', '#f5f5f5']}
            style={styles.quickActionCircle}>
            <FontAwesome5 name="tags" size={20} color={selectedFilter === 'type' ? '#d35400' : '#95a5a6'} />
          </LinearGradient>
          <Text style={styles.quickActionLabel}>Por Tipo</Text>
        </TouchableOpacity>
      </Animatable.View>

      <Animatable.View animation="fadeInUp" delay={600} style={styles.listContainer}>
        {(Array.isArray(mockHistory) ? mockHistory : []).map((alert, index) => (
          <Animatable.View 
            key={index}
            animation="fadeInUp"
            delay={500 + (index * 150)}
            style={styles.alertCardWrapper}
          >
            <View style={styles.alertCardInner}>
              <View style={[
                styles.alertSeverityPill,
                alert.severity === 'Alto' ? styles.pillHigh :
                alert.severity === 'Moderado' ? styles.pillMedium :
                styles.pillLow
              ]} />
              <View style={styles.alertCardContent}>
                <Text style={styles.alertCardTitle}>{alert.title}</Text>
                <Text style={styles.alertCardMeta}>{alert.location} • {alert.time}</Text>
                <View style={styles.alertCardIcon}>
                  <FontAwesome5 name={alert.icon} size={16} color="#636e72" />
                </View>
              </View>
            </View>
          </Animatable.View>
        ))}
      </Animatable.View>
    </ScrollView>
  );
}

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
  filterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    marginVertical: 20
  },
  quickAction: {
    flex: 1,
    alignItems: 'center'
  },
  quickActionCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22
  },
  quickActionLabel: {
    fontSize: 12,
    color: '#2d3436',
    marginTop: 8,
    textAlign: 'center'
  },
  listContainer: {
    padding: 16
  },
  alertCardWrapper: {
    marginBottom: 12
  },
  alertCardInner: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 1.5
  },
  alertSeverityPill: {
    width: 8,
  },
  pillHigh: {
    backgroundColor: '#e62922ff'
  },
  pillMedium: {
    backgroundColor: '#f1c40f'
  },
  pillLow: {
    backgroundColor: '#34db8dff'
  },
  alertCardContent: {
    flex: 1,
    padding: 12
  },
  alertCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2d3436'
  },
  alertCardMeta: {
    fontSize: 12,
    color: '#636e72',
    marginTop: 4
  },
  alertCardIcon: {
    position: 'absolute',
    right: 12,
    top: 12
  }
});