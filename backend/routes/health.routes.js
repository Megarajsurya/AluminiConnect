const express = require('express')

const router = express.Router()

router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'AlumniConnect backend is running',
  })
})

module.exports = router
