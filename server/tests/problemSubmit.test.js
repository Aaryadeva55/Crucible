const request = require('supertest')
const app = require('../app')
const User = require('../models/userModel')
const Problem = require('../models/problemModel')
const Submission = require('../models/submissionModel')
const submissionQueue = require('../queues/submissionQueue')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const config = require('../config/config')

describe('Problem submission', () => {
    let user
    let token
    let problem

    beforeEach(async () => {
        vi.clearAllMocks()

        vi.spyOn(submissionQueue, 'add').mockResolvedValue({})

        submissionQueue.add.mockResolvedValue({})

        const passwordHash = await bcrypt.hash('password123', 10)

        user = await new User({
            username: 'testuser',
            email: 'test@example.com',
            passwordHash
        }).save()

        token = jwt.sign({ id: user.id }, config.SECRET)

        problem = await new Problem({
            title: 'Two Sum',
            difficulty: 'Easy',
            statement: 'Find two numbers that add up to the target.',
            constraints: ['2 <= nums.length <= 1000'],
            examples: [{
                input: '[2, 7, 11, 15], target = 9',
                output: '[0, 1]',
                explanation: '2 + 7 = 9'
            }],
            createdBy: user.id,
            isPublished: true
        }).save()
    })

    const submitRequest = (slug, body, authToken = token) => {
        let req = request(app)
            .post(`/api/problems/${slug}/submit`)

        if (authToken) {
            req = req.set('Authorization', `Bearer ${authToken}`)
        }

        return req.send(body)
    }

    it('successfully creates a submission and queues it', async () => {
        const response = await submitRequest(problem.slug, {
            language: 'cpp',
            code: '#include <iostream>\nint main() { return 0; }'
        })

        expect(response.status).toBe(201)
        expect(response.body.status).toBe('Pending')
        expect(response.body.language).toBe('cpp')
        expect(response.body.code).toContain('int main')

        const savedSubmission = await Submission.findById(response.body.id)

        expect(savedSubmission).not.toBeNull()
        expect(savedSubmission.user.toString()).toBe(user.id)
        expect(savedSubmission.problem.toString()).toBe(problem.id)
        expect(savedSubmission.status).toBe('Pending')

        expect(submissionQueue.add).toHaveBeenCalledTimes(1)
        expect(submissionQueue.add).toHaveBeenCalledWith(
            'process-submission',
            { submissionId: response.body.id }
        )

        const jobData = submissionQueue.add.mock.calls[0][1]
        expect(Object.keys(jobData)).toEqual(['submissionId'])
    })

    it('rejects submission for an unpublished problem', async () => {
        problem.isPublished = false
        await problem.save()

        const response = await submitRequest(problem.slug, {
            language: 'cpp',
            code: 'int main() { return 0; }'
        })

        expect(response.status).toBe(403)
        expect(response.body.error).toBe(
            'Cannot make a submission for an unpublished problem'
        )

        expect(submissionQueue.add).not.toHaveBeenCalled()
        expect(await Submission.countDocuments()).toBe(0)
    })

    it('returns 404 for a nonexistent problem', async () => {
        const response = await submitRequest('nonexistent-problem', {
            language: 'cpp',
            code: 'int main() { return 0; }'
        })

        expect(response.status).toBe(404)
        expect(response.body.error).toBe('Problem not found')

        expect(submissionQueue.add).not.toHaveBeenCalled()
    })

    it('rejects an unsupported language', async () => {
        const response = await submitRequest(problem.slug, {
            language: 'rust',
            code: 'fn main() {}'
        })

        expect(response.status).toBe(400)
        expect(await Submission.countDocuments()).toBe(0)
        expect(submissionQueue.add).not.toHaveBeenCalled()
    })

    it('rejects empty code', async () => {
        const response = await submitRequest(problem.slug, {
            language: 'cpp',
            code: '   '
        })

        expect(response.status).toBe(400)
        expect(await Submission.countDocuments()).toBe(0)
        expect(submissionQueue.add).not.toHaveBeenCalled()
    })

    it('rejects missing code', async () => {
        const response = await submitRequest(problem.slug, {
            language: 'cpp'
        })

        expect(response.status).toBe(400)
        expect(await Submission.countDocuments()).toBe(0)
        expect(submissionQueue.add).not.toHaveBeenCalled()
    })

    it('rejects code exceeding 100 KB', async () => {
        const largeCode = 'a'.repeat(100 * 1024 + 1)

        const response = await submitRequest(problem.slug, {
            language: 'cpp',
            code: largeCode
        })

        expect(response.status).toBe(413)
        expect(response.body.error).toBe('Request body too large')

        expect(await Submission.countDocuments()).toBe(0)
        expect(submissionQueue.add).not.toHaveBeenCalled()
    })

    it('rejects requests without authentication', async () => {
        const response = await submitRequest(
            problem.slug,
            {
                language: 'cpp',
                code: 'int main() { return 0; }'
            },
            null
        )

        expect(response.status).toBe(401)
        expect(await Submission.countDocuments()).toBe(0)
        expect(submissionQueue.add).not.toHaveBeenCalled()
    })

    it('returns 503 if queueing fails but keeps the submission', async () => {
        submissionQueue.add.mockRejectedValue(
            new Error('Redis connection failed')
        )

        const response = await submitRequest(problem.slug, {
            language: 'cpp',
            code: 'int main() { return 0; }'
        })

        expect(response.status).toBe(503)
        expect(response.body.error).toBe(
            'Submission saved but could not be queued. Please retry later.'
        )

        expect(response.body.submissionId).toBeDefined()

        const savedSubmission = await Submission.findById(
            response.body.submissionId
        )

        expect(savedSubmission).not.toBeNull()
        expect(savedSubmission.status).toBe('Pending')
    })
})