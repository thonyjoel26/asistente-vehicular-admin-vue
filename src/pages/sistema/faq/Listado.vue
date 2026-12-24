<template>
  <div>
    <PageHeader 
      title="Preguntas frecuentes" 
      subtitle="Gestiona las preguntas frecuentes que se mostrará en la aplicación"
    />
    
    <PageActions
      titleText="Listado de preguntas frecuentes"  
      :showButton="true"
      :onClick="agregar"/>

    <div class="card mb-4">
      <div v-if="loading" class="text-center mt-4 text-muted">
        Cargando datos...
      </div>
      
      <table v-else-if="listado && listado.length && ! loading" class="table table-striped table-bordered">
        <thead>
          <tr>
            <th>#</th>
            <th>Pregunta</th>
            <th>Respuesta</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in listado" :key="item.id">
            <th scope="row">{{ index + 1 }}</th>
            <td>{{ item.pregunta }}</td>
            <td>{{ item.respuesta }}</td>
            <td>
              <div class="d-flex align-items-center gap-3">
                <button class="btn btn-sm btn-primary" @click="editar(item)">
                  <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-danger" @click="eliminar(item)">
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
    const response = await api.get('/general/pregunta-frecuente/todas')
    listado.value = response.data.data || []
  } catch (error) {
    console.error('Error al cargar los datos:', error)
  } finally {
    loading.value = false
  }
})

const agregar = () => {
    router.push({ name: 'faq_nuevo' })
}

</script>

<style scoped>
</style>