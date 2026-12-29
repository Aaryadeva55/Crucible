const request = require('supertest')
const jwt = require('jsonwebtoken')
const app = require('../app')
const User = require('../models/userModel')
const Problem = require('../models/problemModel')
const config = require('../config/config')
const TestCase = require('../models/testCaseModel')

let token
let user

beforeEach(async () => {
    user = await User.create({
        username: 'testuser',
        email: 'test@example.com',
        passwordHash: 'hashedpassword'
    })

    token = jwt.sign({ id: user.id }, config.SECRET)
})

describe('Problem creation', () => {
    test('successfully creates a problem', async () => {
        const problemData = {
            title: 'Two Sum',
            difficulty: 'Easy',
            statement: 'Find two numbers that add up to the target.',
            constraints: ['2 <= nums.length <= 1000'],
            examples: [
                {
                    input: 'nums = [2,7,11,15], target = 9',
                    output: '[0,1]',
                    explanation: 'nums[0] + nums[1] = 9'
                }
            ],
            tags: ['Arrays', 'Hash Table']
        }

        const response = await request(app)
            .post('/api/problems')
            .set('Authorization', `Bearer ${token}`)
            .send(problemData)
            .expect(201)

        expect(response.body.title).toBe('Two Sum')
        expect(response.body.slug).toBe('two-sum')
        expect(response.body.difficulty).toBe('Easy')
        expect(response.body.isPublished).toBe(false)
        expect(response.body.createdBy).toBe(user.id)

        const problemInDB = await Problem.findById(response.body.id)

        expect(problemInDB).not.toBeNull()
        expect(problemInDB.createdBy.toString()).toBe(user.id)
    })

    test('ignores createdBy supplied in request body', async () => {
        const anotherUser = await User.create({
            username: 'anotheruser',
            email: 'another@example.com',
            passwordHash: 'hashedpassword'
        })

        const response = await request(app)
            .post('/api/problems')
            .set('Authorization', `Bearer ${token}`)
            .send({
                title: 'Reverse String',
                difficulty: 'Easy',
                statement: 'Reverse a given string.',
                constraints: ['1 <= string.length <= 1000'],
                examples: [
                    {
                        input: '"hello"',
                        output: '"olleh"',
                        explanation: 'The string is reversed.'
                    }
                ],
                createdBy: anotherUser.id
            })
            .expect(201)

        expect(response.body.createdBy).toBe(user.id)

        const problemInDB = await Problem.findById(response.body.id)
        expect(problemInDB.createdBy.toString()).toBe(user.id)
    })

    test('rejects problem creation without an authentication token', async () => {
        const response = await request(app)
            .post('/api/problems')
            .send({
                title: 'Palindrome',
                difficulty: 'Easy',
                statement: 'Check whether a string is a palindrome.',
                constraints: ['1 <= string.length <= 1000'],
                examples: [
                    {
                        input: '"madam"',
                        output: 'true',
                        explanation: 'The string reads the same forwards and backwards.'
                    }
                ]
            })
            .expect(401)

        expect(response.body.error).toBe('Authentication token missing')
    })

    test('rejects problem with invalid difficulty', async () => {
        const response = await request(app)
            .post('/api/problems')
            .set('Authorization', `Bearer ${token}`)
            .send({
                title: 'Test Problem',
                difficulty: 'Extreme',
                statement: 'A test problem.',
                constraints: ['1 <= n <= 100'],
                examples: [
                    {
                        input: '5',
                        output: '5',
                        explanation: 'Example explanation.'
                    }
                ]
            })
            .expect(400)

        expect(response.body.error).toBeDefined()

        const problemInDB = await Problem.findOne({ title: 'Test Problem' })
        expect(problemInDB).toBeNull()
    })

    test('rejects problem with missing required fields', async () => {
        const response = await request(app)
            .post('/api/problems')
            .set('Authorization', `Bearer ${token}`)
            .send({
                title: 'Incomplete Problem'
            })
            .expect(400)

        expect(response.body.error).toBeDefined()
        expect(await Problem.findOne({ title: 'Incomplete Problem' })).toBeNull()
    })
})

describe('Fetching problems', () => {
    let problem

    beforeEach(async () => {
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

    test('fetches all published problems', async () => {
        await Problem.create({
            title: 'Unpublished Problem',
            difficulty: 'Medium',
            statement: 'Not available publicly.',
            constraints: ['1 <= n <= 100'],
            examples: [{
                input: '1',
                output: '1',
                explanation: 'Example.'
            }],
            createdBy: user.id,
            isPublished: false
        })

        const response = await request(app)
            .get('/api/problems')
            .expect(200)

        expect(response.body).toHaveLength(1)
        expect(response.body[0].title).toBe('Two Sum')
        expect(response.body[0].createdBy.username).toBe('testuser')
    })

    test('fetches a problem using its slug', async () => {
        const response = await request(app)
            .get(`/api/problems/${problem.slug}`)
            .expect(200)

        expect(response.body.title).toBe('Two Sum')
        expect(response.body.slug).toBe('two-sum')
        expect(response.body.createdBy.username).toBe('testuser')
    })

    test('returns 404 for nonexistent problem', async () => {
        const response = await request(app)
            .get('/api/problems/nonexistent-problem')
            .expect(404)

        expect(response.body.error).toBe('Problem not found')
    })

    test('fetches published problem without authentication', async () => {
        const response = await request(app)
            .get(`/api/problems/${problem.slug}`)
            .expect(200)

        expect(response.body.slug).toBe(problem.slug)
    })

    test('returns 401 when an invalid token is supplied on a published problem', async () => {
        const response = await request(app)
            .get(`/api/problems/${problem.slug}`)
            .set('Authorization', 'Bearer invalid-token')
            .expect(401)

        expect(response.body.error).toBe('Invalid token')
    })

    describe('Unpublished problem access', () => {
        let draftProblem
        let otherToken
        let adminToken

        beforeEach(async () => {
            draftProblem = await Problem.create({
                title: 'Secret Draft',
                difficulty: 'Hard',
                statement: 'Hidden problem statement.',
                constraints: ['1 <= n <= 100'],
                examples: [{
                    input: '1',
                    output: '1',
                    explanation: 'Draft explanation.'
                }],
                createdBy: user.id,
                isPublished: false
            })

            const otherUser = await User.create({
                username: 'otheruser',
                email: 'other@example.com',
                passwordHash: 'hashedpassword'
            })
            otherToken = jwt.sign({ id: otherUser.id }, config.SECRET)

            const admin = await User.create({
                username: 'adminuser',
                email: 'admin@example.com',
                passwordHash: 'hashedpassword',
                role: 'admin'
            })
            adminToken = jwt.sign({ id: admin.id }, config.SECRET)
        })

        test('returns 404 for unauthenticated user accessing unpublished problem', async () => {
            const response = await request(app)
                .get(`/api/problems/${draftProblem.slug}`)
                .expect(404)

            expect(response.body.error).toBe('Problem not found')
        })

        test('returns 401 when an expired token is supplied for unpublished problem', async () => {
            const expiredToken = jwt.sign({ id: user.id }, config.SECRET, { expiresIn: '-1s' })

            const response = await request(app)
                .get(`/api/problems/${draftProblem.slug}`)
                .set('Authorization', `Bearer ${expiredToken}`)
                .expect(401)

            expect(response.body.error).toBe('Token expired')
        })

        test('returns 404 when another normal user accesses unpublished problem', async () => {
            const response = await request(app)
                .get(`/api/problems/${draftProblem.slug}`)
                .set('Authorization', `Bearer ${otherToken}`)
                .expect(404)

            expect(response.body.error).toBe('Problem not found')
        })

        test('allows creator to fetch their unpublished problem', async () => {
            const response = await request(app)
                .get(`/api/problems/${draftProblem.slug}`)
                .set('Authorization', `Bearer ${token}`)
                .expect(200)

            expect(response.body.title).toBe('Secret Draft')
            expect(response.body.isPublished).toBe(false)
        })

        test('allows admin to fetch an unpublished problem', async () => {
            const response = await request(app)
                .get(`/api/problems/${draftProblem.slug}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(200)

            expect(response.body.title).toBe('Secret Draft')
            expect(response.body.isPublished).toBe(false)
        })
    })

    describe('Fetching authenticated user problems (/mine)', () => {
        test('returns all published and unpublished problems created by authenticated user', async () => {
            await Problem.create({
                title: 'My Draft',
                difficulty: 'Medium',
                statement: 'My unpublished problem.',
                constraints: ['1 <= n <= 100'],
                examples: [{
                    input: '1',
                    output: '1',
                    explanation: 'Example.'
                }],
                createdBy: user.id,
                isPublished: false
            })

            const otherUser = await User.create({
                username: 'otheruser',
                email: 'other@example.com',
                passwordHash: 'hashedpassword'
            })

            await Problem.create({
                title: 'Other User Problem',
                difficulty: 'Easy',
                statement: 'Belongs to someone else.',
                constraints: ['1 <= n <= 100'],
                examples: [{
                    input: '1',
                    output: '1',
                    explanation: 'Example.'
                }],
                createdBy: otherUser.id,
                isPublished: true
            })

            const response = await request(app)
                .get('/api/problems/mine')
                .set('Authorization', `Bearer ${token}`)
                .expect(200)

            expect(response.body).toHaveLength(2)
            const titles = response.body.map(p => p.title)
            expect(titles).toContain('Two Sum')
            expect(titles).toContain('My Draft')
            expect(titles).not.toContain('Other User Problem')
            expect(response.body[0].createdBy.username).toBe('testuser')
        })

        test('returns empty array when user has created no problems', async () => {
            const otherUser = await User.create({
                username: 'emptyuser',
                email: 'empty@example.com',
                passwordHash: 'hashedpassword'
            })
            const otherToken = jwt.sign({ id: otherUser.id }, config.SECRET)

            const response = await request(app)
                .get('/api/problems/mine')
                .set('Authorization', `Bearer ${otherToken}`)
                .expect(200)

            expect(response.body).toEqual([])
        })

        test('rejects unauthenticated access to /mine', async () => {
            const response = await request(app)
                .get('/api/problems/mine')
                .expect(401)

            expect(response.body.error).toBe('Authentication token missing')
        })
    })
})

describe('Problem updates', () => {
    let problem

    beforeEach(async () => {
        problem = await Problem.create({
            title: 'Two Sum',
            difficulty: 'Easy',
            statement: 'Find two numbers.',
            constraints: ['2 <= n <= 1000'],
            examples: [{
                input: '2, 7',
                output: '9',
                explanation: 'Two numbers add up to 9.'
            }],
            createdBy: user.id
        })
    })

    test('creator successfully updates an unpublished problem', async () => {
        const response = await request(app)
            .patch(`/api/problems/${problem.slug}`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                title: 'Two Sum Updated',
                difficulty: 'Medium'
            })
            .expect(200)

        expect(response.body.title).toBe('Two Sum Updated')
        expect(response.body.slug).toBe('two-sum-updated')
        expect(response.body.difficulty).toBe('Medium')
    })

    test('rejects update from another user', async () => {
        const anotherUser = await User.create({
            username: 'anotheruser',
            email: 'another@example.com',
            passwordHash: 'hashedpassword'
        })

        const anotherToken = jwt.sign(
            { id: anotherUser.id },
            config.SECRET
        )

        await request(app)
            .patch(`/api/problems/${problem.slug}`)
            .set('Authorization', `Bearer ${anotherToken}`)
            .send({ title: 'Modified Title' })
            .expect(403)
    })

    test('rejects updates to published problems', async () => {
        problem.isPublished = true
        await problem.save()

        const response = await request(app)
            .patch(`/api/problems/${problem.slug}`)
            .set('Authorization', `Bearer ${token}`)
            .send({ title: 'Modified Title' })
            .expect(403)

        expect(response.body.error).toBe('Published problems cannot be modified')
    })

    test('returns 404 when updating nonexistent problem', async () => {
        await request(app)
            .patch('/api/problems/nonexistent')
            .set('Authorization', `Bearer ${token}`)
            .send({ title: 'Modified Title' })
            .expect(404)
    })
})

describe('Problem deletion', () => {
    let problem

    beforeEach(async () => {
        problem = await Problem.create({
            title: 'Delete Me',
            difficulty: 'Easy',
            statement: 'A temporary problem.',
            constraints: ['1 <= n <= 100'],
            examples: [{
                input: '1',
                output: '1',
                explanation: 'Example.'
            }],
            createdBy: user.id
        })
    })

    test('creator successfully deletes unpublished problem', async () => {
        await request(app)
            .delete(`/api/problems/${problem.slug}`)
            .set('Authorization', `Bearer ${token}`)
            .expect(204)

        expect(await Problem.findById(problem.id)).toBeNull()
    })

    test('rejects deletion by another user', async () => {
        const anotherUser = await User.create({
            username: 'anotheruser',
            email: 'another@example.com',
            passwordHash: 'hashedpassword'
        })

        const anotherToken = jwt.sign(
            { id: anotherUser.id },
            config.SECRET
        )

        await request(app)
            .delete(`/api/problems/${problem.slug}`)
            .set('Authorization', `Bearer ${anotherToken}`)
            .expect(403)

        expect(await Problem.findById(problem.id)).not.toBeNull()
    })

    test('rejects deletion of published problems', async () => {
        problem.isPublished = true
        await problem.save()

        await request(app)
            .delete(`/api/problems/${problem.slug}`)
            .set('Authorization', `Bearer ${token}`)
            .expect(403)

        expect(await Problem.findById(problem.id)).not.toBeNull()
    })

    test('returns 404 when deleting nonexistent problem', async () => {
        await request(app)
            .delete('/api/problems/nonexistent')
            .set('Authorization', `Bearer ${token}`)
            .expect(404)
    })
})

describe('Problem publishing', () => {
    let problem
    let adminToken

    beforeEach(async () => {
        const admin = await User.create({
            username: 'adminuser',
            email: 'admin@example.com',
            passwordHash: 'hashedpassword',
            role: 'admin'
        })

        adminToken = jwt.sign({ id: admin.id }, config.SECRET)

        problem = await Problem.create({
            title: 'Publish Me',
            difficulty: 'Easy',
            statement: 'A problem to publish.',
            constraints: ['1 <= n <= 100'],
            examples: [{
                input: '1',
                output: '1',
                explanation: 'Example.'
            }],
            createdBy: user.id
        })
    })

    test('admin successfully publishes a problem', async () => {
        await TestCase.create({
            problem: problem.id,
            input: '2 3',
            expectedOutput: '5'
        })

        const response = await request(app)
            .patch(`/api/problems/${problem.slug}/publish`)
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200)

        expect(response.body.isPublished).toBe(true)
    })

    test('returns 409 when publishing a problem without test cases', async () => {
        const response = await request(app)
            .patch(`/api/problems/${problem.slug}/publish`)
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(409)

        expect(response.body.error).toBe('Cannot publish a problem without test cases')
    })

    test('admin successfully unpublishes a problem', async () => {
        problem.isPublished = true
        await problem.save()

        const response = await request(app)
            .patch(`/api/problems/${problem.slug}/unpublish`)
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200)

        expect(response.body.isPublished).toBe(false)
    })

    test('normal user cannot publish a problem', async () => {
        await request(app)
            .patch(`/api/problems/${problem.slug}/publish`)
            .set('Authorization', `Bearer ${token}`)
            .expect(403)
    })

    test('normal user cannot unpublish a problem', async () => {
        await request(app)
            .patch(`/api/problems/${problem.slug}/unpublish`)
            .set('Authorization', `Bearer ${token}`)
            .expect(403)
    })

    test('returns 404 when publishing nonexistent problem', async () => {
        await request(app)
            .patch('/api/problems/nonexistent/publish')
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(404)
    })

    test('returns 404 when unpublishing nonexistent problem', async () => {
        await request(app)
            .patch('/api/problems/nonexistent/unpublish')
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(404)
    })
})