<template>
  <div>
    <PageHeader 
      title="Clientes"
      subtitle="Gestiona los clientes del taller"
    />
    
    <PageActions
      :titleText="esEdicion ? 'Edición de cliente' : 'Creación de cliente'"
      :showButton="false"/>

    <div class="row">
        <div class="col-12">
            <div class="card mb-4">

                <div class="row g-3">
                    <div class="col-md-4">
                        <label class="form-label">Nombre</label>
                        <input class="form-control" type="text" v-model="nombre" placeholder="Escribe el nombre">
                        <div class="text-danger mb-3" v-if="errors.nombre">{{ errors.nombre }}</div>
                    </div>

                    <div class="col-md-4">
                        <label class="form-label">Apellido</label>
                        <input class="form-control" type="text" v-model="apellido" placeholder="Escribe el apellido">
                        <div class="text-danger mb-3" v-if="errors.apellido">{{ errors.apellido }}</div>
                    </div>

                    <div class="col-md-4">
                        <label class="form-label">Cédula</label>
                        <input class="form-control" type="text" v-model="cedula" placeholder="Escribe la cédula">
                        <div class="text-danger mb-3" v-if="errors.cedula">{{ errors.cedula }}</div>
                    </div>
                </div>

                <div class="row g-3 mt-2">
                    <div class="col-md-4">
                        <label class="form-label">Teléfono</label>
                        <input class="form-control" type="text" v-model="telefono" placeholder="Escribe el teléfono">
                        <div class="text-danger mb-3" v-if="errors.telefono">{{ errors.telefono }}</div>
                    </div>

                    <div class="col-md-4">
                        <label class="form-label">Email</label>
                        <input class="form-control" type="text" v-model="email" placeholder="Escribe el email">
                        <div class="text-danger mb-3" v-if="errors.email">{{ errors.email }}</div>
                    </div>

                    <div class="col-md-4">
                        <label class="form-label">Dirección</label>
                        <input class="form-control" type="text" v-model="direccion" placeholder="Escribe la dirección">
                        <div class="text-danger mb-3" v-if="errors.direccion">{{ errors.direccion }}</div>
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
const apellido = ref('')
const cedula = ref('')
const telefono = ref('')
const email = ref('')
const direccion = ref('')
const cargando = ref(false)

const errors = ref({
  nombre: '', apellido: '', cedula: '', telefono: '', email: '', direccion: ''
})

const regexNombre = /^[A-Za-zÁÉÍÓÚáéíóúÑñ ]+$/
const regexCedula = /^[0-9]{10}$/
const regexTelefono = /^[0-9+]+$/
const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

onMounted(async () => {
  if (route.params.id) {
    esEdicion.value = true
    idEdicion.value = route.params.id
    try {
      const response = await api.get('/clientes/' + route.params.id)
      const data = response.data.data
      nombre.value = data.nombre
      apellido.value = data.apellido
      cedula.value = data.cedula
      telefono.value = data.telefono
      email.value = data.email
      direccion.value = data.direccion || ''
    } catch (error) {
      console.error('Error al cargar cliente:', error)
    }
  }
})

const cancelar = () => {
  router.back()
}

const guardar = async () => {
  let tituloAlert = "¡Lo sentimos!"
  let mensajeAlert = "Hubo un error desconocido, intenta nuevamente."

  try {
    let esValido = validarCampos()

    if (esValido) {
      const datos = {
        nombre: nombre.value,
        apellido: apellido.value,
        cedula: cedula.value,
        telefono: telefono.value,
        email: email.value,
        direccion: direccion.value,
      }

      cargando.value = true

      let response
      if (esEdicion.value) {
        response = await api.put('/clientes/' + idEdicion.value, datos)
      } else {
        response = await api.post('/clientes', datos)
      }
      
      toast.triggerToast({
        message: response.data.mensaje,
        type: 'success'
      })
      
      router.push({ name: 'clientes_list' })
    }
  } catch (error) {
    console.error('Error al guardar:', error)
    if (error.response) {
      tituloAlert = error.response.data.titulo
      mensajeAlert = error.response.data.mensaje
    } else {
      mensajeAlert = error.message
    }
    Swal.fire({ icon: 'error', title: tituloAlert, text: mensajeAlert, confirmButtonText: 'Aceptar' })
  } finally {
    cargando.value = false
  }
}

const validarCampos = () => {
  errors.value = { nombre: '', apellido: '', cedula: '', telefono: '', email: '', direccion: '' }
  let valido = true

  if (!nombre.value) { errors.value.nombre = 'El nombre es obligatorio.'; valido = false }
  else if (!regexNombre.test(nombre.value)) { errors.value.nombre = 'El nombre solo debe contener letras.'; valido = false }

  if (!apellido.value) { errors.value.apellido = 'El apellido es obligatorio.'; valido = false }
  else if (!regexNombre.test(apellido.value)) { errors.value.apellido = 'El apellido solo debe contener letras.'; valido = false }

  if (!cedula.value) { errors.value.cedula = 'La cédula es obligatoria.'; valido = false }
  else if (!regexCedula.test(cedula.value)) { errors.value.cedula = 'La cédula debe tener 10 dígitos numéricos.'; valido = false }

  if (telefono.value && !regexTelefono.test(telefono.value)) { errors.value.telefono = 'El teléfono tiene caracteres no válidos.'; valido = false }

  if (email.value && !regexEmail.test(email.value)) { errors.value.email = 'El email no es válido.'; valido = false }

  return valido
}
</script>
