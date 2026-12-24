<template>
  <div>
    <PageHeader
      title="Notificaciones Push" 
      subtitle="Envía mensajes a los clientes con las notificaciones push."
    />
    
    <PageActions
      titleText="Push"  
      :showButton="false"/>
    
    <div class="row">
      <div class="col-12">
        <div class="card mb-4">

          <div v-if="loading" class="text-center mt-4 text-muted">
            Cargando datos...
          </div>

          <div v-else>
            <div class="row g-3">
              <div class="col-md-3">
                <label class="form-label" for="segmento">Segmento</label>
                <select class="form-select" v-model="segmentoSeleccionado" @change="manejarSegmento">
                  <option selected disabled value="">Seleccione un segmento para envío</option>
                  <option value="por_usuario">Por usuario</option>
                  <!--<option value="todos">Todos</option>-->
                </select>
                <div class="text-danger mb-3" v-if="errors.segmento">{{ errors.segmento }}</div>
              </div>

              <div class="col-md-9">
                <div v-if="muestraUsuarios">
                  <label class="form-label" for="cliente">Cliente</label>
                  <select class="form-select" v-model="clienteSeleccionado">
                    <option selected disabled value="">Seleccione cliente...</option>
                    <option v-for="cliente in clientes" :key="cliente.id" :value="cliente.id">
                      {{ cliente.nombres_user }}
                    </option>
                  </select>
                  <div class="text-danger mb-3" v-if="errors.cliente">{{ errors.cliente }}</div>
                </div>
              </div>
            </div>

            <div class="row g-3 mt-2">
              <div class="col-md-4">
                <label class="form-label" for="titulo">Título</label>
                <input class="form-control" type="text" v-model="titulo">
                <div class="text-danger mb-3" v-if="errors.titulo">{{ errors.titulo }}</div>
              </div>

              <div class="col-md-8">
                <label class="form-label" for="mensaje">Mensaje</label>
                <input class="form-control" type="text" v-model="mensaje">
                <div class="text-danger mb-3" v-if="errors.mensaje">{{ errors.mensaje }}</div>
              </div>
            </div>

            <div class="row g-3 mt-5">
              <div class="col-12 d-flex justify-content-end">
                <BotonPrincipal texto="Enviar mensaje" @click="envioPush" :disabled="cargando"/>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  </div>


</template>

<script setup>

import { ref, onMounted } from 'vue'
import { useToastStore } from '@/stores/toast'
import api from '@/services/axios'
import Swal from 'sweetalert2'
import PageHeader from '@/components/PageHeader.vue'
import PageActions from '@/components/PageActions.vue'
import BotonPrincipal from '@/components/botones/BotonPrincipal.vue'

const toast = useToastStore()

const clienteSeleccionado = ref('')
const titulo = ref('')
const mensaje = ref('')
const segmentoSeleccionado = ref('')
const muestraUsuarios = ref(false)
const loading = ref(true)
const cargando = ref(false)
const clientes = ref([])

const errors = ref({
  segmento: '',
  cliente: '',
  titulo: '',
  mensaje: ''
})

onMounted(async () => {
  try {
    const response = await api.get('/auth/clientes')
    clientes.value = response.data.data || []
  } catch (error) {
    console.error('Error al cargar los datos:', error)
  } finally {
    loading.value = false
  }
})

function manejarSegmento() {
  if (segmentoSeleccionado.value === 'por_usuario') {
    console.log('Seleccionaste por usuario')
    muestraUsuarios.value = true
  } else if (segmentoSeleccionado.value === 'todos') {
    console.log('Seleccionaste todos')
    muestraUsuarios.value = false
  }
}

const envioPush = async () => {
  console.log("enviando push...")
  let tituloAlert = "¡Lo sentimos!"
  let mensajeAlert = "Hubo un error desconocido, intenta nuevamente."
  
  try {
    let esValido = validarCampos()

    if (esValido) {
      cargando.value = true
    
      const datos = {
        "id_usuario": clienteSeleccionado.value,
        "titulo": titulo.value,
        "mensaje": mensaje.value,
      }
      const response = await api.post('/notificacion-push/envio-por-usuario', datos)
      
      toast.triggerToast({
        message: response.data.mensaje,
        type: 'success'
      })
      
      titulo.value = ""
      mensaje.value = ""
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
    segmento: '',
    cliente: '',
    titulo: '',
    mensaje: ''
  }
  
  let valido = true

  if (! segmentoSeleccionado.value) {
    errors.value.segmento = 'Debe seleccionar un segmento.'
    valido = false
  }

   if (! clienteSeleccionado.value) {
    errors.value.cliente = 'Debe seleccionar un cliente.'
    valido = false
  }

  if (! titulo.value) {
    errors.value.titulo = 'El campo título es obligatorio.'
    valido = false
  }

  if (! mensaje.value) {
    errors.value.mensaje = 'El campo mensaje es obligatorio.'
    valido = false
  }

  return valido
}
</script>