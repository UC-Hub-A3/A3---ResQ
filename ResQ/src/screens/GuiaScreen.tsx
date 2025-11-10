import React, { useContext } from 'react';
import { StyleSheet, View, Text, ScrollView, ActivityIndicator, Dimensions } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';
import GuideItem from '../components/specific/GuideItem';
import { GuideContext } from '../context/GuideContext';

const { width } = Dimensions.get('window');

export default function GuiaScreen() {
  // Consuma o contexto
  const guideContext = useContext(GuideContext);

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
          Guia de Prevenção
        </Animatable.Text>
        <Animatable.Text 
          animation="fadeIn" 
          delay={300} 
          style={styles.headerSubtitle}
        >
          Dicas e orientações de segurança
        </Animatable.Text>
      </LinearGradient>

      {guideContext?.loading ? (
        <Animatable.View 
          animation="fadeIn"
          style={styles.loadingContainer}
        >
          <ActivityIndicator size="large" color="#2ecc71" />
          <Animatable.Text 
            animation="pulse" 
            iterationCount="infinite"
            style={styles.loadingText}
          >
            Carregando guias...
          </Animatable.Text>
        </Animatable.View>
      ) : (
        <Animatable.View 
          animation="fadeInUp"
          delay={400}
          style={styles.listContainer}
        >
          {guideContext?.topics.map((topic, index) => (
            <Animatable.View
              key={index}
              animation="fadeInUp"
              delay={500 + (index * 150)}
              style={styles.guideItemWrapper}
            >
              <LinearGradient
                colors={['#f8f9fa', '#ffffff']}
                style={styles.guideItemInner}
              >
                <GuideItem
                  title={topic.title}
                  icon={topic.icon as any}
                />
              </LinearGradient>
            </Animatable.View>
          ))}
        </Animatable.View>
      )}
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
  listContainer: {
    padding: 16
  },
  guideItemWrapper: {
    marginBottom: 12
  },
  guideItemInner: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 1.5,
    padding: 16
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#2ecc71',
    textAlign: 'center'
  }
});