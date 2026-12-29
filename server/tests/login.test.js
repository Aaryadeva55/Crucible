const request = require('supertest')
const jwt = require('jsonwebtoken')
const app = require('../app')
const User = require('../models/userModel')
const config = require('../config/config')
const bcrypt = require('bcrypt')

describe('User login', () => {
    beforeEach(async () => {
        const passwordHash = await bcrypt.hash('password123', 10)

        await User.create({
            username: 'testuser',
            email: 'test@example.com',
            passwordHash
        })
    })

    test('successfully logs in with valid credentials', async () => {
        const response = await request(app)
            .post('/api/login')
            .send({
                username: 'testuser',
                password: 'password123'
            })
            .expect(200)

        expect(response.body.token).toBeDefined()
        expect(response.body.username).toBe('testuser')
        expect(response.body.email).toBe('test@example.com')
        expect(response.body.id).toBeDefined()
        expect(response.body.role).toBe('user')

        const decodedToken = jwt.verify(response.body.token, config.SECRET)

        expect(decodedToken.id).toBe(response.body.id)
    })

    test('rejects an incorrect password', async () => {
        await request(app)
            .post('/api/login')
            .send({
                username: 'testuser',
                password: 'wrongpassword'
            })
            .expect(401)
    })

    test('rejects a nonexistent username', async () => {
        await request(app)
            .post('/api/login')
            .send({
                username: 'unknownuser',
                password: 'password123'
            })
            .expect(401)
    })

    test('rejects login without required fields', async () => {
        await request(app)
            .post('/api/login')
            .send({
                username: 'testuser'
            })
            .expect(400)
    })

    test('handles username case insensitively', async () => {
        await request(app)
            .post('/api/login')
            .send({
                username: 'TESTUSER',
                password: 'password123'
            })
            .expect(200)
    })

    test('returns admin role when an admin logs in', async () => {
        const passwordHash = await bcrypt.hash('adminpass123', 10)

        await User.create({
            username: 'adminuser',
            email: 'admin@example.com',
            passwordHash,
            role: 'admin'
        })

        const response = await request(app)
            .post('/api/login')
            .send({
                username: 'adminuser',
                password: 'adminpass123'
            })
            .expect(200)

        expect(response.body.role).toBe('admin')
    })
})