import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRoute } from '@react-navigation/native';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';
import { FontAwesome5 } from '@expo/vector-icons';

export default function GuideDetailScreen() {
  const route = useRoute();
  const { title, icon } = route.params as { title: string; icon: string };

  return (
    <ScrollView style={styles.container}>
      <LinearGradient
        colors={['#13c8b5', '#13c8b5', '#6cf3d5']}
        style={styles.header}
      >
        <Animatable.Text 
          animation="fadeInDown"
          style={styles.headerTitle}
        >
          {title}
        </Animatable.Text>
        <Animatable.View 
          animation="fadeIn" 
          delay={300} 
          style={styles.iconContainer}
        >
          <FontAwesome5 name={icon || 'book'} size={40} color="#fff" />
        </Animatable.View>
      </LinearGradient>

      <Animatable.View 
        animation="fadeInUp" 
        delay={400} 
        style={styles.contentContainer}
      >
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>O que fazer?</Text>
          <Text style={styles.content}>
            Aqui virá o conteúdo detalhado sobre como agir em situações de risco relacionadas a "{title}".
            Esta seção será preenchida com informações vitais e passos a seguir.
          </Text>
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Dicas de Prevenção</Text>
          <Text style={styles.content}>
            Esta seção incluirá medidas preventivas e recomendações para evitar situações de risco relacionadas a "{title}".
          </Text>
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Contatos Úteis</Text>
          <Text style={styles.content}>
            Aqui serão listados os números de telefone e contatos importantes para emergências relacionadas a "{title}".
          </Text>
        </View>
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
    paddingBottom: 30,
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
  iconContainer: {
    alignItems: 'center',
    marginTop: 20
  },
  contentContainer: {
    padding: 16
  },
  sectionContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 1.5,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2d3436',
    marginBottom: 12
  },
  content: {
    fontSize: 16,
    lineHeight: 24,
    color: '#636e72'
  }
});