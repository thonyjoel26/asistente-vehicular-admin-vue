<template>
  <div>
    <PageHeader 
      title="Agendamientos de talleres" 
      subtitle="Administra los agendamientos de talleres creados por los clientes"
    />
    
    <PageActions
      titleText="Listado de agendamientos"
      :showButton="false"/>

    <div class="card mb-4">
      <div v-if="loading" class="text-center mt-4 text-muted">
        Cargando datos...
      </div>
      
      <table v-else-if="listado && listado.length && ! loading" class="table table-striped table-bordered">
        <thead>
          <tr>
            <th>#</th>
            <th>Cliente</th>
            <th>Taller</th>
            <th>Fecha cita</th>
            <th>Horario cita</th>
            <th>Vehiculo</th>
            <th>Tipo vehículo</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in listado" :key="item.id">
            <th scope="row">{{ index + 1 }}</th>
            <td>{{ item.usuario.nombres }} {{ item.usuario.apellidos }}</td>
            <td>{{ item.sucursal.nombre }}</td>
            <td>{{ item.fecha_cita_formatt }}</td>
            <td>{{ item.hora_inicio }} - {{ item.hora_fin }}</td>
            <td>{{ item.vehiculo.marca }} {{ item.vehiculo.modelo }} {{ item.vehiculo.color }} {{ item.vehiculo.anio }}</td>
            <td>{{ item.vehiculo.tipo_vehiculo.value }}</td>
            <td>
              <div class="d-flex justify-content-end align-items-center gap-2">
                    <button class="btn btn-sm btn-danger" @click="cancelar(item)" aria-label="Cancelar agendamiento" title="Cancelar agendamiento" :disabled="cargando">
                        <i class="bi bi-x-circle"></i>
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
import { useToastStore } from '@/stores/toast'
import api from '@/services/axios'
import Swal from 'sweetalert2'
import PageHeader from '@/components/PageHeader.vue'
import PageActions from '@/components/PageActions.vue'
import { useRouter } from 'vue-router'

const toast = useToastStore()
const router = useRouter()

const listado = ref([])
const cargando = ref(false)
const loading = ref(true)

onMounted(async () => {
  try {
    const response = await api.get('/taller/agendamiento/cita/todas/activas')
    listado.value = response.data.data || []
  } catch (error) {
    console.error('Error al cargar los datos:', error)
  } finally {
    loading.value = false
  }
})

const cancelar = async (item) => {
    console.log("cancelando agendamiento...")
    let tituloAlert = "¡Lo sentimos!"
    let mensajeAlert = "Hubo un error desconocido, intenta nuevamente."
    
    try {
        cargando.value = true
        const response = await api.delete('/taller/agendamiento/cita/' + item.id)
        
        toast.triggerToast({
            message: response.data.mensaje,
            type: 'success'
        })

    } catch (error) {
        console.error('Error al cargar los datos:', error)

        if (error.response) {
            console.error('Error del servidor:', error.response.data)
            tituloAlert = error.response.data.titulo
            mensajeAlert = error.response.data.mensaje
        } else {
            console.error('Error de red o conexión:', error.message)
            mensajeAlert = error.message
        }

        Swal.fire({
            icon: 'error',
            title: tituloAlert,
            text: mensajeAlert,
            confirmButtonText: 'Aceptar',
        })
    } finally {
        cargando.value = false
    }
}
</script>

<style scoped>
</style>