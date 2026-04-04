require('dotenv').config()
const mongoose = require('mongoose')
const User = require('./models/User')
const Intervention = require('./models/Intervention')

async function run() {
  const targetEmail = process.argv[2]

  if (!targetEmail) {
    throw new Error('Usage: node assignInterventionsToUser.js <email>')
  }

  await mongoose.connect(process.env.DB_CONNECTION, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  })

  const user = await User.findOne({ email: targetEmail })

  if (!user) {
    throw new Error(`Utilisateur introuvable: ${targetEmail}`)
  }

  const result = await Intervention.updateMany(
    {},
    { $set: { userId: user._id } }
  )

  console.log(`Interventions rattachees a ${targetEmail}: ${result.modifiedCount}`)
  await mongoose.connection.close()
}

run().catch(async error => {
  console.error(error.message)
  if (mongoose.connection.readyState) {
    await mongoose.connection.close()
  }
  process.exit(1)
})
