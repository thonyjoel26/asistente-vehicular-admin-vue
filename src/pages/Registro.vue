<template>
  <div>
    <div class="min-vh-100 d-flex flex-row align-items-center">
      <div class="container">
        <div class="row justify-content-center">
          <div class="col-md-6">
            <div class="card mb-4 mx-4">
              <div class="card-body p-4">
                <h1>Registro</h1>
                <p class="text-body-secondary">Crea tu cuenta en segundos completando este formulario.</p>
                
                <div
                  class="input-group mt-4" 
                  :class="{ 'mb-0': errors.nombre, 'mb-3': !errors.nombre }"
                >
                  <span class="input-group-text">
                    <i class="bi bi-person-fill"></i>
                  </span>

                  <input class="form-control" type="text" v-model="nombre" placeholder="Nombres">
                </div>
                <div class="text-danger mb-3" v-if="errors.nombre">{{ errors.nombre }}</div>

                <div
                  class="input-group"
                  :class="{ 'mb-0': errors.apellido, 'mb-3': !errors.apellido }"
                >
                  <span class="input-group-text">
                    <i class="bi bi-person-fill"></i>
                  </span>

                  <input class="form-control" type="text" v-model="apellido" placeholder="Apellidos">
                </div>
                <div class="text-danger mb-3" v-if="errors.apellido">{{ errors.apellido }}</div>

                <div
                  class="input-group"
                  :class="{ 'mb-0': errors.email, 'mb-3': !errors.email }"
                >
                  <span class="input-group-text">
                    <i class="bi bi-envelope-fill"></i>
                  </span>
                  
                  <input class="form-control" type="text" v-model="email" placeholder="Email">
                </div>
                <div class="text-danger mb-3" v-if="errors.email">{{ errors.email }}</div>
                
                <div
                  class="input-group"
                  :class="{ 'mb-0': errors.password, 'mb-3': !errors.password }"
                >
                  <span class="input-group-text">
                    <i class="bi bi-lock-fill"></i>
                  </span>
                  
                  <input class="form-control" :type="mostrarPassword ? 'text' : 'password'" v-model="password" placeholder="Contraseña">
                  
                  <button
                    class="btn btn-outline-secondary"
                    type="button"
                    @click="mostrarPassword = !mostrarPassword"
                  >
                    <i :class="mostrarPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                  </button>
                </div>
                <div class="text-danger mb-3" v-if="errors.password">{{ errors.password }}</div>
                
                <button class="btn btn-success w-100 mt-3" type="button" @click="registrar" :disabled="cargando">
                  <span v-if="cargando">
                    <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Registrando...
                  </span>
                  <span v-else>
                    Crear cuenta
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Swal from 'sweetalert2'
import { useRouter } from 'vue-router'
import api from '@/services/axios'

const router = useRouter()

const nombre = ref('')
const apellido = ref('')
const email = ref('')
const password = ref('')
const mostrarPassword = ref(false)
const cargando = ref(false)

const errors = ref({
  nombre: '',
  apellido: '',
  email: '',
  password: ''
})

// Expresiones regulares
const regexNombre = /^[A-Za-zÁÉÍÓÚáéíóúÑñ ]+$/
const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const regexPassword = /^[A-Za-z0-9]{6,14}$/

const registrar = async () => {
  let tituloAlert = "¡Lo sentimos!"

  try {
    
    let esValido = validarCampos()

    if (esValido) {
      console.log('Formulario válido, enviar datos...')
      
      const datos = {
        "nombres": nombre.value,
        "apellidos": apellido.value,
        "email": email.value,
        "password": password.value,
        "rol": "ADMIN"
      }

      cargando.value = true

      try {
        const response = await api.post('/auth/register', datos)
        let dataResponse = response.data

        Swal.fire({
          icon: 'success',
          title: dataResponse.titulo,
          text: dataResponse.mensaje,
          confirmButtonText: 'Aceptar',
          allowOutsideClick: false, // ❌ no permite clic fuera
          allowEscapeKey: false,    // ❌ no permite tecla ESC
          allowEnterKey: false      // ❌ no cierra con Enter
        }).then((result) => {
          if (result.isConfirmed) {
            router.push('/login')
          }
        })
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
    nombre: '',
    apellido: '',
    email: '',
    password: ''
  }
  
  let valido = true

  if (! nombre.value) {
    errors.value.nombre = 'El nombre es obligatorio.'
    valido = false
  } else if (! regexNombre.test(nombre.value)) {
    errors.value.nombre = 'El nombre solo debe contener letras.'
    valido = false
  }

  if (! apellido.value) {
    errors.value.apellido = 'El apellido es obligatorio.'
    valido = false
  } else if (! regexNombre.test(apellido.value)) {
    errors.value.apellido = 'El apellido solo debe contener letras.'
    valido = false
  }

  if (! email.value) {
    errors.value.email = 'El correo es obligatorio.'
    valido = false
  } else if (! regexEmail.test(email.value)) {
    errors.value.email = 'El correo no es válido.'
    valido = false
  }

  if (! password.value) {
    errors.value.password = 'La contraseña es obligatoria.'
    valido = false
  } else if (! regexPassword.test(password.value)) {
    errors.value.password = 'La contraseña debe tener entre 6 y 14 caracteres y solo contener letras y números.'
    valido = false
  }

  return valido
}
</script>
