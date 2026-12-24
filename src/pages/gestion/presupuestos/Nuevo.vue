<template>
  <div>
    <PageHeader title="Presupuestos" subtitle="Gestiona los presupuestos del taller"/>
    <PageActions :titleText="esEdicion ? 'Edición de presupuesto' : 'Nuevo presupuesto'" :showButton="false"/>

    <div class="row">
      <div class="col-12">
        <div class="card mb-4">

          <!-- Cliente y Vehículo -->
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
              <label class="form-label">Vehículo</label>
              <select class="form-select" v-model="id_vehiculo">
                <option disabled value="">Seleccione vehículo</option>
                <option v-for="v in vehiculosFiltrados" :key="v.id" :value="v.id">{{ v.placa }} - {{ v.marca }} {{ v.modelo }}</option>
              </select>
              <div class="text-danger mb-3" v-if="errors.id_vehiculo">{{ errors.id_vehiculo }}</div>
            </div>
            <div class="col-md-2">
              <label class="form-label">Estado</label>
              <select class="form-select" v-model="estado">
                <option value="pendiente">Pendiente</option>
                <option value="aprobado">Aprobado</option>
                <option value="rechazado">Rechazado</option>
              </select>
            </div>
            <div class="col-md-2">
              <label class="form-label">Fecha</label>
              <input class="form-control" type="date" v-model="fecha">
            </div>
          </div>

          <!-- Items -->
          <div class="mt-4">
            <h6 class="fw-bold">Items del presupuesto</h6>
            <div class="row g-2 mb-2">
              <div class="col-md-3">
                <select class="form-select form-select-sm" v-model="itemTipo">
                  <option value="servicio">Servicio</option>
                  <option value="repuesto">Repuesto</option>
                </select>
              </div>
              <div class="col-md-5">
                <select class="form-select form-select-sm" v-model="itemSeleccionado">
                  <option disabled value="">Seleccione item...</option>
                  <option v-for="s in itemTipo === 'servicio' ? servicios : repuestos" :key="s.id" :value="s">
                    {{ s.nombre }} - ${{ s.precio?.toFixed(2) }}
                  </option>
                </select>
              </div>
              <div class="col-md-2">
                <input class="form-control form-control-sm" type="number" v-model="itemCantidad" min="1" placeholder="Cant.">
              </div>
              <div class="col-md-2">
                <button class="btn btn-sm btn-success w-100" @click="agregarItem" type="button">
                  <i class="bi bi-plus-circle me-1"></i> Agregar
                </button>
              </div>
            </div>
            <div class="text-danger mb-2" v-if="errors.items">{{ errors.items }}</div>

            <table v-if="items.length" class="table table-sm table-bordered">
              <thead class="table-light">
                <tr>
                  <th>Tipo</th>
                  <th>Nombre</th>
                  <th>Cantidad</th>
                  <th>Precio U.</th>
                  <th>Subtotal</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, i) in items" :key="i">
                  <td><span class="badge bg-secondary">{{ item.tipo }}</span></td>
                  <td>{{ item.nombre }}</td>
                  <td>{{ item.cantidad }}</td>
                  <td>${{ item.precio_unitario?.toFixed(2) }}</td>
                  <td>${{ item.subtotal?.toFixed(2) }}</td>
                  <td>
                    <button class="btn btn-sm btn-danger" @click="quitarItem(i)" type="button"><i class="bi bi-x"></i></button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Totales -->
          <div class="row mt-3 justify-content-end">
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

          <!-- Observaciones -->
          <div class="row g-3 mt-2">
            <div class="col-md-12">
              <label class="form-label">Observaciones</label>
              <textarea class="form-control" rows="2" v-model="observaciones" placeholder="Observaciones adicionales..."></textarea>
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
const id_vehiculo = ref('')
const estado = ref('pendiente')
const fecha = ref(new Date().toISOString().split('T')[0])
const observaciones = ref('')
const cargando = ref(false)

const clientes = ref([])
const vehiculos = ref([])
const servicios = ref([])
const repuestos = ref([])
const items = ref([])
const itemTipo = ref('servicio')
const itemSeleccionado = ref('')
const itemCantidad = ref(1)

const errors = ref({ id_cliente: '', id_vehiculo: '', items: '' })

const vehiculosFiltrados = computed(() => {
  if (!id_cliente.value) return vehiculos.value
  return vehiculos.value.filter(v => v.id_cliente === id_cliente.value)
})

const subtotal = computed(() => items.value.reduce((s, i) => s + i.subtotal, 0))
const iva = computed(() => subtotal.value * 0.16)
const total = computed(() => subtotal.value + iva.value)

const onClienteChange = () => { id_vehiculo.value = '' }

const agregarItem = () => {
  if (!itemSeleccionado.value || !itemCantidad.value || itemCantidad.value < 1) return
  const precio = itemSeleccionado.value.precio
  items.value.push({
    tipo: itemTipo.value,
    nombre: itemSeleccionado.value.nombre,
    cantidad: parseInt(itemCantidad.value),
    precio_unitario: precio,
    subtotal: precio * parseInt(itemCantidad.value)
  })
  itemSeleccionado.value = ''
  itemCantidad.value = 1
}

const quitarItem = (index) => { items.value.splice(index, 1) }

onMounted(async () => {
  try {
    const [rc, rv, rs, rr] = await Promise.all([
      api.get('/clientes'), api.get('/vehiculos'), api.get('/servicios'), api.get('/repuestos')
    ])
    clientes.value = rc.data.data || []
    vehiculos.value = rv.data.data || []
    servicios.value = rs.data.data || []
    repuestos.value = rr.data.data || []
  } catch (e) { console.error(e) }

  if (route.params.id) {
    esEdicion.value = true
    idEdicion.value = route.params.id
    try {
      const r = await api.get('/presupuestos/' + route.params.id)
      const data = r.data.data
      id_cliente.value = data.id_cliente
      id_vehiculo.value = data.id_vehiculo
      estado.value = data.estado
      fecha.value = data.fecha
      observaciones.value = data.observaciones || ''
      items.value = data.items || []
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
      vehiculo_info: vehiculoSel ? `${vehiculoSel.marca} ${vehiculoSel.modelo} (${vehiculoSel.placa})` : '',
      items: items.value,
      subtotal: subtotal.value,
      iva: iva.value,
      total: total.value,
      estado: estado.value,
      fecha: fecha.value,
      observaciones: observaciones.value
    }
    cargando.value = true
    let r
    if (esEdicion.value) r = await api.put('/presupuestos/' + idEdicion.value, datos)
    else r = await api.post('/presupuestos', datos)
    toast.triggerToast({ message: r.data.mensaje, type: 'success' })
    router.push({ name: 'presupuestos_list' })
  } catch (error) {
    const t = error.response?.data?.titulo || '¡Lo sentimos!'
    const m = error.response?.data?.mensaje || error.message
    Swal.fire({ icon: 'error', title: t, text: m, confirmButtonText: 'Aceptar' })
  } finally { cargando.value = false }
}

const validarCampos = () => {
  errors.value = { id_cliente: '', id_vehiculo: '', items: '' }
  let v = true
  if (!id_cliente.value) { errors.value.id_cliente = 'Seleccione un cliente.'; v = false }
  if (!id_vehiculo.value) { errors.value.id_vehiculo = 'Seleccione un vehículo.'; v = false }
  if (!items.value.length) { errors.value.items = 'Debe agregar al menos un item.'; v = false }
  return v
}
</script>
