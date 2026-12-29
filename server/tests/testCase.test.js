const request = require('supertest')
const jwt = require('jsonwebtoken')
const app = require('../app')
const User = require('../models/userModel')
const Problem = require('../models/problemModel')
const TestCase = require('../models/testCaseModel')
const config = require('../config/config')

let user
let token
let anotherUser
let anotherToken
let admin
let adminToken
let problem

beforeEach(async () => {
    user = await User.create({
        username: 'testuser',
        email: 'test@example.com',
        passwordHash: 'hashedpassword'
    })

    anotherUser = await User.create({
        username: 'anotheruser',
        email: 'another@example.com',
        passwordHash: 'hashedpassword'
    })

    admin = await User.create({
        username: 'adminuser',
        email: 'admin@example.com',
        passwordHash: 'hashedpassword',
        role: 'admin'
    })

    token = jwt.sign({ id: user.id }, config.SECRET)
    anotherToken = jwt.sign({ id: anotherUser.id }, config.SECRET)
    adminToken = jwt.sign({ id: admin.id }, config.SECRET)

    problem = await Problem.create({
        title: 'Two Sum',
        difficulty: 'Easy',
        statement: 'Find two numbers that add up to the target.',
        constraints: ['2 <= nums.length <= 1000'],
        examples: [{
            input: '[2, 7], target = 9',
            output: '[0, 1]',
            explanation: 'The two numbers add up to 9.'
        }],
        createdBy: user.id,
        isPublished: false
    })
})

const createTestCase = async (targetProblem = problem) => {
    return await TestCase.create({
        problem: targetProblem.id,
        input: '2 7 9',
        expectedOutput: '0 1'
    })
}

describe('Test-case creation', () => {
    test('creator successfully creates a test case', async () => {
        const response = await request(app)
            .post(`/api/problems/${problem.id}/testcases`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                input: '2 7 9',
                expectedOutput: '0 1'
            })
            .expect(201)

        expect(response.body.input).toBe('2 7 9')
        expect(response.body.expectedOutput).toBe('0 1')
        expect(response.body.problem).toBe(problem.id)

        const savedTestCase = await TestCase.findById(response.body.id)
        expect(savedTestCase).not.toBeNull()
    })

    test('rejects creation by another user', async () => {
        const response = await request(app)
            .post(`/api/problems/${problem.id}/testcases`)
            .set('Authorization', `Bearer ${anotherToken}`)
            .send({
                input: '2 7 9',
                expectedOutput: '0 1'
            })
            .expect(403)

        expect(response.body.error).toBe('Only the problem creator can manage test cases')
    })

    test('rejects creation for published problems', async () => {
        problem.isPublished = true
        await problem.save()

        const response = await request(app)
            .post(`/api/problems/${problem.id}/testcases`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                input: '2 7 9',
                expectedOutput: '0 1'
            })
            .expect(403)

        expect(response.body.error).toBe('Published problems cannot be modified')
    })

    test('returns 404 for nonexistent problem', async () => {
        await request(app)
            .post('/api/problems/507f1f77bcf86cd799439011/testcases')
            .set('Authorization', `Bearer ${token}`)
            .send({
                input: '2 7 9',
                expectedOutput: '0 1'
            })
            .expect(404)
    })

    test('rejects creation without authentication', async () => {
        await request(app)
            .post(`/api/problems/${problem.id}/testcases`)
            .send({
                input: '2 7 9',
                expectedOutput: '0 1'
            })
            .expect(401)
    })
})

describe('Fetching test cases', () => {
    test('creator successfully fetches problem test cases', async () => {
        await createTestCase()
        await createTestCase()

        const response = await request(app)
            .get(`/api/problems/${problem.id}/testcases`)
            .set('Authorization', `Bearer ${token}`)
            .expect(200)

        expect(response.body).toHaveLength(2)
    })

    test('admin successfully fetches problem test cases', async () => {
        await createTestCase()

        const response = await request(app)
            .get(`/api/problems/${problem.id}/testcases`)
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200)

        expect(response.body).toHaveLength(1)
    })

    test('rejects fetching by another normal user', async () => {
        const response = await request(app)
            .get(`/api/problems/${problem.id}/testcases`)
            .set('Authorization', `Bearer ${anotherToken}`)
            .expect(403)

        expect(response.body.error).toBe('Only the problem creator or an admin can view test cases')
    })

    test('returns 404 for nonexistent problem', async () => {
        await request(app)
            .get('/api/problems/507f1f77bcf86cd799439011/testcases')
            .set('Authorization', `Bearer ${token}`)
            .expect(404)
    })

    test('rejects fetching without authentication', async () => {
        await request(app)
            .get(`/api/problems/${problem.id}/testcases`)
            .expect(401)
    })
})

describe('Test-case updates', () => {
    test('creator successfully updates a test case', async () => {
        const testCase = await createTestCase()

        const response = await request(app)
            .patch(`/api/testcases/${testCase.id}`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                input: '3 4 7',
                expectedOutput: '0 1'
            })
            .expect(200)

        expect(response.body.input).toBe('3 4 7')
        expect(response.body.expectedOutput).toBe('0 1')
    })

    test('rejects update by another user', async () => {
        const testCase = await createTestCase()

        await request(app)
            .patch(`/api/testcases/${testCase.id}`)
            .set('Authorization', `Bearer ${anotherToken}`)
            .send({ input: 'modified' })
            .expect(403)
    })

    test('rejects updates to published problems', async () => {
        const testCase = await createTestCase()

        problem.isPublished = true
        await problem.save()

        const response = await request(app)
            .patch(`/api/testcases/${testCase.id}`)
            .set('Authorization', `Bearer ${token}`)
            .send({ input: 'modified' })
            .expect(403)

        expect(response.body.error).toBe('Published problems cannot be modified')
    })

    test('returns 404 for nonexistent test case', async () => {
        await request(app)
            .patch('/api/testcases/507f1f77bcf86cd799439011')
            .set('Authorization', `Bearer ${token}`)
            .send({ input: 'modified' })
            .expect(404)
    })

    test('rejects update without authentication', async () => {
        const testCase = await createTestCase()

        await request(app)
            .patch(`/api/testcases/${testCase.id}`)
            .send({ input: 'modified' })
            .expect(401)
    })
})

describe('Test-case deletion', () => {
    test('creator successfully deletes a test case', async () => {
        const testCase = await createTestCase()

        await request(app)
            .delete(`/api/testcases/${testCase.id}`)
            .set('Authorization', `Bearer ${token}`)
            .expect(204)

        expect(await TestCase.findById(testCase.id)).toBeNull()
    })

    test('rejects deletion by another user', async () => {
        const testCase = await createTestCase()

        await request(app)
            .delete(`/api/testcases/${testCase.id}`)
            .set('Authorization', `Bearer ${anotherToken}`)
            .expect(403)

        expect(await TestCase.findById(testCase.id)).not.toBeNull()
    })

    test('rejects deletion of test cases belonging to published problems', async () => {
        const testCase = await createTestCase()

        problem.isPublished = true
        await problem.save()

        const response = await request(app)
            .delete(`/api/testcases/${testCase.id}`)
            .set('Authorization', `Bearer ${token}`)
            .expect(403)

        expect(response.body.error).toBe('Published problems cannot be modified')
        expect(await TestCase.findById(testCase.id)).not.toBeNull()
    })

    test('returns 404 for nonexistent test case', async () => {
        await request(app)
            .delete('/api/testcases/507f1f77bcf86cd799439011')
            .set('Authorization', `Bearer ${token}`)
            .expect(404)
    })

    test('rejects deletion without authentication', async () => {
        const testCase = await createTestCase()

        await request(app)
            .delete(`/api/testcases/${testCase.id}`)
            .expect(401)
    })
})