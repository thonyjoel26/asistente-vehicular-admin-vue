<template>
  <div>
    <PageHeader 
      title="Preguntas frecuentes" 
      subtitle="Gestiona las preguntas frecuentes que se mostrará en la aplicación"
    />
    
    <PageActions
      titleText="Creación de preguntas frecuentes"  
      :showButton="false"/>

    <div class="row">
        <div class="col-12">
            <div class="card mb-4">

                <div class="row g-3">
                    <div class="col-md-4">
                        <label class="form-label" for="pregunta">Pregunta</label>
                        <input class="form-control" type="text" v-model="pregunta" placeholder="Escribe una pregunta">
                        <div class="text-danger mb-3" v-if="errors.pregunta">{{ errors.pregunta }}</div>
                    </div>

                    <div class="col-md-8">
                        <label class="form-label" for="respuesta">Respuesta</label>
                        <textarea class="form-control" rows="10" v-model="respuesta" placeholder="Escribe la respuesta de la pregunta"></textarea>
                        <div class="text-danger mb-3" v-if="errors.respuesta">{{ errors.respuesta }}</div>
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
import { useRouter } from 'vue-router'
import { useToastStore } from '@/stores/toast'
import api from '@/services/axios'
import PageHeader from '@/components/PageHeader.vue'
import PageActions from '@/components/PageActions.vue'
import BotonPrincipal from '@/components/botones/BotonPrincipal.vue'
import BotonCancelar from '@/components/botones/BotonCancelar.vue'

const router = useRouter()
const toast = useToastStore()

const pregunta = ref('')
const respuesta = ref('')
const cargando = ref(false)

const errors = ref({
  pregunta: '',
  respuesta: '',
})

// Expresiones regulares
const regexPregunta = /^[0-9A-Za-zÁÉÍÓÚáéíóúÑñ?¿!¡%$()*_\-"',.;: \n]+$/

const cancelar = () => {
  router.back()
}

const guardar = async () => {
  let tituloAlert = "¡Lo sentimos!"

  try {
    
    let esValido = validarCampos()

    if (esValido) {
      const datos = {
        "pregunta": pregunta.value,
        "respuesta": respuesta.value,
        "es_previa": false,
      }

      cargando.value = true
      
      try {
        let response = await api.post('/general/pregunta-frecuente', datos)

        toast.triggerToast({
            message: response.data.mensaje,
            type: 'success'
        })
        
        router.push({ name: 'faq_list' })
      } catch(error) {
        if (error.response) {
          console.error('Error del servidor:', error.response.data)
          tituloAlert = error.response.data.titulo
          throw new Error(error.response.data.mensaje)
        } else {
          console.error('Error de red o conexión:', error.message)
          throw new Error(error.message)
        }
      }
    }
  } catch (err) {
    console.error('Error al registrar', err)

    Swal.fire({
      icon: 'error',
      title: tituloAlert,
      text: err.message,
      confirmButtonText: 'Aceptar',
    })
  } finally {
    cargando.value = false
  }
}

const validarCampos = () => {
  errors.value = {
    pregunta: '',
    respuesta: '',
  }
  
  let valido = true

  if (! pregunta.value) {
    errors.value.pregunta = 'El campo pregunta es obligatorio.'
    valido = false
  } else if (! regexPregunta.test(pregunta.value)) {
    errors.value.pregunta = 'El campo pregunta tiene caracteres no válidos.'
    valido = false
  }

  if (! respuesta.value) {
    errors.value.respuesta = 'El campo respuesta es obligatorio.'
    valido = false
  } else if (! regexPregunta.test(respuesta.value)) {
    errors.value.respuesta = 'El campo respuesta tiene caracteres no válidos.'
    valido = false
  }

  return valido
}

</script>