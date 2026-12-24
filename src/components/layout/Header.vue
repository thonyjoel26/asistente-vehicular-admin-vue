<template>
    <header class="navbar bg-white border-bottom shadow-sm w-100 justify-content-between align-items-center px-3 py-3">
        <button
            class="btn me-auto"
            type="button"
            @click="emit('toggleSidebar')"
        >
            <i class="bi bi-list fs-3"></i>
        </button>

        <div class="dropdown ms-auto">
            <a
                href="#"
                class="d-flex align-items-center text-decoration-none"
                id="userDropdown"
                data-bs-toggle="dropdown"
                aria-expanded="false"
            >
                <img
                    src="/images/avatars/2.jpg"
                    alt="user"
                    class="rounded-circle"
                    width="56"
                    height="56"
                />
            </a>
            <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="userDropdown">
                <li><a class="dropdown-item" href="#">Mi perfil</a></li>
                <!--<li><a class="dropdown-item" href="#">Configuración</a></li>-->
                <li><hr class="dropdown-divider" /></li>
                <li><a class="dropdown-item" href="#" @click.prevent="cerrarSesion">Cerrar sesión</a></li>
            </ul>
        </div>
    </header>
</template>

<script setup>

import { defineEmits } from 'vue'
import { authStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const emit = defineEmits(['toggleSidebar'])
const auth = authStore()
const router = useRouter()

function cerrarSesion() {
  auth.logout()
  router.push({ name: 'login' })
}

</script>

<style scoped>
header.navbar {
  min-height: 64px; /* altura consistente */
}
</style>