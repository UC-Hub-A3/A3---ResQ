import * as Linking from 'expo-linking';
import { Alert } from 'react-native';

/**
 * Tenta abrir o discador do telefone com o número fornecido.
 * @param phoneNumber O número de telefone para o qual ligar (ex: "190")
 */
export const makePhoneCall = (phoneNumber: string) => {
  const url = `tel:${phoneNumber}`;

  Linking.canOpenURL(url)
    .then((supported) => {
      if (!supported) {
        // Isso acontece principalmente em emuladores
        Alert.alert('Erro', 'Não é possível realizar chamadas neste dispositivo.');
      } else {
        return Linking.openURL(url);
      }
    })
    .catch((err) => console.error('Ocorreu um erro ao tentar ligar:', err));
};