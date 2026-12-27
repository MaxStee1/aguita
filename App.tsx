import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Hoy } from './src/pantallas/Hoy';
import { Recordatorios } from './src/pantallas/Recordatorios';
import { Perfil } from './src/pantallas/Perfil';
import { Bienvenida } from './src/pantallas/Bienvenida';
import { Semana } from './src/pantallas/Semana';
import { colores } from './src/tema';
import { useApp } from './src/useApp';
import { Ionicons } from '@react-native-vector-icons/ionicons';

const TABS = [['hoy', 'water', 'Hoy'], ['semana', 'stats-chart', 'Semana'],
  ['recordatorios', 'alarm', 'Recordatorios'], ['perfil', 'person', 'Perfil']] as const;
type Tab = (typeof TABS)[number][0];

export default function App() {
  const app = useApp();
  const [tab, setTab] = useState<Tab | null>(null);
  const [repasar, setRepasar] = useState(false);

  // Al abrir: si faltan datos, parte en Perfil
  useEffect(() => {
    if (app.cargado) setTab(app.resultado.ok ? 'hoy' : 'perfil');
  }, [app.cargado]);

  if (!tab) return null;

  if (!app.perfil.bienvenida || repasar) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={s.base}>
          <StatusBar style="dark" />
          <Bienvenida app={app}
            onCerrar={app.perfil.bienvenida ? () => setRepasar(false) : undefined}
            onTerminar={() => { app.cambiar({ bienvenida: true }); setRepasar(false); setTab('hoy'); }} />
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
          {tab === 'semana' && <Semana />}
          {tab === 'recordatorios' && <Recordatorios app={app} />}
          {tab === 'perfil' && <Perfil app={app} onVerBienvenida={() => setRepasar(true)} />}
        </ScrollView>
        <View style={s.barra}>
          {TABS.map(([id, icono, nombre]) => (
            <Pressable key={id} style={s.tab} onPress={() => setTab(id)}>
              <Ionicons name={icono} size={26} color={tab === id ? colores.primario : colores.suave} />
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