import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STRINGS = {
  fr: {
    welcomeBack: "Heureux de vous revoir !",
    createAccount: "Créer un nouveau compte",
    invalidEmail: "Email invalide",
    phone: "Téléphone",
    invalidPhone: "Numéro invalide",
    password: "Mot de passe",
    passwordRule: "Au moins 6 caractères",
    login: "Se connecter",
    register: "S'inscrire",
    noAccount: "Pas de compte ? Créez-en un",
    haveAccount: "Déjà un compte ? Se connecter",
    authSuccess: "Authentification réussie",
    profile: "Profil",
    save: "Enregistrer"
  },
  en: {
    welcomeBack: "Welcome back!",
    createAccount: "Create a new account",
    invalidEmail: "Invalid email",
    phone: "Phone",
    invalidPhone: "Invalid phone",
    password: "Password",
    passwordRule: "At least 6 characters",
    login: "Login",
    register: "Register",
    noAccount: "No account? Create one",
    haveAccount: "Have an account? Sign in",
    authSuccess: "Authentication successful",
    profile: "Profile",
    save: "Save"
  }
};

const I18nCtx = createContext({ t:(k)=>k, lang:'fr', setLang:()=>{} });

export function I18nProvider({ children }){
  const [lang, setLangState] = useState('fr');

  useEffect(() => { (async () => {
    const saved = await AsyncStorage.getItem('@pref_lang');
    if (saved) setLangState(saved);
  })(); }, []);

  const setLang = async (l) => { setLangState(l); await AsyncStorage.setItem('@pref_lang', l); };

  const t = (key) => STRINGS[lang]?.[key] ?? key;
  const value = useMemo(() => ({ t, lang, setLang }), [lang]);
  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>;
}

export function useI18n(){ return useContext(I18nCtx); }
