<template>
  <div>

    <div class="min-vh-100 d-flex flex-row align-items-center">
      <div class="container">
        <div class="row justify-content-center">
          <div class="col-lg-8">
            <div class="card-group d-block d-md-flex row">
              
              <div class="card col-md-7 p-4 mb-0">
                <div class="card-body">
                  <h1>Login</h1>
                  <p class="text-body-secondary">Inicia sesión en tu cuenta</p>
                  
                  <div
                    class="input-group"
                    :class="{ 'mb-0': errors.email, 'mb-3': !errors.email }"
                  >
                    <span class="input-group-text">
                      <i class="bi bi-person"></i>
                    </span>

                    <input class="form-control" type="text" placeholder="Correo" v-model="email">
                  </div>
                  <div class="text-danger mb-3" v-if="errors.email">{{ errors.email }}</div>

                  <div
                    class="input-group"
                    :class="{ 'mb-0': errors.password, 'mb-3': !errors.password }"
                  >
                    <span class="input-group-text">
                      <i class="bi bi-lock"></i>
                    </span>

                    <input class="form-control" :type="mostrarPassword ? 'text' : 'password'" placeholder="Contraseña" v-model="password">

                    <button
                      class="btn btn-outline-secondary"
                      type="button"
                      @click="mostrarPassword = !mostrarPassword"
                    >
                      <i :class="mostrarPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                    </button>
                  </div>
                  <div class="text-danger mb-3" v-if="errors.password">{{ errors.password }}</div>
                  
                  <div class="row">
                    <div class="col-12 mt-2">
                      <button class="btn btn-primary w-100" type="button" @click="login" :disabled="cargando">
                        <span v-if="cargando">
                          <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Iniciando sesión...
                        </span>
                        <span v-else>
                          Iniciar sesión
                        </span>
                      </button>
                    </div>

                    <!--
                    <div class="col-6 text-end">
                      <button class="btn btn-link px-0" type="button">Forgot password?</button>
                    </div>
                    -->
                  </div>

                </div>
              </div>

              <div class="card col-md-5 text-white bg-primary py-5">
                <div class="card-body text-center">
                  <div>
                    <h2>Regístrate</h2>
                    <p>Crea una cuenta para acceder al sistema.</p>
                    <router-link class="btn btn-lg btn-outline-light mt-3" type="button" to="/registro">¡Regístrate ahora!</router-link>
                  </div>
                </div>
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
import { authStore } from '@/stores/auth'
import { useRouter } from 'vue-router'
import api from '@/services/axios'
import Swal from 'sweetalert2'

const router = useRouter()
const auth = authStore()

const email = ref('')
const password = ref('')
const mostrarPassword = ref(false)
const cargando = ref(false)

const errors = ref({
  email: '',
  password: ''
})

// Expresiones regulares
const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const login = async () => {
  let tituloAlert = "¡Lo sentimos!"

  try {
    let esValido = validarCampos()

    if (esValido) {
      console.log('Formulario válido, enviar datos...')

      const datos = {
        "email": email.value,
        "password": password.value,
        "rol": "ADMIN"
      }

      cargando.value = true

      try {
        const response = await api.post('/auth/login', datos)

        let dataResponse = response.data
        console.log("login exitoso")

        auth.setToken(dataResponse.data.access_token)
        auth.setUser(email.value)

        router.push({ name: 'index' })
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
    email: '',
    password: ''
  }
  
  let valido = true

  if (!email.value) {
    errors.value.email = 'El correo es obligatorio.'
    valido = false
  } else if (!regexEmail.test(email.value)) {
    errors.value.email = 'El correo no es válido.'
    valido = false
  }

  if (!password.value) {
    errors.value.password = 'La contraseña es obligatoria.'
    valido = false
  }

  return valido
}
</script>
