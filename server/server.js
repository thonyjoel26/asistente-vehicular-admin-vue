const jsonServer = require('json-server')
const cors = require('cors')
const path = require('path')

const server = jsonServer.create()
const router = jsonServer.router(path.join(__dirname, 'db.json'))
const middlewares = jsonServer.defaults()

// Enable CORS for all origins
server.use(cors())
server.use(jsonServer.bodyParser)

// Custom routes BEFORE json-server router

// POST /api/auth/login
server.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body
  const db = router.db
  const user = db.get('usuarios').find({ email, password }).value()

  if (user) {
    res.status(200).json({
      titulo: '¡Bienvenido!',
      mensaje: 'Inicio de sesión exitoso.',
      data: {
        access_token: 'mock-jwt-token-' + user.id + '-' + Date.now(),
        user: {
          id: user.id,
          nombres: user.nombres,
          apellidos: user.apellidos,
          email: user.email,
          rol: user.rol
        }
      }
    })
  } else {
    res.status(401).json({
      titulo: 'Credenciales inválidas',
      mensaje: 'El correo o la contraseña son incorrectos.'
    })
  }
})

// POST /api/auth/register
server.post('/api/auth/register', (req, res) => {
  const { nombres, apellidos, email, password, rol } = req.body
  const db = router.db
  const existingUser = db.get('usuarios').find({ email }).value()

  if (existingUser) {
    return res.status(400).json({
      titulo: 'Error de registro',
      mensaje: 'Ya existe un usuario con este correo electrónico.'
    })
  }

  const newUser = {
    id: Date.now(),
    nombres,
    apellidos,
    email,
    password,
    rol: rol || 'ADMIN',
    nombres_user: `${nombres} ${apellidos}`
  }

  db.get('usuarios').push(newUser).write()

  res.status(201).json({
    titulo: '¡Registro exitoso!',
    mensaje: 'Tu cuenta ha sido creada correctamente. Ya puedes iniciar sesión.'
  })
})

// GET /api/auth/clientes - returns only CLIENTE users
server.get('/api/auth/clientes', (req, res) => {
  const db = router.db
  const clientes = db.get('usuarios').filter({ rol: 'CLIENTE' }).value()
  res.status(200).json({ data: clientes })
})

// GET /api/taller/:id/sucursales
server.get('/api/taller/:id/sucursales', (req, res) => {
  const db = router.db
  const tallerId = parseInt(req.params.id)
  const sucursales = db.get('sucursales').filter({ id_taller: tallerId }).value()
  res.status(200).json({
    data: {
      sucursales
    }
  })
})

// POST /api/taller/sucursal
server.post('/api/taller/sucursal', (req, res) => {
  const db = router.db
  const newSucursal = {
    id: Date.now(),
    ...req.body
  }
  db.get('sucursales').push(newSucursal).write()
  res.status(201).json({
    titulo: '¡Éxito!',
    mensaje: 'Sucursal creada correctamente.'
  })
})

// GET /api/taller/agendamiento/cita/todas/activas
server.get('/api/taller/agendamiento/cita/todas/activas', (req, res) => {
  const db = router.db
  const agendamientos = db.get('agendamientos').value()
  res.status(200).json({ data: agendamientos })
})

// DELETE /api/taller/agendamiento/cita/:id
server.delete('/api/taller/agendamiento/cita/:id', (req, res) => {
  const db = router.db
  const id = parseInt(req.params.id)
  db.get('agendamientos').remove({ id }).write()
  res.status(200).json({
    titulo: '¡Éxito!',
    mensaje: 'Agendamiento cancelado correctamente.'
  })
})

// GET /api/general/pregunta-frecuente/todas
server.get('/api/general/pregunta-frecuente/todas', (req, res) => {
  const db = router.db
  const faqs = db.get('preguntas-frecuentes').value()
  res.status(200).json({ data: faqs })
})

// POST /api/general/pregunta-frecuente
server.post('/api/general/pregunta-frecuente', (req, res) => {
  const db = router.db
  const newFaq = {
    id: Date.now(),
    ...req.body
  }
  db.get('preguntas-frecuentes').push(newFaq).write()
  res.status(201).json({
    titulo: '¡Éxito!',
    mensaje: 'Pregunta frecuente creada correctamente.'
  })
})

// DELETE /api/general/pregunta-frecuente/:id
server.delete('/api/general/pregunta-frecuente/:id', (req, res) => {
  const db = router.db
  const id = parseInt(req.params.id)
  db.get('preguntas-frecuentes').remove({ id }).write()
  res.status(200).json({
    titulo: '¡Éxito!',
    mensaje: 'Pregunta frecuente eliminada correctamente.'
  })
})

// POST /api/notificacion-push/envio-por-usuario
server.post('/api/notificacion-push/envio-por-usuario', (req, res) => {
  console.log('Push notification sent:', req.body)
  res.status(200).json({
    titulo: '¡Éxito!',
    mensaje: 'Notificación push enviada correctamente.'
  })
})

// ====== CRUD ROUTES FOR NEW MODULES ======

// --- CLIENTES ---
server.get('/api/clientes', (req, res) => {
  const db = router.db
  res.json({ data: db.get('clientes').value() })
})
server.get('/api/clientes/:id', (req, res) => {
  const db = router.db
  const item = db.get('clientes').find({ id: parseInt(req.params.id) }).value()
  if (item) res.json({ data: item })
  else res.status(404).json({ titulo: 'Error', mensaje: 'Cliente no encontrado' })
})
server.post('/api/clientes', (req, res) => {
  const db = router.db
  const newItem = { id: Date.now(), ...req.body }
  db.get('clientes').push(newItem).write()
  res.status(201).json({ titulo: '¡Éxito!', mensaje: 'Cliente creado correctamente.', data: newItem })
})
server.put('/api/clientes/:id', (req, res) => {
  const db = router.db
  db.get('clientes').find({ id: parseInt(req.params.id) }).assign(req.body).write()
  res.json({ titulo: '¡Éxito!', mensaje: 'Cliente actualizado correctamente.' })
})
server.delete('/api/clientes/:id', (req, res) => {
  const db = router.db
  db.get('clientes').remove({ id: parseInt(req.params.id) }).write()
  res.json({ titulo: '¡Éxito!', mensaje: 'Cliente eliminado correctamente.' })
})

// --- VEHICULOS ---
server.get('/api/vehiculos', (req, res) => {
  const db = router.db
  res.json({ data: db.get('vehiculos').value() })
})
server.get('/api/vehiculos/:id', (req, res) => {
  const db = router.db
  const item = db.get('vehiculos').find({ id: parseInt(req.params.id) }).value()
  if (item) res.json({ data: item })
  else res.status(404).json({ titulo: 'Error', mensaje: 'Vehículo no encontrado' })
})
server.post('/api/vehiculos', (req, res) => {
  const db = router.db
  const newItem = { id: Date.now(), ...req.body }
  db.get('vehiculos').push(newItem).write()
  res.status(201).json({ titulo: '¡Éxito!', mensaje: 'Vehículo creado correctamente.', data: newItem })
})
server.put('/api/vehiculos/:id', (req, res) => {
  const db = router.db
  db.get('vehiculos').find({ id: parseInt(req.params.id) }).assign(req.body).write()
  res.json({ titulo: '¡Éxito!', mensaje: 'Vehículo actualizado correctamente.' })
})
server.delete('/api/vehiculos/:id', (req, res) => {
  const db = router.db
  db.get('vehiculos').remove({ id: parseInt(req.params.id) }).write()
  res.json({ titulo: '¡Éxito!', mensaje: 'Vehículo eliminado correctamente.' })
})

// --- SERVICIOS ---
server.get('/api/servicios', (req, res) => {
  const db = router.db
  res.json({ data: db.get('servicios').value() })
})
server.get('/api/servicios/:id', (req, res) => {
  const db = router.db
  const item = db.get('servicios').find({ id: parseInt(req.params.id) }).value()
  if (item) res.json({ data: item })
  else res.status(404).json({ titulo: 'Error', mensaje: 'Servicio no encontrado' })
})
server.post('/api/servicios', (req, res) => {
  const db = router.db
  const newItem = { id: Date.now(), ...req.body }
  db.get('servicios').push(newItem).write()
  res.status(201).json({ titulo: '¡Éxito!', mensaje: 'Servicio creado correctamente.', data: newItem })
})
server.put('/api/servicios/:id', (req, res) => {
  const db = router.db
  db.get('servicios').find({ id: parseInt(req.params.id) }).assign(req.body).write()
  res.json({ titulo: '¡Éxito!', mensaje: 'Servicio actualizado correctamente.' })
})
server.delete('/api/servicios/:id', (req, res) => {
  const db = router.db
  db.get('servicios').remove({ id: parseInt(req.params.id) }).write()
  res.json({ titulo: '¡Éxito!', mensaje: 'Servicio eliminado correctamente.' })
})

// --- REPUESTOS ---
server.get('/api/repuestos', (req, res) => {
  const db = router.db
  res.json({ data: db.get('repuestos').value() })
})
server.get('/api/repuestos/:id', (req, res) => {
  const db = router.db
  const item = db.get('repuestos').find({ id: parseInt(req.params.id) }).value()
  if (item) res.json({ data: item })
  else res.status(404).json({ titulo: 'Error', mensaje: 'Repuesto no encontrado' })
})
server.post('/api/repuestos', (req, res) => {
  const db = router.db
  const newItem = { id: Date.now(), ...req.body }
  db.get('repuestos').push(newItem).write()
  res.status(201).json({ titulo: '¡Éxito!', mensaje: 'Repuesto creado correctamente.', data: newItem })
})
server.put('/api/repuestos/:id', (req, res) => {
  const db = router.db
  db.get('repuestos').find({ id: parseInt(req.params.id) }).assign(req.body).write()
  res.json({ titulo: '¡Éxito!', mensaje: 'Repuesto actualizado correctamente.' })
})
server.delete('/api/repuestos/:id', (req, res) => {
  const db = router.db
  db.get('repuestos').remove({ id: parseInt(req.params.id) }).write()
  res.json({ titulo: '¡Éxito!', mensaje: 'Repuesto eliminado correctamente.' })
})

// --- REPARACIONES ---
server.get('/api/reparaciones', (req, res) => {
  const db = router.db
  res.json({ data: db.get('reparaciones').value() })
})
server.get('/api/reparaciones/:id', (req, res) => {
  const db = router.db
  const item = db.get('reparaciones').find({ id: parseInt(req.params.id) }).value()
  if (item) res.json({ data: item })
  else res.status(404).json({ titulo: 'Error', mensaje: 'Reparación no encontrada' })
})
server.post('/api/reparaciones', (req, res) => {
  const db = router.db
  const newItem = { id: Date.now(), ...req.body }
  db.get('reparaciones').push(newItem).write()
  res.status(201).json({ titulo: '¡Éxito!', mensaje: 'Reparación creada correctamente.', data: newItem })
})
server.put('/api/reparaciones/:id', (req, res) => {
  const db = router.db
  db.get('reparaciones').find({ id: parseInt(req.params.id) }).assign(req.body).write()
  res.json({ titulo: '¡Éxito!', mensaje: 'Reparación actualizada correctamente.' })
})
server.delete('/api/reparaciones/:id', (req, res) => {
  const db = router.db
  db.get('reparaciones').remove({ id: parseInt(req.params.id) }).write()
  res.json({ titulo: '¡Éxito!', mensaje: 'Reparación eliminada correctamente.' })
})

// --- PRESUPUESTOS ---
server.get('/api/presupuestos', (req, res) => {
  const db = router.db
  res.json({ data: db.get('presupuestos').value() })
})
server.get('/api/presupuestos/:id', (req, res) => {
  const db = router.db
  const item = db.get('presupuestos').find({ id: parseInt(req.params.id) }).value()
  if (item) res.json({ data: item })
  else res.status(404).json({ titulo: 'Error', mensaje: 'Presupuesto no encontrado' })
})
server.post('/api/presupuestos', (req, res) => {
  const db = router.db
  const count = db.get('presupuestos').value().length + 1
  const newItem = {
    id: Date.now(),
    numero: 'PRES-' + String(count).padStart(4, '0'),
    ...req.body
  }
  db.get('presupuestos').push(newItem).write()
  res.status(201).json({ titulo: '¡Éxito!', mensaje: 'Presupuesto creado correctamente.', data: newItem })
})
server.put('/api/presupuestos/:id', (req, res) => {
  const db = router.db
  db.get('presupuestos').find({ id: parseInt(req.params.id) }).assign(req.body).write()
  res.json({ titulo: '¡Éxito!', mensaje: 'Presupuesto actualizado correctamente.' })
})
server.delete('/api/presupuestos/:id', (req, res) => {
  const db = router.db
  db.get('presupuestos').remove({ id: parseInt(req.params.id) }).write()
  res.json({ titulo: '¡Éxito!', mensaje: 'Presupuesto eliminado correctamente.' })
})

// --- FACTURAS ---
server.get('/api/facturas', (req, res) => {
  const db = router.db
  res.json({ data: db.get('facturas').value() })
})
server.get('/api/facturas/:id', (req, res) => {
  const db = router.db
  const item = db.get('facturas').find({ id: parseInt(req.params.id) }).value()
  if (item) res.json({ data: item })
  else res.status(404).json({ titulo: 'Error', mensaje: 'Factura no encontrada' })
})
server.post('/api/facturas', (req, res) => {
  const db = router.db
  const count = db.get('facturas').value().length + 1
  const newItem = {
    id: Date.now(),
    numero: 'FAC-' + String(count).padStart(4, '0'),
    ...req.body
  }
  db.get('facturas').push(newItem).write()
  res.status(201).json({ titulo: '¡Éxito!', mensaje: 'Factura creada correctamente.', data: newItem })
})
server.put('/api/facturas/:id', (req, res) => {
  const db = router.db
  db.get('facturas').find({ id: parseInt(req.params.id) }).assign(req.body).write()
  res.json({ titulo: '¡Éxito!', mensaje: 'Factura actualizada correctamente.' })
})
server.delete('/api/facturas/:id', (req, res) => {
  const db = router.db
  db.get('facturas').remove({ id: parseInt(req.params.id) }).write()
  res.json({ titulo: '¡Éxito!', mensaje: 'Factura eliminada correctamente.' })
})

// --- TALLER (existing module fix) ---
server.get('/api/taller', (req, res) => {
  const db = router.db
  res.json({ data: db.get('talleres').value() })
})
server.post('/api/taller', (req, res) => {
  const db = router.db
  const newItem = { id: Date.now(), ...req.body }
  db.get('talleres').push(newItem).write()
  res.status(201).json({ titulo: '¡Éxito!', mensaje: 'Taller creado correctamente.', data: newItem })
})
server.delete('/api/taller/:id', (req, res) => {
  const db = router.db
  db.get('talleres').remove({ id: parseInt(req.params.id) }).write()
  res.json({ titulo: '¡Éxito!', mensaje: 'Taller eliminado correctamente.' })
})

// --- DASHBOARD STATS ---
server.get('/api/dashboard/stats', (req, res) => {
  const db = router.db
  const clientes = db.get('clientes').value().length
  const vehiculos = db.get('vehiculos').value().length
  const reparacionesActivas = db.get('reparaciones').filter(r => r.estado !== 'completada').value().length
  const presupuestosPendientes = db.get('presupuestos').filter(p => p.estado === 'pendiente').value().length
  const facturasTotal = db.get('facturas').value().length
  const servicios = db.get('servicios').value().length
  const repuestos = db.get('repuestos').value().length

  res.json({
    data: {
      clientes,
      vehiculos,
      reparaciones_activas: reparacionesActivas,
      presupuestos_pendientes: presupuestosPendientes,
      facturas_total: facturasTotal,
      servicios,
      repuestos
    }
  })
})

// Use default middlewares (logger, static, cors, no-cache)
server.use(middlewares)

// Mount json-server router under /api (for any routes not handled above)
server.use('/api', router)

const PORT = 5000
server.listen(PORT, () => {
  console.log('')
  console.log('  ╔══════════════════════════════════════════════════╗')
  console.log('  ║   🚗 Mock API Server - Asistente Vehicular      ║')
  console.log(`  ║   Corriendo en: http://localhost:${PORT}/api        ║`)
  console.log('  ║   Login: admin@taller.com / admin123             ║')
  console.log('  ╚══════════════════════════════════════════════════╝')
  console.log('')
})
