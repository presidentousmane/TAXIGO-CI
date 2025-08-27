import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Button, Switch, Text, TextInput, Card } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useThemePreference } from '../../hooks/useThemePreference';
import { useI18n } from '../../hooks/useI18n';

export default function Profile(){
  const [user, setUser] = useState(null);
  const { isDark, setDark } = useThemePreference();
  const { t, lang, setLang } = useI18n();

  useEffect(() => {
    (async () => {
      const u = await AsyncStorage.getItem('@user');
      setUser(u ? JSON.parse(u) : { email:'', phone:'' });
    })();
  }, []);

  const saveUser = async () => {
    await AsyncStorage.setItem('@user', JSON.stringify(user));
  };

  return (
    <View style={{ flex:1, padding:16 }}>
      <Card style={{ marginBottom:12 }}>
        <Card.Content>
          <Text variant="titleLarge">{t('profile')}</Text>
          <TextInput label="Email" value={user?.email} onChangeText={(v)=>setUser({...user, email:v})} style={{ marginTop:8 }} />
          <TextInput label={t('phone')} value={user?.phone} onChangeText={(v)=>setUser({...user, phone:v})} style={{ marginTop:8 }} />
          <Button mode="contained" onPress={saveUser} style={{ marginTop:8, borderRadius:22 }}>{t('save')}</Button>
        </Card.Content>
      </Card>

      <Card style={{ marginBottom:12 }}>
        <Card.Content style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center' }}>
          <Text>Dark Mode</Text>
          <Switch value={isDark} onValueChange={setDark} />
        </Card.Content>
      </Card>

      <Card>
        <Card.Content style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center' }}>
          <Text>Langue</Text>
          <View style={{ flexDirection:'row' }}>
            <Button mode={lang==='fr'?'contained':'outlined'} onPress={()=>setLang('fr')} style={{ marginRight:8 }}>FR</Button>
            <Button mode={lang==='en'?'contained':'outlined'} onPress={()=>setLang('en')}>EN</Button>
          </View>
        </Card.Content>
      </Card>
    </View>
  );
}
