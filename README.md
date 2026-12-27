<div align="center">

<img src="assets/aguita-icon.png" width="110" alt="Ícono de Agüita">

# Agüita

**Recordatorios para tomar agua. Gratis, sin cuenta y sin internet.**

![Android](https://img.shields.io/badge/Android-APK-3DDC84?logo=android&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)

### [⬇️ Descargar APK](https://github.com/MaxStee1/aguita/releases/latest)

</div>

## Índice
[Sobre el proyecto](#sobre-el-proyecto) · [Capturas](#capturas) · [Funciones](#funciones) · [Instalación](#instalación) · [Arquitectura](#arquitectura) · [Desafíos](#desafíos-técnicos) · [Desarrollo](#desarrollo)

## Sobre el proyecto
Mi mamá buscaba una app para acordarse de tomar agua y las que encontraba eran de pago.
Agüita calcula una meta diaria, avisa durante el día y guarda el avance en el teléfono.

## Capturas
| Bienvenida | Hoy | Semana | Recordatorios |
|:-:|:-:|:-:|:-:|
| <img src="docs/capturas/Bienvenida.jpeg" width="180"> | <img src="docs/capturas/Hoy.jpeg" width="180"> | <img src="docs/capturas/Semana.jpeg" width="180"> | <img src="docs/capturas/Recordatorios.jpeg" width="180"> |

## Funciones
- **Meta personalizada** según peso y sexo, o indicada por un médico.
- **Dos modos:** horario fijo o flexible con "Me desperté".
- **Notificaciones** con seis tonos y botones que responden sin abrir la app.
- **Seguimiento:** gota animada, línea de tiempo e historial de 7 días.
- **Cuidado:** al cumplir la meta se detienen los avisos del día.

## Instalación
1. Descarga el APK desde [Releases](https://github.com/MaxStee1/aguita/releases/latest).
2. Ábrelo en tu Android y permite instalar apps desconocidas.
3. Acepta las notificaciones y, si los avisos fallan, deja la batería "Sin restricciones".

## Arquitectura
```
src/
├── pantallas/          Bienvenida, Hoy, Semana, Recordatorios, Perfil
├── useApp.ts           Estado y acciones de la app
├── calculo.ts          Meta diaria y horarios
├── notificaciones.ts   Programación de avisos
├── respuestas.ts       Tarea en segundo plano
├── meta.ts             Registro de tomas y reprogramación
├── almacenamiento.ts   Persistencia del perfil
└── historial.ts        Tomas por día
```

**Stack:** React Native, Expo, TypeScript, expo-notifications, expo-task-manager,
expo-sqlite y react-native-svg.

## Desafíos técnicos
- **Botones sin abrir la app:** tarea en segundo plano, evitando contar dos veces una respuesta.
- **Reinicios:** los avisos se reprograman al abrir, sin borrar los pospuestos.
- **Meta cumplida:** se cancelan los avisos de hoy sin perder los de los días siguientes.
- **Expo Go:** fallaba con los botones de la notificación; se validaron en el APK.

## Desarrollo
```bash
git clone https://github.com/MaxStee1/aguita.git
cd aguita
npm ci
npx expo start
```
Generar APK: `npx eas-cli@latest build -p android --profile preview`

## Cálculo y aviso médico
30 ml por kilo, entre 1600 y 2500 ml (mujeres) o 2000 y 3000 ml (hombres).
> Es una estimación y no reemplaza una indicación médica.

## Limitaciones
- En horario fijo, tras cumplir la meta quedan 7 días programados hasta abrir la app.
- El aviso "¿Ya despertaste?" cubre 14 días.
- El contador se reinicia a medianoche.

## Privacidad
La app no pide cuenta ni envía tus datos a un servidor.

## Autor
[@MaxStee1](https://github.com/MaxStee1)