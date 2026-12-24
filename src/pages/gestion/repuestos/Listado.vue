<template>
  <div>
    <PageHeader title="Repuestos" subtitle="Gestiona el inventario de repuestos"/>
    <PageActions titleText="Listado de repuestos" :showButton="true" buttonText="Nuevo" :onClick="agregar"/>

    <div class="card mb-4">
      <div v-if="loading" class="text-center mt-4 text-muted">Cargando datos...</div>
      
      <table v-else-if="listado && listado.length && !loading" class="table table-striped table-bordered">
        <thead>
          <tr>
            <th>#</th>
            <th>Código</th>
            <th>Nombre</th>
            <th>Descripción</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in listado" :key="item.id">
            <th scope="row">{{ index + 1 }}</th>
            <td><strong>{{ item.codigo }}</strong></td>
            <td>{{ item.nombre }}</td>
            <td>{{ item.descripcion }}</td>
            <td>${{ item.precio?.toFixed(2) }}</td>
            <td>
              <span :class="item.stock <= 5 ? 'badge bg-danger' : 'badge bg-success'">
                {{ item.stock }}
              </span>
            </td>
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

onMounted(async () => { await cargarDatos() })

const cargarDatos = async () => {
  try { loading.value = true; const r = await api.get('/repuestos'); listado.value = r.data.data || [] }
  catch (e) { console.error(e) }
  finally { loading.value = false }
}

const agregar = () => { router.push({ name: 'repuestos_nuevo' }) }
const editar = (item) => { router.push({ name: 'repuestos_editar', params: { id: item.id } }) }

const eliminar = async (item) => {
  const result = await Swal.fire({ title: '¿Estás seguro?', text: `Se eliminará "${item.nombre}"`, icon: 'warning', showCancelButton: true, confirmButtonColor: '#d33', cancelButtonColor: '#6c757d', confirmButtonText: 'Sí, eliminar', cancelButtonText: 'Cancelar' })
  if (result.isConfirmed) {
    try { const r = await api.delete('/repuestos/' + item.id); toast.triggerToast({ message: r.data.mensaje, type: 'success' }); await cargarDatos() }
    catch (e) { Swal.fire({ icon: 'error', title: '¡Lo sentimos!', text: 'No se pudo eliminar.' }) }
  }
}
</script>
