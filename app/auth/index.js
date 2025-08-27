import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, TextInput, Button, HelperText, Snackbar } from 'react-native-paper';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useI18n } from '../../hooks/useI18n';

export default function AuthScreen() {
  const { t, lang, setLang } = useI18n();
  const router = useRouter();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [snack, setSnack] = useState(false);

  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const isPhone = (v) => /^\+?\d{8,15}$/.test(v);

  const onSubmit = async () => {
    if (!isEmail(email) || password.length < 6 || (mode==='register' && !isPhone(phone))) return;
    await AsyncStorage.setItem('@user', JSON.stringify({ email, phone }));
    setSnack(true);
    setTimeout(() => router.replace('(tabs)/home'), 600);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={styles.container}>
      <View style={{ width:'88%' }}>
        <Text variant="headlineLarge" style={{ textAlign:'center', marginBottom:12, color:'#0E9F6E' }}>TaxiGo CI</Text>
        <Text style={{ textAlign:'center', marginBottom:24 }}>{mode==='login'?t('welcomeBack'):t('createAccount')}</Text>
        <TextInput label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" style={styles.input} />
        <HelperText type="error" visible={email!=='' && !isEmail(email)}>{t('invalidEmail')}</HelperText>
        {mode==='register' && (
          <>
            <TextInput label={t('phone')} value={phone} onChangeText={setPhone} keyboardType="phone-pad" style={styles.input} />
            <HelperText type="error" visible={phone!=='' && !isPhone(phone)}>{t('invalidPhone')}</HelperText>
          </>
        )}
        <TextInput label={t('password')} value={password} onChangeText={setPassword} secureTextEntry style={styles.input} />
        <HelperText type="error" visible={password!=='' && password.length<6}>{t('passwordRule')}</HelperText>

        <Button mode="contained" onPress={onSubmit} style={{ borderRadius:28, paddingVertical:6, marginTop:4 }}>
          {mode==='login'?t('login'):t('register')}
        </Button>
        <Button onPress={() => setMode(mode==='login'?'register':'login')} style={{ marginTop:8 }}>
          {mode==='login'?t('noAccount'):t('haveAccount')}
        </Button>

        <View style={{ flexDirection:'row', justifyContent:'center', marginTop:8 }}>
          <Button onPress={() => setLang('fr')}>FR</Button>
          <Button onPress={() => setLang('en')}>EN</Button>
        </View>
      </View>
      <Snackbar visible={snack} onDismiss={()=>setSnack(false)}>{t('authSuccess')}</Snackbar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, alignItems:'center', justifyContent:'center' },
  input: { marginBottom:6, backgroundColor:'transparent' }
});
