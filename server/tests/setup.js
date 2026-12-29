const mongoose = require('mongoose')
const connectDB = require('../config/db')
const config = require('../config/config')

beforeAll(async () => {
    if (!config.MONGODB_TEST_URI) {
        throw new Error('MONGODB_TEST_URI is not defined')
    }

    await connectDB(config.MONGODB_TEST_URI)
})

beforeEach(async () => {
    const collections = mongoose.connection.collections

    for (const key in collections) {
        await collections[key].deleteMany({})
    }
})

afterAll(async () => {
    await mongoose.connection.close()
})