<template>
  <div>
    <PageHeader title="Presupuestos" subtitle="Gestiona los presupuestos del taller"/>
    <PageActions titleText="Listado de presupuestos" :showButton="true" buttonText="Nuevo" :onClick="agregar"/>

    <div class="card mb-4">
      <div v-if="loading" class="text-center mt-4 text-muted">Cargando datos...</div>
      
      <table v-else-if="listado && listado.length && !loading" class="table table-striped table-bordered">
        <thead>
          <tr>
            <th>#</th>
            <th>N° Presupuesto</th>
            <th>Cliente</th>
            <th>Vehículo</th>
            <th>Total</th>
            <th>Estado</th>
            <th>Fecha</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in listado" :key="item.id">
            <th scope="row">{{ index + 1 }}</th>
            <td><strong>{{ item.numero }}</strong></td>
            <td>{{ item.cliente_nombre }}</td>
            <td>{{ item.vehiculo_info }}</td>
            <td>${{ item.total?.toFixed(2) }}</td>
            <td>
              <span class="badge" :class="badgeEstado(item.estado)">{{ labelEstado(item.estado) }}</span>
            </td>
            <td>{{ item.fecha }}</td>
            <td>
              <div class="d-flex justify-content-end align-items-center gap-2">
                <button class="btn btn-sm btn-primary" @click="editar(item)" title="Editar"><i class="bi bi-pencil"></i></button>
                <button class="btn btn-sm btn-danger" @click="eliminar(item)" title="Eliminar"><i class="bi bi-trash"></i></button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      
      <div v-else class="text-center mt-4 text-muted">No hay datos para mostrar.</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/services/axios'
import Swal from 'sweetalert2'
import { useToastStore } from '@/stores/toast'
import PageHeader from '@/components/PageHeader.vue'
import PageActions from '@/components/PageActions.vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const toast = useToastStore()
const listado = ref([])
const loading = ref(true)

const badgeEstado = (estado) => {
  if (estado === 'aprobado') return 'bg-success'
  if (estado === 'rechazado') return 'bg-danger'
  return 'bg-warning text-dark'
}

const labelEstado = (estado) => {
  if (estado === 'aprobado') return 'Aprobado'
  if (estado === 'rechazado') return 'Rechazado'
  return 'Pendiente'
}

onMounted(async () => { await cargarDatos() })

const cargarDatos = async () => {
  try {
    loading.value = true
    const r = await api.get('/presupuestos')
    listado.value = r.data.data || []
  } catch (e) { console.error(e) }
  finally { loading.value = false }
}

const agregar = () => { router.push({ name: 'presupuestos_nuevo' }) }
const editar = (item) => { router.push({ name: 'presupuestos_editar', params: { id: item.id } }) }

const eliminar = async (item) => {
  const result = await Swal.fire({
    title: '¿Estás seguro?',
    text: `Se eliminará el presupuesto "${item.numero}"`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#6c757d',
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar'
  })
  if (result.isConfirmed) {
    try {
      const r = await api.delete('/presupuestos/' + item.id)
      toast.triggerToast({ message: r.data.mensaje, type: 'success' })
      await cargarDatos()
    } catch (e) {
      Swal.fire({ icon: 'error', title: '¡Lo sentimos!', text: 'No se pudo eliminar.' })
    }
  }
}
</script>
