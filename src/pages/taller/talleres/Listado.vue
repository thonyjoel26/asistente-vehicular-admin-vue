<template>
  <div>
    <PageHeader 
      title="Talleres" 
      subtitle="Crea los talleres de tu compañía"
    />
    
    <PageActions
      titleText="Listado de talleres"  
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
            <th>Email</th>
            <th>Telefono</th>
            <th>Whatsapp</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in listado" :key="item.id">
            <th scope="row">{{ index + 1 }}</th>
            <td>{{ item.nombre }}</td>
            <td>{{ item.descripcion }}</td>
            <td>{{ item.email }}</td>
            <td>{{ item.telefono }}</td>
            <td>{{ item.telefono_ws }}</td>
            <td>
              <div class="d-flex justify-content-end align-items-center gap-2">
                <button class="btn btn-sm btn-secondary" @click="verSucursales(item.id)" aria-label="Ver sucursales" title="Ver sucursales">
                    <i class="bi bi-building"></i>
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
import api from '@/services/axios'
import PageHeader from '@/components/PageHeader.vue'
import PageActions from '@/components/PageActions.vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const listado = ref([])
const loading = ref(true)

onMounted(async () => {
  try {
    const response = await api.get('/taller')
    listado.value = response.data.data || []
  } catch (error) {
    console.error('Error al cargar los datos:', error)
  } finally {
    loading.value = false
  }
})

const agregar = () => {
    router.push({ name: 'taller_nuevo' })
}

const verSucursales = (id) => {
  router.push({ name: 'taller_sucursales_list', params: { id } })
}

</script>

<style scoped>
</style>