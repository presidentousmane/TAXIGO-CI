import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeCtx = createContext({ isDark:false, setDark:()=>{} });

export function ThemeContextProvider({ children }){
  const [isDark, setIsDark] = useState(false);
  useEffect(() => { (async () => {
    const saved = await AsyncStorage.getItem('@pref_theme');
    if (saved) setIsDark(saved==='dark');
  })(); }, []);
  const setDark = async (v) => { setIsDark(v); await AsyncStorage.setItem('@pref_theme', v?'dark':'light'); };
  return <ThemeCtx.Provider value={{ isDark, setDark }}>{children}</ThemeCtx.Provider>;
}

export function useThemePreference(){ return useContext(ThemeCtx); }
