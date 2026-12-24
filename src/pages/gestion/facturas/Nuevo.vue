<template>
  <div>
    <PageHeader title="Facturas" subtitle="Gestiona las facturas del taller"/>
    <PageActions :titleText="esEdicion ? 'Edición de factura' : 'Nueva factura'" :showButton="false"/>

    <div class="row">
      <div class="col-12">
        <div class="card mb-4">

          <div class="row g-3">
            <div class="col-md-4">
              <label class="form-label">Cliente</label>
              <select class="form-select" v-model="id_cliente" @change="onClienteChange">
                <option disabled value="">Seleccione cliente</option>
                <option v-for="c in clientes" :key="c.id" :value="c.id">{{ c.nombre }} {{ c.apellido }}</option>
              </select>
              <div class="text-danger mb-3" v-if="errors.id_cliente">{{ errors.id_cliente }}</div>
            </div>
            <div class="col-md-4">
              <label class="form-label">Presupuesto asociado (opcional)</label>
              <select class="form-select" v-model="id_presupuesto" @change="onPresupuestoChange">
                <option value="">Sin presupuesto</option>
                <option v-for="p in presupuestosFiltrados" :key="p.id" :value="p.id">
                  {{ p.numero }} - ${{ p.total?.toFixed(2) }}
                </option>
              </select>
            </div>
            <div class="col-md-2">
              <label class="form-label">Fecha</label>
              <input class="form-control" type="date" v-model="fecha">
              <div class="text-danger mb-3" v-if="errors.fecha">{{ errors.fecha }}</div>
            </div>
            <div class="col-md-2">
              <label class="form-label">Estado</label>
              <select class="form-select" v-model="estado_pago">
                <option value="pendiente">Pendiente</option>
                <option value="pagada">Pagada</option>
              </select>
            </div>
          </div>

          <div class="row g-3 mt-2">
            <div class="col-md-4">
              <label class="form-label">Método de pago</label>
              <select class="form-select" v-model="metodo_pago">
                <option value="Efectivo">Efectivo</option>
                <option value="Tarjeta">Tarjeta</option>
                <option value="Transferencia">Transferencia</option>
                <option value="Cheque">Cheque</option>
              </select>
              <div class="text-danger mb-3" v-if="errors.metodo_pago">{{ errors.metodo_pago }}</div>
            </div>
            <div class="col-md-8">
              <label class="form-label">Observaciones</label>
              <input class="form-control" type="text" v-model="observaciones" placeholder="Observaciones">
            </div>
          </div>

          <!-- Totales -->
          <div class="row mt-4 justify-content-end">
            <div class="col-md-4">
              <table class="table table-sm">
                <tbody>
                  <tr><td>Subtotal:</td><td class="text-end"><strong>${{ subtotal.toFixed(2) }}</strong></td></tr>
                  <tr><td>IVA (16%):</td><td class="text-end"><strong>${{ iva.toFixed(2) }}</strong></td></tr>
                  <tr class="table-dark"><td><strong>TOTAL:</strong></td><td class="text-end"><strong>${{ total.toFixed(2) }}</strong></td></tr>
                </tbody>
              </table>
            </div>
          </div>

          <div v-if="!id_presupuesto" class="row g-3">
            <div class="col-md-4">
              <label class="form-label">Total manual ($)</label>
              <input class="form-control" type="number" step="0.01" v-model="totalManual" placeholder="0.00">
              <div class="text-danger mb-3" v-if="errors.total">{{ errors.total }}</div>
            </div>
          </div>

          <div class="row g-3 mt-4">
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
const id_presupuesto = ref('')
const fecha = ref(new Date().toISOString().split('T')[0])
const estado_pago = ref('pendiente')
const metodo_pago = ref('Efectivo')
const observaciones = ref('')
const totalManual = ref('')
const cargando = ref(false)
const clientes = ref([])
const presupuestos = ref([])
const presupuestoSeleccionado = ref(null)
const errors = ref({ id_cliente: '', fecha: '', metodo_pago: '', total: '' })

const presupuestosFiltrados = computed(() => {
  if (!id_cliente.value) return presupuestos.value
  return presupuestos.value.filter(p => p.id_cliente === id_cliente.value)
})

const subtotal = computed(() => presupuestoSeleccionado.value ? presupuestoSeleccionado.value.subtotal : (parseFloat(totalManual.value) / 1.16 || 0))
const iva = computed(() => presupuestoSeleccionado.value ? presupuestoSeleccionado.value.iva : (subtotal.value * 0.16))
const total = computed(() => presupuestoSeleccionado.value ? presupuestoSeleccionado.value.total : (parseFloat(totalManual.value) || 0))

const onClienteChange = () => { id_presupuesto.value = ''; presupuestoSeleccionado.value = null }

const onPresupuestoChange = () => {
  if (id_presupuesto.value) {
    presupuestoSeleccionado.value = presupuestos.value.find(p => p.id === id_presupuesto.value) || null
  } else {
    presupuestoSeleccionado.value = null
  }
}

onMounted(async () => {
  try {
    const [rc, rp] = await Promise.all([api.get('/clientes'), api.get('/presupuestos')])
    clientes.value = rc.data.data || []
    presupuestos.value = rp.data.data || []
  } catch (e) { console.error(e) }

  if (route.params.id) {
    esEdicion.value = true
    idEdicion.value = route.params.id
    try {
      const r = await api.get('/facturas/' + route.params.id)
      const data = r.data.data
      id_cliente.value = data.id_cliente
      id_presupuesto.value = data.id_presupuesto || ''
      fecha.value = data.fecha
      estado_pago.value = data.estado
      metodo_pago.value = data.metodo_pago
      observaciones.value = data.observaciones || ''
      totalManual.value = data.total
      if (data.id_presupuesto) {
        presupuestoSeleccionado.value = presupuestos.value.find(p => p.id === data.id_presupuesto) || null
      }
    } catch (e) { console.error(e) }
  }
})

const cancelar = () => { router.back() }

const guardar = async () => {
  try {
    if (!validarCampos()) return
    const clienteSel = clientes.value.find(c => c.id === id_cliente.value)
    const datos = {
      id_cliente: id_cliente.value,
      id_presupuesto: id_presupuesto.value || null,
      cliente_nombre: clienteSel ? `${clienteSel.nombre} ${clienteSel.apellido}` : '',
      fecha: fecha.value,
      subtotal: subtotal.value,
      iva: iva.value,
      total: total.value,
      metodo_pago: metodo_pago.value,
      estado: estado_pago.value,
      observaciones: observaciones.value
    }
    cargando.value = true
    let r
    if (esEdicion.value) r = await api.put('/facturas/' + idEdicion.value, datos)
    else r = await api.post('/facturas', datos)
    toast.triggerToast({ message: r.data.mensaje, type: 'success' })
    router.push({ name: 'facturas_list' })
  } catch (error) {
    const t = error.response?.data?.titulo || '¡Lo sentimos!'
    const m = error.response?.data?.mensaje || error.message
    Swal.fire({ icon: 'error', title: t, text: m, confirmButtonText: 'Aceptar' })
  } finally { cargando.value = false }
}

const validarCampos = () => {
  errors.value = { id_cliente: '', fecha: '', metodo_pago: '', total: '' }
  let v = true
  if (!id_cliente.value) { errors.value.id_cliente = 'Seleccione un cliente.'; v = false }
  if (!fecha.value) { errors.value.fecha = 'La fecha es obligatoria.'; v = false }
  if (!id_presupuesto.value && (!totalManual.value || parseFloat(totalManual.value) <= 0)) {
    errors.value.total = 'Ingrese el total o seleccione un presupuesto.'; v = false
  }
  return v
}
</script>
