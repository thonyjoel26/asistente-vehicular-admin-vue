<template>
  <div>
    <PageHeader 
      title="Sucursales por taller" 
      subtitle="Las sucursales del taller"
    />
    
    <PageActions
      titleText="Creación de sucursales"  
      :showButton="false"/>

    <div class="row">
        <div class="col-12">
            <div class="card mb-4">

                <div class="row g-3">
                    <div class="col-md-5">
                        <label class="form-label" for="nombre">Nombre</label>
                        <input class="form-control" type="text" v-model="nombre" placeholder="Escribe el nombre">
                        <div class="text-danger mb-3" v-if="errors.nombre">{{ errors.nombre }}</div>
                    </div>

                    <div class="col-md-7">
                        <label class="form-label" for="descripcion">Descripción</label>
                        <input class="form-control" type="text" v-model="descripcion" placeholder="Escribe una descripción del taller">
                        <div class="text-danger mb-3" v-if="errors.descripcion">{{ errors.descripcion }}</div>
                    </div>
                </div>

                <div class="row g-3 mt-2">
                    <div class="col-md-12">
                        <label class="form-label" for="direccion">Dirección</label>
                        <input class="form-control" type="text" v-model="direccion" placeholder="Escribe la direccion">
                        <div class="text-danger mb-3" v-if="errors.direccion">{{ errors.direccion }}</div>
                    </div>
                </div>

                <div class="row g-3 mt-2">
                    <div class="col-md-4">
                        <label class="form-label" for="email">Email</label>
                        <input class="form-control" type="text" v-model="email" placeholder="Escribe un correo electrónico">
                        <div class="text-danger mb-3" v-if="errors.email">{{ errors.email }}</div>
                    </div>

                    <div class="col-md-4">
                        <label class="form-label" for="telefono">Teléfono</label>
                        <input class="form-control" type="text" v-model="telefono" placeholder="Escribe un número de teléfono">
                        <div class="text-danger mb-3" v-if="errors.telefono">{{ errors.telefono }}</div>
                    </div>

                    <div class="col-md-4">
                        <label class="form-label" for="whatsapp">Whatsapp</label>
                        <input class="form-control" type="text" v-model="whatsapp" placeholder="Escribe un número de whatsapp">
                        <div class="text-danger mb-3" v-if="errors.whatsapp">{{ errors.whatsapp }}</div>
                    </div>
                </div>

                <div class="row g-3 mt-2">
                    <div class="col-md-2">
                        <label class="form-label" for="latitud">Latitud</label>
                        <input class="form-control" type="text" v-model="latitud" placeholder="Escribe la latitud de la ubicación">
                        <div class="text-danger mb-3" v-if="errors.latitud">{{ errors.latitud }}</div>
                    </div>

                    <div class="col-md-2">
                        <label class="form-label" for="longitud">Longitud</label>
                        <input class="form-control" type="text" v-model="longitud" placeholder="Escribe la longitud de la ubicación">
                        <div class="text-danger mb-3" v-if="errors.longitud">{{ errors.longitud }}</div>
                    </div>

                    <div class="col-md-1 ms-3 d-flex flex-column">
                        <label class="form-label" for="matriz">¿Es matriz?</label>
                        <input class="form-check-input checkbox-grande mt-2" type="checkbox" v-model="esMatriz">
                        <div class="text-danger mb-3" v-if="errors.esMatriz">{{ errors.esMatriz }}</div>
                    </div>

                    <div class="col-md-1 d-flex flex-column">
                        <label class="form-label" for="24_horas">¿24 horas?</label>
                        <input class="form-check-input checkbox-grande mt-2" type="checkbox" v-model="es24horas">
                        <div class="text-danger mb-3" v-if="errors.es24horas">{{ errors.es24horas }}</div>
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

import { ref } from 'vue'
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

const nombre = ref('')
const descripcion = ref('')
const direccion = ref('')
const email = ref('')
const telefono = ref('')
const whatsapp = ref('')
const latitud = ref('')
const longitud = ref('')
const esMatriz = ref(false)
const es24horas = ref(false)

const cargando = ref(false)

const errors = ref({
  nombre: '',
  descripcion: '',
  direccion: '',
  email: '',
  telefono: '',
  whatsapp: '',
  latitud: '',
  longitud: '',
})

const tallerId = route.params.id

// Expresiones regulares
const regexNombre = /^[0-9A-Za-zÁÉÍÓÚáéíóúÑñ()_\-,.;: ]+$/
const regexDireccion = /^[0-9A-Za-zÁÉÍÓÚáéíóúÑñ()_\-,.;:º+& ]+$/
const regexDescripcion = /^[0-9A-Za-zÁÉÍÓÚáéíóúÑñ?¿!¡%$()*_\-"',.;:& \n]+$/
const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const regexTelefono = /^[0-9+]+$/
const regexCoordenadas = /^-?\d+(\.\d+)?$/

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
        "nombre": nombre.value,
        "id_taller": tallerId,
        "descripcion": descripcion.value,
        "direccion": direccion.value,
        "email": email.value,
        "telefono": telefono.value,
        "whatsapp": whatsapp.value,
        "latitud": latitud.value,
        "longitud": longitud.value,
        "abierto_24_horas": es24horas.value ? 1 : 0,
        "es_matriz": esMatriz.value ? 1 : 0,
      }

      cargando.value = true
      
      let response = await api.post('/taller/sucursal', datos)
      
      toast.triggerToast({
        message: response.data.mensaje,
        type: 'success'
      })
      
      router.push({ name: 'taller_sucursales_list', params: { tallerId } })

    }
  } catch (error) {
    console.error('Error al cargar los datos:', error)

    if (error.response) {
      console.error('Error del servidor:', error.response.data)
      tituloAlert = error.response.data.titulo
      mensajeAlert = error.response.data.mensaje
    } else {
      console.error('Error de red o conexión:', error.message)
      mensajeAlert = error.message
    }

    Swal.fire({
      icon: 'error',
      title: tituloAlert,
      text: mensajeAlert,
      confirmButtonText: 'Aceptar',
    })
  } finally {
    cargando.value = false
  }
}

const validarCampos = () => {
  errors.value = {
    nombre: '',
    descripcion: '',
    direccion: '',
    email: '',
    telefono: '',
    whatsapp: '',
  }
  
  let valido = true

  if (! nombre.value) {
    errors.value.nombre = 'El campo nombre es obligatorio.'
    valido = false
  } else if (! regexNombre.test(nombre.value)) {
    errors.value.nombre = 'El campo nombre tiene caracteres no válidos.'
    valido = false
  }

  if (descripcion.value && ! regexDescripcion.test(descripcion.value)) {
    errors.value.descripcion = 'El campo descripcion tiene caracteres no válidos.'
    valido = false
  }

  if (! direccion.value) {
    errors.value.direccion = 'El campo direccion es obligatorio.'
    valido = false
  } else if (! regexDireccion.test(direccion.value)) {
    errors.value.direccion = 'El campo direccion tiene caracteres no válidos.'
    valido = false
  }

  if (! email.value) {
    errors.value.email = 'El campo email es obligatorio.'
    valido = false
  } else if (! regexEmail.test(email.value)) {
    errors.value.email = 'El campo email tiene caracteres no válidos.'
    valido = false
  }

  if (! telefono.value) {
    errors.value.telefono = 'El campo telefono es obligatorio.'
    valido = false
  } else if (! regexTelefono.test(telefono.value)) {
    errors.value.telefono = 'El campo telefono tiene caracteres no válidos.'
    valido = false
  }

  if (whatsapp.value && ! regexTelefono.test(whatsapp.value)) {
    errors.value.whatsapp = 'El campo whatsapp tiene caracteres no válidos.'
    valido = false
  }

  if (latitud.value && ! regexCoordenadas.test(latitud.value)) {
    errors.value.latitud = 'El campo latitud tiene caracteres no válidos.'
    valido = false
  }

  if (longitud.value && ! regexCoordenadas.test(longitud.value)) {
    errors.value.longitud = 'El campo longitud tiene caracteres no válidos.'
    valido = false
  }

  return valido
}

</script>


<style scoped>
.checkbox-grande {
  transform: scale(1.8);
  cursor: pointer;
}
</style>