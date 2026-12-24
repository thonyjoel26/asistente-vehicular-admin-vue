<template>
  <div>
    <PageHeader title="Repuestos" subtitle="Gestiona el inventario de repuestos"/>
    <PageActions :titleText="esEdicion ? 'Edición de repuesto' : 'Creación de repuesto'" :showButton="false"/>

    <div class="row">
        <div class="col-12">
            <div class="card mb-4">
                <div class="row g-3">
                    <div class="col-md-3">
                        <label class="form-label">Código</label>
                        <input class="form-control" type="text" v-model="codigo" placeholder="Ej: REP-001">
                        <div class="text-danger mb-3" v-if="errors.codigo">{{ errors.codigo }}</div>
                    </div>
                    <div class="col-md-4">
                        <label class="form-label">Nombre</label>
                        <input class="form-control" type="text" v-model="nombre" placeholder="Nombre del repuesto">
                        <div class="text-danger mb-3" v-if="errors.nombre">{{ errors.nombre }}</div>
                    </div>
                    <div class="col-md-5">
                        <label class="form-label">Descripción</label>
                        <input class="form-control" type="text" v-model="descripcion" placeholder="Descripción del repuesto">
                    </div>
                </div>
                <div class="row g-3 mt-2">
                    <div class="col-md-3">
                        <label class="form-label">Precio ($)</label>
                        <input class="form-control" type="number" step="0.01" v-model="precio" placeholder="0.00">
                        <div class="text-danger mb-3" v-if="errors.precio">{{ errors.precio }}</div>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">Stock</label>
                        <input class="form-control" type="number" v-model="stock" placeholder="0">
                        <div class="text-danger mb-3" v-if="errors.stock">{{ errors.stock }}</div>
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
const codigo = ref('')
const nombre = ref('')
const descripcion = ref('')
const precio = ref('')
const stock = ref('')
const cargando = ref(false)
const errors = ref({ codigo: '', nombre: '', precio: '', stock: '' })

onMounted(async () => {
  if (route.params.id) {
    esEdicion.value = true
    idEdicion.value = route.params.id
    try {
      const r = await api.get('/repuestos/' + route.params.id)
      const data = r.data.data
      codigo.value = data.codigo; nombre.value = data.nombre; descripcion.value = data.descripcion
      precio.value = data.precio; stock.value = data.stock
    } catch (e) { console.error(e) }
  }
})

const cancelar = () => { router.back() }

const guardar = async () => {
  try {
    if (!validarCampos()) return
    const datos = { codigo: codigo.value, nombre: nombre.value, descripcion: descripcion.value, precio: parseFloat(precio.value), stock: parseInt(stock.value) || 0 }
    cargando.value = true
    let r
    if (esEdicion.value) r = await api.put('/repuestos/' + idEdicion.value, datos)
    else r = await api.post('/repuestos', datos)
    toast.triggerToast({ message: r.data.mensaje, type: 'success' })
    router.push({ name: 'repuestos_list' })
  } catch (error) {
    const t = error.response?.data?.titulo || '¡Lo sentimos!'
    const m = error.response?.data?.mensaje || error.message
    Swal.fire({ icon: 'error', title: t, text: m, confirmButtonText: 'Aceptar' })
  } finally { cargando.value = false }
}

const validarCampos = () => {
  errors.value = { codigo: '', nombre: '', precio: '', stock: '' }
  let v = true
  if (!codigo.value) { errors.value.codigo = 'El código es obligatorio.'; v = false }
  if (!nombre.value) { errors.value.nombre = 'El nombre es obligatorio.'; v = false }
  if (!precio.value || parseFloat(precio.value) <= 0) { errors.value.precio = 'El precio es obligatorio.'; v = false }
  if (stock.value === '' || parseInt(stock.value) < 0) { errors.value.stock = 'El stock es obligatorio.'; v = false }
  return v
}
</script>
