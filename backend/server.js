require('dotenv').config()

const cors = require('cors')
const express = require('express')
const helmet = require('helmet')
const connectDB = require('./config/db')
const healthRoutes = require('./routes/health.routes')
const userRoutes = require('./routes/user.routes')
const slotRoutes = require('./routes/slot.routes')
const bookingRoutes = require('./routes/booking.routes')

const app = express()
const port = process.env.PORT || 5000

app.use(helmet())
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  }),
)
app.use(express.json())
app.use('/api', healthRoutes)
app.use('/api/users', userRoutes)
app.use('/api/slots', slotRoutes)
app.use('/api/bookings', bookingRoutes)


app.use((req, res, next) => {
  const error = new Error(`Route ${req.originalUrl} not found`)
  error.status = 404
  next(error)
})

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error)
  }

  const status = Number.isInteger(error.status) ? error.status : 500
  if (status >= 500) {
    console.error('Request failed:', error.message)
  }

  res.status(status).json({
    success: false,
    message: status >= 500 ? 'Internal server error' : error.message,
  })
})

function listen() {
  const server = app.listen(port, () => {
    console.log(`AlumniConnect backend listening on port ${port}`)
  })

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use; no processes were stopped.`)
    } else {
      console.error('Unable to start the AlumniConnect backend.')
    }
    process.exitCode = 1
  })
}

async function startServer() {
  if (!process.env.JWT_SECRET || !process.env.JWT_SECRET.trim()) {
    const configError = new Error(
      'JWT_SECRET is not configured. Set JWT_SECRET in backend/.env before starting the server.',
    )
    configError.name = 'ConfigError'
    throw configError
  }

  if (process.env.MONGODB_URI) {
    await connectDB()
  } else {
    console.warn('MONGODB_URI is not set; starting without a database connection.')
  }

  listen()
}

startServer().catch((error) => {
  if (error instanceof Error && error.name === 'ConfigError') {
    console.error(`Backend startup failed: ${error.message}`)
  } else {
    const errorType = error instanceof Error ? error.name : 'Unknown error'
    console.error(
      `Backend startup failed (${errorType}). Check the MongoDB configuration and try again.`,
    )
  }
  process.exitCode = 1
})

module.exports = app
