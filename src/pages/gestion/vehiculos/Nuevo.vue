<template>
  <div>
    <PageHeader 
      title="Vehículos"
      subtitle="Gestiona los vehículos registrados"
    />
    
    <PageActions
      :titleText="esEdicion ? 'Edición de vehículo' : 'Creación de vehículo'"
      :showButton="false"/>

    <div class="row">
        <div class="col-12">
            <div class="card mb-4">

                <div class="row g-3">
                    <div class="col-md-3">
                        <label class="form-label">Placa</label>
                        <input class="form-control" type="text" v-model="placa" placeholder="Ej: PBA-1234">
                        <div class="text-danger mb-3" v-if="errors.placa">{{ errors.placa }}</div>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">Marca</label>
                        <input class="form-control" type="text" v-model="marca" placeholder="Ej: Toyota">
                        <div class="text-danger mb-3" v-if="errors.marca">{{ errors.marca }}</div>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">Modelo</label>
                        <input class="form-control" type="text" v-model="modelo" placeholder="Ej: Corolla">
                        <div class="text-danger mb-3" v-if="errors.modelo">{{ errors.modelo }}</div>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">Año</label>
                        <input class="form-control" type="number" v-model="anio" placeholder="Ej: 2022">
                        <div class="text-danger mb-3" v-if="errors.anio">{{ errors.anio }}</div>
                    </div>
                </div>

                <div class="row g-3 mt-2">
                    <div class="col-md-3">
                        <label class="form-label">Color</label>
                        <input class="form-control" type="text" v-model="color" placeholder="Ej: Blanco">
                        <div class="text-danger mb-3" v-if="errors.color">{{ errors.color }}</div>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">Tipo</label>
                        <select class="form-select" v-model="tipo">
                          <option disabled value="">Seleccione tipo</option>
                          <option value="Sedán">Sedán</option>
                          <option value="SUV">SUV</option>
                          <option value="Camioneta">Camioneta</option>
                          <option value="Hatchback">Hatchback</option>
                          <option value="Moto">Moto</option>
                          <option value="Otro">Otro</option>
                        </select>
                        <div class="text-danger mb-3" v-if="errors.tipo">{{ errors.tipo }}</div>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">Kilometraje</label>
                        <input class="form-control" type="number" v-model="kilometraje" placeholder="Ej: 35000">
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">Cliente</label>
                        <select class="form-select" v-model="id_cliente">
                          <option disabled value="">Seleccione cliente</option>
                          <option v-for="c in clientes" :key="c.id" :value="c.id">
                            {{ c.nombre }} {{ c.apellido }}
                          </option>
                        </select>
                        <div class="text-danger mb-3" v-if="errors.id_cliente">{{ errors.id_cliente }}</div>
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

const placa = ref('')
const marca = ref('')
const modelo = ref('')
const anio = ref('')
const color = ref('')
const tipo = ref('')
const kilometraje = ref('')
const id_cliente = ref('')
const clientes = ref([])
const cargando = ref(false)

const errors = ref({
  placa: '', marca: '', modelo: '', anio: '', color: '', tipo: '', id_cliente: ''
})

onMounted(async () => {
  try {
    const response = await api.get('/clientes')
    clientes.value = response.data.data || []
  } catch (e) { console.error(e) }

  if (route.params.id) {
    esEdicion.value = true
    idEdicion.value = route.params.id
    try {
      const response = await api.get('/vehiculos/' + route.params.id)
      const data = response.data.data
      placa.value = data.placa
      marca.value = data.marca
      modelo.value = data.modelo
      anio.value = data.anio
      color.value = data.color
      tipo.value = data.tipo
      kilometraje.value = data.kilometraje
      id_cliente.value = data.id_cliente
    } catch (error) {
      console.error('Error al cargar vehículo:', error)
    }
  }
})

const cancelar = () => { router.back() }

const guardar = async () => {
  let tituloAlert = "¡Lo sentimos!"
  let mensajeAlert = "Hubo un error desconocido."

  try {
    if (!validarCampos()) return

    const clienteSeleccionado = clientes.value.find(c => c.id === id_cliente.value)
    const datos = {
      placa: placa.value,
      marca: marca.value,
      modelo: modelo.value,
      anio: parseInt(anio.value),
      color: color.value,
      tipo: tipo.value,
      kilometraje: parseInt(kilometraje.value) || 0,
      id_cliente: id_cliente.value,
      cliente_nombre: clienteSeleccionado ? `${clienteSeleccionado.nombre} ${clienteSeleccionado.apellido}` : ''
    }

    cargando.value = true

    let response
    if (esEdicion.value) {
      response = await api.put('/vehiculos/' + idEdicion.value, datos)
    } else {
      response = await api.post('/vehiculos', datos)
    }
    
    toast.triggerToast({ message: response.data.mensaje, type: 'success' })
    router.push({ name: 'vehiculos_list' })
  } catch (error) {
    if (error.response) { tituloAlert = error.response.data.titulo; mensajeAlert = error.response.data.mensaje }
    else { mensajeAlert = error.message }
    Swal.fire({ icon: 'error', title: tituloAlert, text: mensajeAlert, confirmButtonText: 'Aceptar' })
  } finally {
    cargando.value = false
  }
}

const validarCampos = () => {
  errors.value = { placa: '', marca: '', modelo: '', anio: '', color: '', tipo: '', id_cliente: '' }
  let valido = true

  if (!placa.value) { errors.value.placa = 'La placa es obligatoria.'; valido = false }
  if (!marca.value) { errors.value.marca = 'La marca es obligatoria.'; valido = false }
  if (!modelo.value) { errors.value.modelo = 'El modelo es obligatorio.'; valido = false }
  if (!anio.value) { errors.value.anio = 'El año es obligatorio.'; valido = false }
  if (!tipo.value) { errors.value.tipo = 'Seleccione un tipo.'; valido = false }
  if (!id_cliente.value) { errors.value.id_cliente = 'Seleccione un cliente.'; valido = false }

  return valido
}
</script>
