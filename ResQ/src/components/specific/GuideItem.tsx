import React, { useRef } from 'react';
import { Text, StyleSheet, Pressable, View } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { FontAwesome5 } from '@expo/vector-icons';
import { useNavigation, NavigationProp } from '@react-navigation/native';

type RootStackParamList = {
  GuideDetail: { title: string };
};

interface GuideItemProps {
  title: string;
  icon: keyof typeof FontAwesome5.glyphMap;
}

export default function GuideItem({ title, icon }: GuideItemProps) {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const scaleAnim = useRef<Animatable.View & View>(null);

  const handlePress = () => {
    scaleAnim.current?.animate('pulse', 500).then(() => {
      navigation.navigate('GuideDetail', { title: title });
    });
  };

  return (
    <Pressable
      onPress={handlePress}
      android_ripple={{ color: 'rgba(52, 152, 219, 0.1)' }}
    >
      <Animatable.View 
        ref={scaleAnim}
        style={styles.container}
      >
        <Animatable.View 
          style={styles.iconContainer}
          animation="bounce"
          iterationCount={1}
        >
          <FontAwesome5 name={icon} size={20} color="#3498db" />
        </Animatable.View>
        <Text style={styles.title}>{title}</Text>
        <Animatable.View 
          style={styles.chevronContainer}
          animation="fadeIn"
          delay={300}
        >
          <FontAwesome5 name="chevron-right" size={16} color="#3498db" />
        </Animatable.View>
      </Animatable.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  iconContainer: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
    backgroundColor: 'rgba(52, 152, 219, 0.1)',
    borderRadius: 20
  },
  title: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  chevronContainer: {},
});