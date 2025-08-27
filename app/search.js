import React, { useMemo, useState, useRef, useEffect } from 'react';
import { View, FlatList, StyleSheet, KeyboardAvoidingView, Platform, Animated } from 'react-native';
import { TextInput, Button, List, Card, Title, Text, MD3LightTheme, MD3DarkTheme, Switch } from 'react-native-paper';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';

const PLACES = [
  'Plateau', 'Cocody Angré', 'Yopougon', 'Marcory',
  'Treichville', 'Abobo', 'Koumassi', 'Riviera 2', 'Adjame'
];

export default function Search() {
  const router = useRouter();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [focus, setFocus] = useState('from');
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const theme = isDarkTheme ? MD3DarkTheme : MD3LightTheme;

  // Animation pulse pour le bouton
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const onPressEstimate = () => {
    Animated.sequence([
      Animated.timing(pulseAnim, { toValue: 0.9, duration: 100, useNativeDriver: true }),
      Animated.timing(pulseAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start(() => {
      router.push({ pathname: '/estimate', params: { from, to } });
    });
  };

  // Suggestions
  const suggestions = useMemo(() => {
    const q = (focus === 'from' ? from : to).toLowerCase();
    return PLACES.filter(p => p.toLowerCase().includes(q) && q.length > 0);
  }, [from, to, focus]);

  // Animation légère sur les champs
  const scaleFrom = useRef(new Animated.Value(1)).current;
  const scaleTo = useRef(new Animated.Value(1)).current;

  const onFocusField = (field) => {
    setFocus(field);
    const anim = field === 'from' ? scaleFrom : scaleTo;
    Animated.sequence([
      Animated.timing(anim, { toValue: 1.05, duration: 150, useNativeDriver: true }),
      Animated.timing(anim, { toValue: 1, duration: 150, useNativeDriver: true }),
    ]).start();
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Background animé */}
      <LottieView
        source={require('../assets/A driver.json')} // mettre ton fichier JSON ici
        autoPlay
        loop
        style={[StyleSheet.absoluteFill, { opacity: 0.3 }]}
        resizeMode="cover"
        pointerEvents="none"
      />

      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Toggle thème */}
        <View style={styles.toggleContainer}>
          <Text style={{ color: isDarkTheme ? '#fff' : '#000', marginRight: 8 }}>Thème Sombre</Text>
          <Switch value={isDarkTheme} onValueChange={setIsDarkTheme} />
        </View>

        <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
          <Card.Content>
            <Title style={{ textAlign: 'center', marginBottom: 12, color: theme.colors.text }}>Planifiez votre trajet</Title>

            <Animated.View style={{ transform: [{ scale: scaleFrom }] }}>
              <TextInput
                label="Départ"
                value={from}
                onChangeText={setFrom}
                onFocus={() => onFocusField('from')}
                style={styles.input}
                mode="outlined"
                left={<TextInput.Icon icon="map-marker" />}
              />
            </Animated.View>

            <Animated.View style={{ transform: [{ scale: scaleTo }] }}>
              <TextInput
                label="Destination"
                value={to}
                onChangeText={setTo}
                onFocus={() => onFocusField('to')}
                style={styles.input}
                mode="outlined"
                left={<TextInput.Icon icon="map-marker-check" />}
              />
            </Animated.View>

            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
              <Button
                mode="contained"
                onPress={onPressEstimate}
                disabled={!from || !to}
                style={[styles.button, { backgroundColor: isDarkTheme ? '#00E676' : '#00796B' }]}
                contentStyle={{ paddingVertical: 8 }}
              >
                Estimer le tarif
              </Button>
            </Animated.View>
          </Card.Content>
        </Card>

        {suggestions.length > 0 && (
          <FlatList
            data={suggestions}
            keyExtractor={(i) => i}
            style={[styles.suggestions, { backgroundColor: theme.colors.surface }]}
            renderItem={({ item }) => (
              <List.Item
                title={item}
                titleStyle={{ color: theme.colors.text }}
                onPress={() => {
                  if (focus === 'from') setFrom(item); else setTo(item);
                }}
                left={props => <List.Icon {...props} icon="map-marker" />}
              />
            )}
          />
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 16 },
  toggleContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', marginBottom: 12 },
  card: { borderRadius: 16, elevation: 3 },
  input: { marginBottom: 12, backgroundColor: 'transparent' },
  button: { borderRadius: 30, marginTop: 8 },
  suggestions: { marginTop: 16, borderRadius: 12, elevation: 2 },
});
