<template>
  <div>
    <PageHeader title="Reparaciones" subtitle="Gestiona las reparaciones de los vehículos"/>
    <PageActions :titleText="esEdicion ? 'Edición de reparación' : 'Nueva reparación'" :showButton="false"/>

    <div class="row">
        <div class="col-12">
            <div class="card mb-4">
                <div class="row g-3">
                    <div class="col-md-4">
                        <label class="form-label">Cliente</label>
                        <select class="form-select" v-model="id_cliente" @change="cargarVehiculos">
                          <option disabled value="">Seleccione cliente</option>
                          <option v-for="c in clientes" :key="c.id" :value="c.id">{{ c.nombre }} {{ c.apellido }}</option>
                        </select>
                        <div class="text-danger mb-3" v-if="errors.id_cliente">{{ errors.id_cliente }}</div>
                    </div>
                    <div class="col-md-4">
                        <label class="form-label">Vehículo</label>
                        <select class="form-select" v-model="id_vehiculo">
                          <option disabled value="">Seleccione vehículo</option>
                          <option v-for="v in vehiculosFiltrados" :key="v.id" :value="v.id">{{ v.placa }} - {{ v.marca }} {{ v.modelo }}</option>
                        </select>
                        <div class="text-danger mb-3" v-if="errors.id_vehiculo">{{ errors.id_vehiculo }}</div>
                    </div>
                    <div class="col-md-4">
                        <label class="form-label">Estado</label>
                        <select class="form-select" v-model="estado">
                          <option value="pendiente">Pendiente</option>
                          <option value="en_progreso">En progreso</option>
                          <option value="completada">Completada</option>
                        </select>
                    </div>
                </div>
                <div class="row g-3 mt-2">
                    <div class="col-md-12">
                        <label class="form-label">Descripción del problema</label>
                        <textarea class="form-control" rows="3" v-model="descripcion" placeholder="Describa el problema del vehículo"></textarea>
                        <div class="text-danger mb-3" v-if="errors.descripcion">{{ errors.descripcion }}</div>
                    </div>
                </div>
                <div class="row g-3 mt-2">
                    <div class="col-md-12">
                        <label class="form-label">Diagnóstico</label>
                        <textarea class="form-control" rows="3" v-model="diagnostico" placeholder="Diagnóstico técnico"></textarea>
                    </div>
                </div>
                <div class="row g-3 mt-2">
                    <div class="col-md-4">
                        <label class="form-label">Fecha ingreso</label>
                        <input class="form-control" type="date" v-model="fecha_ingreso">
                        <div class="text-danger mb-3" v-if="errors.fecha_ingreso">{{ errors.fecha_ingreso }}</div>
                    </div>
                    <div class="col-md-4">
                        <label class="form-label">Fecha estimada entrega</label>
                        <input class="form-control" type="date" v-model="fecha_estimada">
                    </div>
                    <div class="col-md-4">
                        <label class="form-label">Fecha entrega real</label>
                        <input class="form-control" type="date" v-model="fecha_entrega">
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
import { ref, computed, onMounted } from 'vue'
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

const id_cliente = ref('')
const id_vehiculo = ref('')
const descripcion = ref('')
const diagnostico = ref('')
const estado = ref('pendiente')
const fecha_ingreso = ref(new Date().toISOString().split('T')[0])
const fecha_estimada = ref('')
const fecha_entrega = ref('')
const cargando = ref(false)
const clientes = ref([])
const vehiculos = ref([])
const errors = ref({ id_cliente: '', id_vehiculo: '', descripcion: '', fecha_ingreso: '' })

const vehiculosFiltrados = computed(() => {
  if (!id_cliente.value) return vehiculos.value
  return vehiculos.value.filter(v => v.id_cliente === id_cliente.value)
})

const cargarVehiculos = () => { id_vehiculo.value = '' }

onMounted(async () => {
  try {
    const [rc, rv] = await Promise.all([api.get('/clientes'), api.get('/vehiculos')])
    clientes.value = rc.data.data || []
    vehiculos.value = rv.data.data || []
  } catch (e) { console.error(e) }

  if (route.params.id) {
    esEdicion.value = true
    idEdicion.value = route.params.id
    try {
      const r = await api.get('/reparaciones/' + route.params.id)
      const data = r.data.data
      id_cliente.value = data.id_cliente; id_vehiculo.value = data.id_vehiculo
      descripcion.value = data.descripcion; diagnostico.value = data.diagnostico || ''
      estado.value = data.estado; fecha_ingreso.value = data.fecha_ingreso
      fecha_estimada.value = data.fecha_estimada || ''; fecha_entrega.value = data.fecha_entrega || ''
    } catch (e) { console.error(e) }
  }
})

const cancelar = () => { router.back() }

const guardar = async () => {
  try {
    if (!validarCampos()) return
    const clienteSel = clientes.value.find(c => c.id === id_cliente.value)
    const vehiculoSel = vehiculos.value.find(v => v.id === id_vehiculo.value)
    const datos = {
      id_cliente: id_cliente.value,
      id_vehiculo: id_vehiculo.value,
      cliente_nombre: clienteSel ? `${clienteSel.nombre} ${clienteSel.apellido}` : '',
      vehiculo_info: vehiculoSel ? `${vehiculoSel.marca} ${vehiculoSel.modelo} ${vehiculoSel.anio} (${vehiculoSel.placa})` : '',
      descripcion: descripcion.value,
      diagnostico: diagnostico.value,
      estado: estado.value,
      fecha_ingreso: fecha_ingreso.value,
      fecha_estimada: fecha_estimada.value || null,
      fecha_entrega: fecha_entrega.value || null
    }
    cargando.value = true
    let r
    if (esEdicion.value) r = await api.put('/reparaciones/' + idEdicion.value, datos)
    else r = await api.post('/reparaciones', datos)
    toast.triggerToast({ message: r.data.mensaje, type: 'success' })
    router.push({ name: 'reparaciones_list' })
  } catch (error) {
    const t = error.response?.data?.titulo || '¡Lo sentimos!'
    const m = error.response?.data?.mensaje || error.message
    Swal.fire({ icon: 'error', title: t, text: m, confirmButtonText: 'Aceptar' })
  } finally { cargando.value = false }
}

const validarCampos = () => {
  errors.value = { id_cliente: '', id_vehiculo: '', descripcion: '', fecha_ingreso: '' }
  let v = true
  if (!id_cliente.value) { errors.value.id_cliente = 'Seleccione un cliente.'; v = false }
  if (!id_vehiculo.value) { errors.value.id_vehiculo = 'Seleccione un vehículo.'; v = false }
  if (!descripcion.value) { errors.value.descripcion = 'La descripción es obligatoria.'; v = false }
  if (!fecha_ingreso.value) { errors.value.fecha_ingreso = 'La fecha de ingreso es obligatoria.'; v = false }
  return v
}
</script>
