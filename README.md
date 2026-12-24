# Asistente vehicular · Panel de administración (proyecto de tesis)

Panel web de administración del sistema de asistente vehicular desarrollado como proyecto de titulación de Ingeniería en Tecnologías de la Información (Universidad de Guayaquil).

## Funcionalidades
- Inicio de sesión y registro con validaciones y manejo de roles (administrador / cliente).
- Gestión de usuarios, módulos del taller y configuración del sistema.
- Estado global persistente con Pinia y rutas protegidas con Vue Router.
- API simulada con json-server y rutas personalizadas de autenticación (`server/`).

## Stack
Vue 3 (Composition API, `<script setup>`) · Vite · Pinia · Vue Router · Axios · Bootstrap 5 · SweetAlert2 · Node.js (json-server)

## Correr en local
```bash
npm install
cd server && npm install && node server.js   # API de prueba
cd .. && npm run dev
```
Los usuarios de `server/db.json` son de prueba.

Desarrollado por **Anthony Proaño** · [LinkedIn](https://www.linkedin.com/in/anthony-proa%C3%B1o-271043244) · [GitHub](https://github.com/thonyjoel26)
