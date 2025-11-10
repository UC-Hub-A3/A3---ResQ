import React, { createContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GuideTopic, GUIDE_TOPICS_DATA } from '../constants/GuideData';

interface GuideContextType {
  topics: GuideTopic[];
  loading: boolean;
}

export const GuideContext = createContext<GuideContextType | null>(null);

const STORAGE_KEY = '@ResQ_GuideTopics';

export const GuideProvider = ({ children }: { children: ReactNode }) => {
  const [topics, setTopics] = useState<GuideTopic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTopics = async () => {
      try {
        // 1. Tenta carregar do armazenamento local
        const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
        if (jsonValue !== null) {
          setTopics(JSON.parse(jsonValue));
        } else {
          // 2. Se não houver nada, carrega os dados padrão (simulando API)
          setTopics(GUIDE_TOPICS_DATA);
          // 3. E salva-os localmente para a próxima vez
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(GUIDE_TOPICS_DATA));
        }
      } catch (e) {
        console.error("Erro ao carregar os tópicos do guia:", e);
        // Se falhar, carrega os dados padrão como fallback
        setTopics(GUIDE_TOPICS_DATA);
      } finally {
        setLoading(false);
      }
    };

    loadTopics();
  }, []);

  return (
    <GuideContext.Provider value={{ topics, loading }}>
      {children}
    </GuideContext.Provider>
  );
};