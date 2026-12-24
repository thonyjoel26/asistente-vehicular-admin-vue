<template>
  <div>
    <PageHeader 
      title="Sucursales por taller" 
      subtitle="Las sucursales del taller"
    />
    
    <PageActions
      titleText="Listado de sucursales"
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
            <th>Nombre</th>
            <th>Descripcion</th>
            <th>Direccion</th>
            <th>Email</th>
            <th>Telefono</th>
            <th>Whatsapp</th>
            <th>Matriz</th>
            <th>Es 24 horas</th>
            <th>Horario</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in listado" :key="item.id">
            <th scope="row">{{ index + 1 }}</th>
            <td>{{ item.nombre }}</td>
            <td>{{ item.descripcion }}</td>
            <td>{{ item.direccion }}</td>
            <td>{{ item.email }}</td>
            <td>{{ item.telefono }}</td>
            <td>{{ item.telefono_ws }}</td>
            <td>{{ item.es_matriz ? 'SI' : 'NO' }}</td>
            <td>{{ item.abierto_24_horas ? 'SI' : 'NO' }}</td>
            <td>{{ item.hora_apertura }} - {{ item.hora_cierre }}</td>
            <td>
                <div class="d-flex justify-content-end align-items-center gap-2">
                    <button class="btn btn-sm btn-success" @click="verEnMapa(item)" aria-label="Ver ubicación en Google Maps" title="Ver ubicación en Google Maps">
                        <i class="bi bi-geo-alt-fill"></i>
                    </button>
                    <button class="btn btn-sm btn-primary" @click="editar(item)" aria-label="Editar" title="Editar">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" @click="eliminar(item)" aria-label="Eliminar" title="Eliminar">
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
import { useRouter, useRoute } from 'vue-router'
import api from '@/services/axios'
import PageHeader from '@/components/PageHeader.vue'
import PageActions from '@/components/PageActions.vue'

const router = useRouter()
const route = useRoute()

const listado = ref([])
const loading = ref(true)

const tallerId = route.params.id

onMounted(async () => {
  try {
    const response = await api.get(`/taller/${tallerId}/sucursales`)
    listado.value = response.data.data.sucursales || []
  } catch (error) {
    console.error('Error al cargar los datos:', error)
  } finally {
    loading.value = false
  }
})

const agregar = () => {
    router.push({ name: 'taller_sucursales_nuevo', params: { tallerId } })
}

const verEnMapa = (sucursal) => {
    let url = `https://www.google.com/maps/search/${encodeURIComponent(sucursal.direccion)}`

    if(sucursal.latitud && sucursal.longitud) {
        url = `https://www.google.com/maps?q=${sucursal.latitud},${sucursal.longitud}`    
    }

    window.open(url, '_blank')
}
</script>

<style scoped>
</style>