<template>
  <div class="layout">
    <Sidebar v-if="sidebarVisible"/>

    <div class="content">
        <Header @toggleSidebar="sidebarVisible = !sidebarVisible"/>

        <main class="main-content px-5 py-4">
            <router-view /> <!-- Aquí se carga el contenido según la ruta -->
        </main>

        <Toast />
    </div>

  </div>
</template>

<script setup>

import { ref } from 'vue'
import Header from '@/components/layout/Header.vue'
import Sidebar from '@/components/layout/Sidebar.vue'
import Toast from '@/components/layout/Toast.vue'

const sidebarVisible = ref(true)

const toggleSidebar = () => {
  sidebarVisible.value = !sidebarVisible.value
}

</script>

<style>
.layout {
  min-height: 100vh;
  display: flex;
  width: 100%;
}

.sidebar {
  width: 300px;
  background-color: #212631;
  color: white;
  display: flex;
  flex-direction: column;
  flex-shrink: 0; /* esto evita que se contraiga */
}

.content {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
}

.main-content {
  width: 100%;
  max-width: 100vw;
  overflow-x: hidden; /* evita que el contenido desborde el layout */
}

/* Sidebar header que alinea con Header.vue */
.sidebar-header {
  min-height: 64px; /* igual al header */
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* Logo dentro del sidebar */
.sidebar-logo {
  max-height: 72px;
  object-fit: contain;
}

.sidebar-nav {
  padding-top: 1rem;
}
</style>