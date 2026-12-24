<template>
  <div>
    <PageHeader 
      title="Vehículos" 
      subtitle="Gestiona los vehículos registrados"
    />
    
    <PageActions
      titleText="Listado de vehículos"  
      :showButton="true"
      buttonText="Nuevo"
      :onClick="agregar"/>

    <div class="card mb-4">
      <div v-if="loading" class="text-center mt-4 text-muted">
        Cargando datos...
      </div>
      
      <table v-else-if="listado && listado.length && ! loading" class="table table-striped table-bordered">
        <thead>
          <tr>
            <th>#</th>
            <th>Placa</th>
            <th>Marca</th>
            <th>Modelo</th>
            <th>Año</th>
            <th>Color</th>
            <th>Tipo</th>
            <th>Km</th>
            <th>Cliente</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in listado" :key="item.id">
            <th scope="row">{{ index + 1 }}</th>
            <td><strong>{{ item.placa }}</strong></td>
            <td>{{ item.marca }}</td>
            <td>{{ item.modelo }}</td>
            <td>{{ item.anio }}</td>
            <td>{{ item.color }}</td>
            <td>{{ item.tipo }}</td>
            <td>{{ item.kilometraje?.toLocaleString() }}</td>
            <td>{{ item.cliente_nombre }}</td>
            <td>
              <div class="d-flex justify-content-end align-items-center gap-2">
                <button class="btn btn-sm btn-primary" @click="editar(item)" title="Editar">
                  <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-danger" @click="eliminar(item)" title="Eliminar">
                  <i class="bi bi-trash"></i>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      
      <div v-else class="text-center mt-4 text-muted">
        No hay datos para mostrar.
      </div>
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

onMounted(async () => {
  await cargarDatos()
})

const cargarDatos = async () => {
  try {
    loading.value = true
    const response = await api.get('/vehiculos')
    listado.value = response.data.data || []
  } catch (error) {
    console.error('Error al cargar los datos:', error)
  } finally {
    loading.value = false
  }
}

const agregar = () => {
    router.push({ name: 'vehiculos_nuevo' })
}

const editar = (item) => {
  router.push({ name: 'vehiculos_editar', params: { id: item.id } })
}

const eliminar = async (item) => {
  const result = await Swal.fire({
    title: '¿Estás seguro?',
    text: `Se eliminará el vehículo "${item.placa} - ${item.marca} ${item.modelo}"`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#6c757d',
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar'
  })

  if (result.isConfirmed) {
    try {
      const response = await api.delete('/vehiculos/' + item.id)
      toast.triggerToast({ message: response.data.mensaje, type: 'success' })
      await cargarDatos()
    } catch (error) {
      console.error('Error al eliminar:', error)
      Swal.fire({ icon: 'error', title: '¡Lo sentimos!', text: 'No se pudo eliminar el registro.' })
    }
  }
}
</script>

<style scoped>
</style>
