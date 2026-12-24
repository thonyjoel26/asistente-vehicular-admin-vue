<template>
    <aside class="sidebar">
        <div class="sidebar-header d-flex align-items-center justify-content-between px-1 py-2">
            <router-link :to="{ name: 'index' }" class="d-inline-block px-2">
                <span class="text-white fw-bold fs-5">🚗 AutoTaller</span>
            </router-link>
          
             <button class="btn d-lg-none close-btn" @click="toggleSidebar">
                <i class="bi bi-x-lg"></i>
            </button>
        </div>


        <ul class="nav flex-column sidebar-nav px-2">

            <!-- Dashboard -->
            <li class="nav-item">
                <router-link class="nav-link d-flex align-items-center gap-2 text-white" :to="{ name: 'index' }">
                    <i class="bi bi-speedometer2 me-2"></i>
                    <span>Dashboard</span>
                </router-link>
            </li>

            <!-- ===== GESTIÓN ===== -->
            <li class="nav-title">Gestión</li>

            <!-- Clientes -->
            <li class="nav-item">
                <router-link class="nav-link d-flex align-items-center gap-2 text-white" :to="{ name: 'clientes_list' }">
                    <i class="bi bi-people me-2"></i>
                    <span>Clientes</span>
                </router-link>
            </li>

            <!-- Vehículos -->
            <li class="nav-item">
                <router-link class="nav-link d-flex align-items-center gap-2 text-white" :to="{ name: 'vehiculos_list' }">
                    <i class="bi bi-car-front me-2"></i>
                    <span>Vehículos</span>
                </router-link>
            </li>

            <!-- Reparaciones -->
            <li class="nav-item">
                <router-link class="nav-link d-flex align-items-center gap-2 text-white" :to="{ name: 'reparaciones_list' }">
                    <i class="bi bi-wrench-adjustable me-2"></i>
                    <span>Reparaciones</span>
                </router-link>
            </li>

            <!-- Presupuestos -->
            <li class="nav-item">
                <router-link class="nav-link d-flex align-items-center gap-2 text-white" :to="{ name: 'presupuestos_list' }">
                    <i class="bi bi-receipt me-2"></i>
                    <span>Presupuestos</span>
                </router-link>
            </li>

            <!-- Facturas -->
            <li class="nav-item">
                <router-link class="nav-link d-flex align-items-center gap-2 text-white" :to="{ name: 'facturas_list' }">
                    <i class="bi bi-file-earmark-text me-2"></i>
                    <span>Facturas</span>
                </router-link>
            </li>

            <!-- ===== CATÁLOGOS ===== -->
            <li class="nav-title">Catálogos</li>

            <!-- Servicios -->
            <li class="nav-item">
                <router-link class="nav-link d-flex align-items-center gap-2 text-white" :to="{ name: 'servicios_list' }">
                    <i class="bi bi-gear me-2"></i>
                    <span>Servicios</span>
                </router-link>
            </li>

            <!-- Repuestos -->
            <li class="nav-item">
                <router-link class="nav-link d-flex align-items-center gap-2 text-white" :to="{ name: 'repuestos_list' }">
                    <i class="bi bi-box-seam me-2"></i>
                    <span>Repuestos</span>
                </router-link>
            </li>

            <!-- ===== TALLER ===== -->
            <li class="nav-title">Taller</li>

            <li class="nav-item">
                <button
                    class="nav-link d-flex align-items-center gap-2 w-100 bg-transparent border-0 text-start text-white"
                    @click="toggle('catalogo_taller')"
                >
                    <i class="bi bi-collection me-2"></i>
                    <span>Sucursales</span>
                    <i class="bi" :class="iconChevron(open.catalogo_taller)"></i>
                </button>

                <ul v-show="open.catalogo_taller" class="nav flex-column ps-4">
                    <li class="nav-item">
                        <router-link class="nav-link" :to="{ name: 'taller_list' }">Talleres</router-link>
                    </li>
                </ul>
            </li>

            <li class="nav-item">
                <button
                    class="nav-link d-flex align-items-center gap-2 w-100 bg-transparent border-0 text-start text-white"
                    @click="toggle('cita_taller')"
                >
                    <i class="bi bi-calendar-check me-2"></i>
                    <span>Citas</span>
                    <i class="bi" :class="iconChevron(open.cita_taller)"></i>
                </button>

                <ul v-show="open.cita_taller" class="nav flex-column ps-4">
                    <li class="nav-item">
                        <router-link class="nav-link" :to="{ name: 'taller_agendamiento_list' }">Ver agendamientos</router-link>
                    </li>
                </ul>
            </li>

            <!-- ===== SISTEMA ===== -->
            <li class="nav-title">Sistema</li>

             <li class="nav-item">
                <router-link class="nav-link d-flex align-items-center gap-2 text-white" :to="{ name: 'faq_list' }">
                    <i class="bi bi-question-circle me-2"></i>
                    <span>Preguntas frecuentes</span>
                </router-link>
            </li>

            <li class="nav-item">
                <router-link class="nav-link d-flex align-items-center gap-2 text-white" :to="{ name: 'envio-push' }">
                    <i class="bi bi-bell me-2"></i>
                    <span>Notificaciones push</span>
                </router-link>
            </li>
        </ul>
        
    </aside>
</template>

<script setup>

import { reactive } from 'vue'

const open = reactive({
    catalogo_taller: false,
    cita_taller: false,
})

const toggle = (menu) => {
  open[menu] = !open[menu]
}

const toggleSidebar = () => {
  const sidebar = document.getElementById('sidebar')
  sidebar?.classList.toggle('d-none')
}

function iconChevron(state) {
  return state ? 'bi-chevron-up ms-auto' : 'bi-chevron-down ms-auto'
}

</script>

<style scoped>
.close-btn i {
  color: #B2B4B8;
  font-size: 1.25rem;
}

.nav-title {
  padding-left: 0.75rem;
  margin-top: 1rem;
  font-weight: 600;
  font-size: 0.8rem;
  color: #757373;
  text-transform: uppercase;
}

.nav-link {
  padding: 0.5rem 0.75rem;
  font-size: 1em;
  color: #dee2e6;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.nav-link:hover {
  background-color: rgba(255, 255, 255, 0.05);
  color: #ffffff;
}
.router-link-active {
  background-color: rgba(255, 255, 255, 0.1);
  font-weight: 500;
}
</style>
