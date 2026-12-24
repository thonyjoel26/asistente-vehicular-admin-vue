<template>
  <div>
    <PageHeader title="Servicios" subtitle="Gestiona los servicios que ofrece el taller"/>
    <PageActions :titleText="esEdicion ? 'Edición de servicio' : 'Creación de servicio'" :showButton="false"/>

    <div class="row">
        <div class="col-12">
            <div class="card mb-4">
                <div class="row g-3">
                    <div class="col-md-4">
                        <label class="form-label">Nombre</label>
                        <input class="form-control" type="text" v-model="nombre" placeholder="Ej: Cambio de aceite">
                        <div class="text-danger mb-3" v-if="errors.nombre">{{ errors.nombre }}</div>
                    </div>
                    <div class="col-md-8">
                        <label class="form-label">Descripción</label>
                        <input class="form-control" type="text" v-model="descripcion" placeholder="Descripción del servicio">
                        <div class="text-danger mb-3" v-if="errors.descripcion">{{ errors.descripcion }}</div>
                    </div>
                </div>
                <div class="row g-3 mt-2">
                    <div class="col-md-4">
                        <label class="form-label">Precio ($)</label>
                        <input class="form-control" type="number" step="0.01" v-model="precio" placeholder="0.00">
                        <div class="text-danger mb-3" v-if="errors.precio">{{ errors.precio }}</div>
                    </div>
                    <div class="col-md-4">
                        <label class="form-label">Duración estimada</label>
                        <input class="form-control" type="text" v-model="duracion" placeholder="Ej: 30 min">
                        <div class="text-danger mb-3" v-if="errors.duracion">{{ errors.duracion }}</div>
                    </div>
                </div>
                <div class="row g-3 mt-5">
                    <div class="col-12 d-flex justify-content-end">
                      <BotonCancelar :onclick="cancelar" class="me-3"/>
                      <BotonPrincipal :onclick="guardar" :disabled="cargando"/>
                    </div>
                </div>
            </div>
        </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useToastStore } from '@/stores/toast'
import api from '@/services/axios'
import Swal from 'sweetalert2'
import PageHeader from '@/components/PageHeader.vue'
import PageActions from '@/components/PageActions.vue'
import BotonPrincipal from '@/components/botones/BotonPrincipal.vue'
import BotonCancelar from '@/components/botones/BotonCancelar.vue'

const router = useRouter()
const route = useRoute()
const toast = useToastStore()
const esEdicion = ref(false)
const idEdicion = ref(null)
const nombre = ref('')
const descripcion = ref('')
const precio = ref('')
const duracion = ref('')
const cargando = ref(false)
const errors = ref({ nombre: '', descripcion: '', precio: '', duracion: '' })

onMounted(async () => {
  if (route.params.id) {
    esEdicion.value = true
    idEdicion.value = route.params.id
    try {
      const r = await api.get('/servicios/' + route.params.id)
      const data = r.data.data
      nombre.value = data.nombre; descripcion.value = data.descripcion; precio.value = data.precio; duracion.value = data.duracion
    } catch (e) { console.error(e) }
  }
})

const cancelar = () => { router.back() }

const guardar = async () => {
  try {
    if (!validarCampos()) return
    const datos = { nombre: nombre.value, descripcion: descripcion.value, precio: parseFloat(precio.value), duracion: duracion.value }
    cargando.value = true
    let r
    if (esEdicion.value) r = await api.put('/servicios/' + idEdicion.value, datos)
    else r = await api.post('/servicios', datos)
    toast.triggerToast({ message: r.data.mensaje, type: 'success' })
    router.push({ name: 'servicios_list' })
  } catch (error) {
    const t = error.response?.data?.titulo || '¡Lo sentimos!'
    const m = error.response?.data?.mensaje || error.message
    Swal.fire({ icon: 'error', title: t, text: m, confirmButtonText: 'Aceptar' })
  } finally { cargando.value = false }
}

const validarCampos = () => {
  errors.value = { nombre: '', descripcion: '', precio: '', duracion: '' }
  let v = true
  if (!nombre.value) { errors.value.nombre = 'El nombre es obligatorio.'; v = false }
  if (!precio.value || parseFloat(precio.value) <= 0) { errors.value.precio = 'El precio es obligatorio y debe ser mayor a 0.'; v = false }
  return v
}
</script>
