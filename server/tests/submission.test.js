const request = require('supertest')
const jwt = require('jsonwebtoken')
const app = require('../app')
const User = require('../models/userModel')
const Problem = require('../models/problemModel')
const Submission = require('../models/submissionModel')
const config = require('../config/config')

let user
let token
let anotherUser
let anotherToken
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

    token = jwt.sign({ id: user.id }, config.SECRET)
    anotherToken = jwt.sign({ id: anotherUser.id }, config.SECRET)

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
        isPublished: true
    })
})

const createSubmission = async (owner = user, targetProblem = problem, status = 'Pending') => {
    return await Submission.create({
        user: owner.id,
        problem: targetProblem.id,
        language: 'cpp',
        code: 'int main() { return 0; }',
        status
    })
}

describe('Fetching an individual submission', () => {
    test('successfully fetches own submission', async () => {
        const submission = await createSubmission()

        const response = await request(app)
            .get(`/api/submissions/${submission.id}`)
            .set('Authorization', `Bearer ${token}`)
            .expect(200)

        expect(response.body.id).toBe(submission.id)
        expect(response.body.status).toBe('Pending')
        expect(response.body.language).toBe('cpp')
    })

    test('rejects access to another user submission', async () => {
        const submission = await createSubmission(anotherUser)

        const response = await request(app)
            .get(`/api/submissions/${submission.id}`)
            .set('Authorization', `Bearer ${token}`)
            .expect(403)

        expect(response.body.error).toBe('Forbidden')
    })

    test('returns 404 for nonexistent submission', async () => {
        await request(app)
            .get('/api/submissions/507f1f77bcf86cd799439011')
            .set('Authorization', `Bearer ${token}`)
            .expect(404)
    })

    test('rejects request without authentication', async () => {
        await request(app)
            .get('/api/submissions/507f1f77bcf86cd799439011')
            .expect(401)
    })
})

describe('Fetching submission history', () => {
    test('fetches only the authenticated user submissions', async () => {
        await createSubmission(user)
        await createSubmission(user)
        await createSubmission(anotherUser)

        const response = await request(app)
            .get('/api/submissions')
            .set('Authorization', `Bearer ${token}`)
            .expect(200)

        expect(response.body.submissions).toHaveLength(2)
        expect(response.body.pagination.totalSubmissions).toBe(2)
    })

    test('returns empty history for user with no submissions', async () => {
        const response = await request(app)
            .get('/api/submissions')
            .set('Authorization', `Bearer ${anotherToken}`)
            .expect(200)

        expect(response.body.submissions).toHaveLength(0)
        expect(response.body.pagination.totalSubmissions).toBe(0)
        expect(response.body.pagination.totalPages).toBe(0)
    })

    test('filters submissions by problem ID', async () => {
        const anotherProblem = await Problem.create({
            title: 'Reverse String',
            difficulty: 'Easy',
            statement: 'Reverse a string.',
            constraints: ['1 <= n <= 100'],
            examples: [{
                input: 'hello',
                output: 'olleh',
                explanation: 'Reversed string.'
            }],
            createdBy: user.id,
            isPublished: true
        })

        await createSubmission(user, problem)
        await createSubmission(user, problem)
        await createSubmission(user, anotherProblem)

        const response = await request(app)
            .get(`/api/submissions?problem=${problem.id}`)
            .set('Authorization', `Bearer ${token}`)
            .expect(200)

        expect(response.body.submissions).toHaveLength(2)

        response.body.submissions.forEach(submission => {
            expect(submission.problem).toBe(problem.id)
        })
    })

    test('rejects invalid problem ID filter', async () => {
        const response = await request(app)
            .get('/api/submissions?problem=invalid')
            .set('Authorization', `Bearer ${token}`)
            .expect(400)

        expect(response.body.error).toBe('Invalid problem ID')
    })

    test('supports pagination', async () => {
        for (let i = 0; i < 5; i++) {
            await createSubmission()
        }

        const response = await request(app)
            .get('/api/submissions?page=2&limit=2')
            .set('Authorization', `Bearer ${token}`)
            .expect(200)

        expect(response.body.submissions).toHaveLength(2)
        expect(response.body.pagination.currentPage).toBe(2)
        expect(response.body.pagination.totalPages).toBe(3)
        expect(response.body.pagination.totalSubmissions).toBe(5)
        expect(response.body.pagination.hasNextPage).toBe(true)
        expect(response.body.pagination.hasPreviousPage).toBe(true)
    })

    test('rejects invalid pagination parameters', async () => {
        const invalidQueries = [
            '?page=0',
            '?page=-1',
            '?page=1.5',
            '?limit=0',
            '?limit=51',
            '?limit=1.5'
        ]

        for (const query of invalidQueries) {
            const response = await request(app)
                .get(`/api/submissions${query}`)
                .set('Authorization', `Bearer ${token}`)
                .expect(400)

            expect(response.body.error).toBe('Invalid pagination parameters')
        }
    })

    test('sorts submissions oldest first when requested', async () => {
        const first = await createSubmission()
        await new Promise(resolve => setTimeout(resolve, 10))
        const second = await createSubmission()

        const response = await request(app)
            .get('/api/submissions?sort=oldest')
            .set('Authorization', `Bearer ${token}`)
            .expect(200)

        expect(response.body.submissions[0].id).toBe(first.id)
        expect(response.body.submissions[1].id).toBe(second.id)
    })

    test('sorts submissions newest first by default', async () => {
        const first = await createSubmission()
        await new Promise(resolve => setTimeout(resolve, 10))
        const second = await createSubmission()

        const response = await request(app)
            .get('/api/submissions')
            .set('Authorization', `Bearer ${token}`)
            .expect(200)

        expect(response.body.submissions[0].id).toBe(second.id)
        expect(response.body.submissions[1].id).toBe(first.id)
    })

    test('rejects request without authentication', async () => {
        await request(app)
            .get('/api/submissions')
            .expect(401)
    })
})

