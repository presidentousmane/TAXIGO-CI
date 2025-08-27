import { useEffect } from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';

export default function Splash() {
  const router = useRouter();
  useEffect(() => {
    const t = setTimeout(() => router.replace('auth'), 1600);
    return () => clearTimeout(t);
  }, []);
  return (
    <View style={styles.container}>
      <Image source={require('../assets/splash.png')} style={{ width: 200, height: 200, marginBottom: 16 }} />
      <LottieView source={require('../assets/lottie-loading.json')} autoPlay loop style={{ width: 120, height: 120 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, alignItems:'center', justifyContent:'center', backgroundColor:'#0E9F6E' }
});
