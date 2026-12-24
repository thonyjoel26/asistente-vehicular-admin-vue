// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import { authStore } from '@/stores/auth'
import Login from '@/pages/Login.vue'
import Registro from '@/pages/Registro.vue'
import MainLayout from '@/layouts/MainLayout.vue'
import Inicio from '@/pages/Inicio.vue'

// Taller (existing)
import TallerList from '@/pages/taller/talleres/Listado.vue'
import TallerNuevo from '@/pages/taller/talleres/Nuevo.vue'
import TallerSucursalesList from '@/pages/taller/sucursales/Listado.vue'
import TallerSucursalesNuevo from '@/pages/taller/sucursales/Nuevo.vue'
import TallerAgendamientoList from '@/pages/taller/agendamientos/Listado.vue'

// Sistema (existing)
import FaqList from '@/pages/sistema/faq/Listado.vue'
import FaqNuevo from '@/pages/sistema/faq/Nuevo.vue'
import Push from '@/pages/sistema/push/Push.vue'

// Gestión - Clientes
import ClientesList from '@/pages/gestion/clientes/Listado.vue'
import ClientesNuevo from '@/pages/gestion/clientes/Nuevo.vue'

// Gestión - Vehículos
import VehiculosList from '@/pages/gestion/vehiculos/Listado.vue'
import VehiculosNuevo from '@/pages/gestion/vehiculos/Nuevo.vue'

// Gestión - Servicios
import ServiciosList from '@/pages/gestion/servicios/Listado.vue'
import ServiciosNuevo from '@/pages/gestion/servicios/Nuevo.vue'

// Gestión - Repuestos
import RepuestosList from '@/pages/gestion/repuestos/Listado.vue'
import RepuestosNuevo from '@/pages/gestion/repuestos/Nuevo.vue'

// Gestión - Reparaciones
import ReparacionesList from '@/pages/gestion/reparaciones/Listado.vue'
import ReparacionesNuevo from '@/pages/gestion/reparaciones/Nuevo.vue'

// Gestión - Presupuestos
import PresupuestosList from '@/pages/gestion/presupuestos/Listado.vue'
import PresupuestosNuevo from '@/pages/gestion/presupuestos/Nuevo.vue'

// Gestión - Facturas
import FacturasList from '@/pages/gestion/facturas/Listado.vue'
import FacturasNuevo from '@/pages/gestion/facturas/Nuevo.vue'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', name: 'login', component: Login },
  { path: '/registro', name: 'registro', component: Registro },
  {
    path: '/',
    component: MainLayout,
    children: [
      { path: '', redirect: 'index' },
      { path: 'index', name: 'index', component: Inicio },

      // Sistema
      { path: 'sistema', children: [
        { path: 'faq', name: 'faq_list', component: FaqList },
        { path: 'faq/nuevo', name: 'faq_nuevo', component: FaqNuevo },
        { path: 'push', name: 'envio-push', component: Push },
      ]},

      // Taller
      { path: 'taller', children: [
        { path: '', name: 'taller_list', component: TallerList },
        { path: 'nuevo', name: 'taller_nuevo', component: TallerNuevo },
        { path: ':id/sucursales', name: 'taller_sucursales_list', component: TallerSucursalesList },
        { path: ':id/sucursales/nuevo', name: 'taller_sucursales_nuevo', component: TallerSucursalesNuevo },
        { path: 'agendamientos', name: 'taller_agendamiento_list', component: TallerAgendamientoList },
      ]},

      // Gestión - Clientes
      { path: 'gestion', children: [
        { path: 'clientes', name: 'clientes_list', component: ClientesList },
        { path: 'clientes/nuevo', name: 'clientes_nuevo', component: ClientesNuevo },
        { path: 'clientes/:id/editar', name: 'clientes_editar', component: ClientesNuevo },

        { path: 'vehiculos', name: 'vehiculos_list', component: VehiculosList },
        { path: 'vehiculos/nuevo', name: 'vehiculos_nuevo', component: VehiculosNuevo },
        { path: 'vehiculos/:id/editar', name: 'vehiculos_editar', component: VehiculosNuevo },

        { path: 'servicios', name: 'servicios_list', component: ServiciosList },
        { path: 'servicios/nuevo', name: 'servicios_nuevo', component: ServiciosNuevo },
        { path: 'servicios/:id/editar', name: 'servicios_editar', component: ServiciosNuevo },

        { path: 'repuestos', name: 'repuestos_list', component: RepuestosList },
        { path: 'repuestos/nuevo', name: 'repuestos_nuevo', component: RepuestosNuevo },
        { path: 'repuestos/:id/editar', name: 'repuestos_editar', component: RepuestosNuevo },

        { path: 'reparaciones', name: 'reparaciones_list', component: ReparacionesList },
        { path: 'reparaciones/nuevo', name: 'reparaciones_nuevo', component: ReparacionesNuevo },
        { path: 'reparaciones/:id/editar', name: 'reparaciones_editar', component: ReparacionesNuevo },

        { path: 'presupuestos', name: 'presupuestos_list', component: PresupuestosList },
        { path: 'presupuestos/nuevo', name: 'presupuestos_nuevo', component: PresupuestosNuevo },
        { path: 'presupuestos/:id/editar', name: 'presupuestos_editar', component: PresupuestosNuevo },

        { path: 'facturas', name: 'facturas_list', component: FacturasList },
        { path: 'facturas/nuevo', name: 'facturas_nuevo', component: FacturasNuevo },
        { path: 'facturas/:id/editar', name: 'facturas_editar', component: FacturasNuevo },
      ]},
    ]
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const auth = authStore()
  const rutasPublicas = ['login', 'registro']
  const requiereAuth = !rutasPublicas.includes(to.name)

  if (auth.token && rutasPublicas.includes(to.name)) {
    next({ name: 'index' })
  } else if (requiereAuth && !auth.token) {
    next({ name: 'login' })
  } else {
    next()
  }
})

export default router
