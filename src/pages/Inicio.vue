<template>
  <div>
    <PageHeader 
      title="Dashboard" 
      subtitle="Bienvenido al sistema de administración del taller automotriz"
    />

    <!-- Stats Cards -->
    <div class="row g-4 mb-4">
      <div class="col-sm-6 col-xl-3" v-for="stat in stats" :key="stat.label">
        <div class="card h-100 border-0 shadow-sm">
          <div class="card-body d-flex align-items-center gap-3">
            <div class="stat-icon rounded-3 d-flex align-items-center justify-content-center" :style="{ backgroundColor: stat.color + '20' }">
              <i :class="stat.icon" :style="{ color: stat.color, fontSize: '1.8rem' }"></i>
            </div>
            <div>
              <div class="text-muted small">{{ stat.label }}</div>
              <div class="fw-bold fs-3">
                <span v-if="loadingStats" class="spinner-border spinner-border-sm text-secondary"></span>
                <span v-else>{{ stat.value }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Accesos Rápidos -->
    <div class="row g-4">
      <div class="col-12">
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <h5 class="fw-bold mb-3">Accesos rápidos</h5>
            <div class="row g-3">
              <div class="col-6 col-md-3" v-for="acc in accesos" :key="acc.name">
                <router-link :to="{ name: acc.route }" class="text-decoration-none">
                  <div class="acceso-card text-center p-3 rounded-3 border">
                    <i :class="acc.icon" style="font-size: 2rem;" :style="{ color: acc.color }"></i>
                    <div class="mt-2 small fw-semibold text-dark">{{ acc.label }}</div>
                  </div>
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/services/axios'
import PageHeader from '@/components/PageHeader.vue'

const loadingStats = ref(true)

const stats = ref([
  { label: 'Clientes', value: '-', icon: 'bi bi-people-fill', color: '#0d6efd' },
  { label: 'Vehículos', value: '-', icon: 'bi bi-car-front-fill', color: '#198754' },
  { label: 'Reparaciones activas', value: '-', icon: 'bi bi-wrench-adjustable', color: '#fd7e14' },
  { label: 'Presupuestos pendientes', value: '-', icon: 'bi bi-receipt', color: '#6f42c1' },
  { label: 'Facturas emitidas', value: '-', icon: 'bi bi-file-earmark-text-fill', color: '#0dcaf0' },
  { label: 'Servicios', value: '-', icon: 'bi bi-gear-fill', color: '#6c757d' },
  { label: 'Repuestos en stock', value: '-', icon: 'bi bi-box-seam-fill', color: '#dc3545' },
  { label: 'Talleres', value: '-', icon: 'bi bi-building', color: '#20c997' },
])

const accesos = [
  { label: 'Nuevo cliente', route: 'clientes_nuevo', icon: 'bi bi-person-plus-fill', color: '#0d6efd' },
  { label: 'Nuevo vehículo', route: 'vehiculos_nuevo', icon: 'bi bi-car-front-fill', color: '#198754' },
  { label: 'Nueva reparación', route: 'reparaciones_nuevo', icon: 'bi bi-wrench-adjustable', color: '#fd7e14' },
  { label: 'Nuevo presupuesto', route: 'presupuestos_nuevo', icon: 'bi bi-receipt', color: '#6f42c1' },
  { label: 'Nueva factura', route: 'facturas_nuevo', icon: 'bi bi-file-earmark-plus', color: '#0dcaf0' },
  { label: 'Ver agendamientos', route: 'taller_agendamiento_list', icon: 'bi bi-calendar-check-fill', color: '#dc3545' },
  { label: 'Preguntas frecuentes', route: 'faq_list', icon: 'bi bi-question-circle-fill', color: '#6c757d' },
  { label: 'Enviar notificación', route: 'envio-push', icon: 'bi bi-bell-fill', color: '#20c997' },
]

onMounted(async () => {
  try {
    const response = await api.get('/dashboard/stats')
    const data = response.data.data
    stats.value[0].value = data.clientes
    stats.value[1].value = data.vehiculos
    stats.value[2].value = data.reparaciones_activas
    stats.value[3].value = data.presupuestos_pendientes
    stats.value[4].value = data.facturas_total
    stats.value[5].value = data.servicios
    stats.value[6].value = data.repuestos
    // talleres
    const tallRes = await api.get('/taller')
    stats.value[7].value = (tallRes.data.data || []).length
  } catch (error) {
    console.error('Error al cargar estadísticas:', error)
  } finally {
    loadingStats.value = false
  }
})
</script>

<style scoped>
.stat-icon {
  width: 56px;
  height: 56px;
  flex-shrink: 0;
}

.acceso-card {
  cursor: pointer;
  transition: all 0.2s ease;
  background-color: #fff;
}

.acceso-card:hover {
  background-color: #f8f9fa;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
}
</style>