import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Hoy } from './src/pantallas/Hoy';
import { Recordatorios } from './src/pantallas/Recordatorios';
import { Perfil } from './src/pantallas/Perfil';
import { Bienvenida } from './src/pantallas/Bienvenida';
import { colores } from './src/tema';
import { useApp } from './src/useApp';

const TABS = [['hoy', '💧', 'Hoy'], ['recordatorios', '⏰', 'Recordatorios'], ['perfil', '👤', 'Perfil']] as const;
type Tab = (typeof TABS)[number][0];

export default function App() {
  const app = useApp();
  const [tab, setTab] = useState<Tab | null>(null);

  // Al abrir: si faltan datos, parte en Perfil
  useEffect(() => {
    if (app.cargado) setTab(app.resultado.ok ? 'hoy' : 'perfil');
  }, [app.cargado]);

  if (!tab) return null;

  if (!app.perfil.bienvenida) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={s.base}>
          <StatusBar style="dark" />
          <Bienvenida app={app}
            onTerminar={() => { app.cambiar({ bienvenida: true }); setTab('hoy'); }} />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.base}>
        <StatusBar style="dark" />
        <ScrollView key={tab} contentContainerStyle={s.contenido} keyboardShouldPersistTaps="handled">
          {tab === 'hoy' && <Hoy app={app} />}
          {tab === 'recordatorios' && <Recordatorios app={app} />}
          {tab === 'perfil' && <Perfil app={app} />}
        </ScrollView>
        <View style={s.barra}>
          {TABS.map(([id, icono, nombre]) => (
            <Pressable key={id} style={s.tab} onPress={() => setTab(id)}>
              <Text style={[s.icono, tab !== id && { opacity: 0.4 }]}>{icono}</Text>
              <Text style={[s.nombre, tab === id && s.activo]}>{nombre}</Text>
            </Pressable>
          ))}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  base: { flex: 1, backgroundColor: colores.fondo },
  contenido: { padding: 20, gap: 16 },
  barra: { flexDirection: 'row', backgroundColor: colores.tarjeta, paddingVertical: 8, elevation: 8 },
  tab: { flex: 1, alignItems: 'center' },
  icono: { fontSize: 24 },
  nombre: { fontSize: 13, color: colores.suave },
  activo: { color: colores.primario, fontWeight: '700' },
});