const request = require('supertest')
const app = require('../app')
const User = require('../models/userModel')
const bcrypt = require('bcrypt')
const Problem = require('../models/problemModel')
const Submission = require('../models/submissionModel')

describe('User registration', async () => {
    test('successfully registers a new user', async () => {
        const userData = {
            username: 'testuser',
            email: 'test@example.com',
            password: 'password123'
        }

        const response = await request(app)
            .post('/api/users')
            .send(userData)
            .expect(201)
        
        expect(response.body.username).toBe('testuser')
        expect(response.body.email).toBe('test@example.com')
        expect(response.body.passwordHash).toBeUndefined()

        const savedUser = await User.findOne({ username: 'testuser' })

        expect(savedUser).not.toBeNull()
        expect(savedUser.email).toBe('test@example.com')
        expect(savedUser.passwordHash).not.toBe('password123')
    })

    test('rejects registration with a short password', async () => {
        const response = await request(app)
            .post('/api/users')
            .send({
                username: 'testuser',
                email: 'test@example.com',
                password: '123'
            })
            .expect(400)

        expect(response.body.error).toBeDefined()
    })

    test('rejects registration without a username', async () => {
        await request(app)
            .post('/api/users')
            .send({
                email: 'test@example.com',
                password: 'password123'
            })
            .expect(400)
    })

    test('rejects registration without an email', async () => {
        await request(app)
            .post('/api/users')
            .send({
                username: 'testuser',
                password: 'password123'
            })
            .expect(400)
    })

    test('rejects duplicate usernames', async () => {
        await request(app)
            .post('/api/users')
            .send({
                username: 'testuser',
                email: 'first@example.com',
                password: 'password123'
            })
            .expect(201)

        await request(app)
            .post('/api/users')
            .send({
                username: 'testuser',
                email: 'second@example.com',
                password: 'password123'
            })
            .expect(409)
    })

    test('rejects duplicate emails', async () => {
        await request(app)
            .post('/api/users')
            .send({
                username: 'firstuser',
                email: 'test@example.com',
                password: 'password123'
            })
            .expect(201)

        await request(app)
            .post('/api/users')
            .send({
                username: 'seconduser',
                email: 'test@example.com',
                password: 'password123'
            })
            .expect(409)
    })
})

describe('User profile', () => {
    beforeEach(async () => {
        const passwordHash = await bcrypt.hash('password123', 10)

        await User.create({
            username: 'testuser',
            email: 'test@example.com',
            passwordHash
        })
    })

    test('returns an existing user profile', async () => {
        const response = await request(app)
            .get('/api/users/testuser')
            .expect(200)

        expect(response.body.username).toBe('testuser')
        expect(response.body.createdAt).toBeDefined()
        expect(response.body.email).toBeUndefined()
        expect(response.body.passwordHash).toBeUndefined()
    })

    test('returns 404 for a nonexistent user', async () => {
        const response = await request(app)
            .get('/api/users/unknownuser')
            .expect(404)

        expect(response.body.error).toBe('User not found')
    })

    test('matches usernames case insensitively', async () => {
        const response = await request(app)
            .get('/api/users/TESTUSER')
            .expect(200)

        expect(response.body.username).toBe('testuser')
    })
})

describe('User statistics', () => {
    let user
    let easyProblem
    let mediumProblem
    let hardProblem

    beforeEach(async () => {
        const passwordHash = await bcrypt.hash('password123', 10)

        user = await User.create({
            username: 'testuser',
            email: 'test@example.com',
            passwordHash
        })

        const createProblem = async (title, difficulty) => {
            return await Problem.create({
                title,
                difficulty,
                statement: 'Test problem statement',
                constraints: ['1 <= n <= 100'],
                examples: [{
                    input: '1',
                    output: '1',
                    explanation: 'Test explanation'
                }],
                createdBy: user.id
            })
        }

        easyProblem = await createProblem('Easy Problem', 'Easy')
        mediumProblem = await createProblem('Medium Problem', 'Medium')
        hardProblem = await createProblem('Hard Problem', 'Hard')
    })

    test('returns zero statistics for a user with no submissions', async () => {
        const response = await request(app)
            .get('/api/users/testuser/stats')
            .expect(200)

        expect(response.body).toEqual({
            totalSubmissions: 0,
            acceptedSubmissions: 0,
            acceptanceRate: 0,
            problemsSolved: {
                total: 0,
                easy: 0,
                medium: 0,
                hard: 0
            }
        })
    })

    test('calculates user statistics correctly', async () => {
        await Submission.create([
            {
                user: user.id,
                problem: easyProblem.id,
                language: 'cpp',
                code: 'int main() {}',
                status: 'Accepted'
            },
            {
                user: user.id,
                problem: easyProblem.id,
                language: 'cpp',
                code: 'int main() { return 0; }',
                status: 'Accepted'
            },
            {
                user: user.id,
                problem: mediumProblem.id,
                language: 'python',
                code: 'print(1)',
                status: 'Accepted'
            },
            {
                user: user.id,
                problem: hardProblem.id,
                language: 'javascript',
                code: 'console.log(1)',
                status: 'Wrong Answer'
            }
        ])

        const response = await request(app)
            .get('/api/users/testuser/stats')
            .expect(200)

        expect(response.body).toEqual({
            totalSubmissions: 4,
            acceptedSubmissions: 3,
            acceptanceRate: 75,
            problemsSolved: {
                total: 2,
                easy: 1,
                medium: 1,
                hard: 0
            }
        })
    })

    test('returns 404 for a nonexistent user', async () => {
        await request(app)
            .get('/api/users/unknownuser/stats')
            .expect(404)
    })
})