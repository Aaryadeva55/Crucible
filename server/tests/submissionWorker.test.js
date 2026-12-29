const User = require('../models/userModel')
const Problem = require('../models/problemModel')
const Submission = require('../models/submissionModel')
const TestCase = require('../models/testCaseModel')
const createSubmissionProcessor = require('../workers/submissionProcessor')
const bcrypt = require('bcrypt')

describe('Submission processor', () => {
    let user
    let problem
    let submission
    let fakeRunSubmission
    let processSubmission

    beforeEach(async () => {
        const passwordHash = await bcrypt.hash('password123', 10)

        user = await new User({
            username: 'testuser',
            email: 'test@example.com',
            passwordHash
        }).save()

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

        submission = await new Submission({
            user: user.id,
            problem: problem.id,
            language: 'cpp',
            code: 'int main() { return 0; }'
        }).save()

        await new TestCase({
            problem: problem.id,
            input: '2 7 9',
            expectedOutput: '2 7'
        }).save()

        fakeRunSubmission = vi.fn().mockResolvedValue({
            status: 'Accepted',
            runtime: 25.6
        })

        processSubmission = createSubmissionProcessor({
            runSubmission: fakeRunSubmission
        })
    })

    it('successfully processes an accepted submission', async () => {
        await processSubmission({
            data: { submissionId: submission.id }
        })

        const updatedSubmission = await Submission.findById(submission.id)

        expect(updatedSubmission.status).toBe('Accepted')
        expect(updatedSubmission.runtime).toBe(26)
        expect(updatedSubmission.memory).toBe(1024)
        expect(updatedSubmission.failedTestCase).toBeNull()
        expect(updatedSubmission.actualOutput).toBeNull()
        expect(updatedSubmission.expectedOutput).toBeNull()
    })

    it('passes the correct code, test cases and language to the runner', async () => {
        await processSubmission({
            data: { submissionId: submission.id }
        })

        expect(fakeRunSubmission).toHaveBeenCalledTimes(1)

        const [code, testCases, language] = fakeRunSubmission.mock.calls[0]

        expect(code).toBe(submission.code)
        expect(language).toBe('cpp')
        expect(testCases).toHaveLength(1)
        expect(testCases[0].input).toBe('2 7 9')
        expect(testCases[0].expectedOutput).toBe('2 7')
    })

    it('changes status to Running before executing the code', async () => {
        fakeRunSubmission.mockImplementation(async () => {
            const currentSubmission = await Submission.findById(submission.id)

            expect(currentSubmission.status).toBe('Running')

            return {
                status: 'Accepted',
                runtime: 20
            }
        })

        await processSubmission({
            data: { submissionId: submission.id }
        })

        const updatedSubmission = await Submission.findById(submission.id)

        expect(updatedSubmission.status).toBe('Accepted')
    })

    it.each([
        {
            status: 'Wrong Answer',
            failedTestCase: 2,
            actualOutput: '5',
            expectedOutput: '6',
            runtime: 30.4
        },
        {
            status: 'Compilation Error',
            failedTestCase: undefined,
            actualOutput: undefined,
            expectedOutput: undefined,
            runtime: null
        },
        {
            status: 'Runtime Error',
            failedTestCase: 1,
            actualOutput: undefined,
            expectedOutput: undefined,
            runtime: 15.7
        },
        {
            status: 'Time Limit Exceeded',
            failedTestCase: 1,
            actualOutput: undefined,
            expectedOutput: undefined,
            runtime: 2000
        },
        {
            status: 'Memory Limit Exceeded',
            failedTestCase: 1,
            actualOutput: undefined,
            expectedOutput: undefined,
            runtime: 50
        },
        {
            status: 'Output Limit Exceeded',
            failedTestCase: undefined,
            actualOutput: undefined,
            expectedOutput: undefined,
            runtime: 40
        },
        {
            status: 'Internal Error',
            failedTestCase: undefined,
            actualOutput: undefined,
            expectedOutput: undefined,
            runtime: null
        }
    ])('persists the $status result', async ({
        status,
        failedTestCase,
        actualOutput,
        expectedOutput,
        runtime
    }) => {
        fakeRunSubmission.mockResolvedValue({
            status,
            failedTestCase,
            actualOutput,
            expectedOutput,
            runtime
        })

        await processSubmission({
            data: { submissionId: submission.id }
        })

        const updatedSubmission = await Submission.findById(submission.id)

        expect(updatedSubmission.status).toBe(status)
        expect(updatedSubmission.failedTestCase ?? null).toBe(failedTestCase ?? null)
        expect(updatedSubmission.actualOutput ?? null).toBe(actualOutput ?? null)
        expect(updatedSubmission.expectedOutput ?? null).toBe(expectedOutput ?? null)
        expect(updatedSubmission.runtime).toBe(
            runtime ? Math.round(runtime) : null
        )
        expect(updatedSubmission.memory).toBe(1024)
    })

    it('throws an error when the submission does not exist', async () => {
        const nonexistentId = new Submission().id

        await expect(
            processSubmission({
                data: { submissionId: nonexistentId }
            })
        ).rejects.toThrow('Submission not found')

        expect(fakeRunSubmission).not.toHaveBeenCalled()
    })

    it('propagates unexpected runner errors', async () => {
        fakeRunSubmission.mockRejectedValue(
            new Error('Docker daemon unavailable')
        )

        await expect(
            processSubmission({
                data: { submissionId: submission.id }
            })
        ).rejects.toThrow('Docker daemon unavailable')

        const updatedSubmission = await Submission.findById(submission.id)

        expect(updatedSubmission.status).toBe('Running')
    })

    it('passes an empty test case array to the runner when no test cases exist', async () => {
        await TestCase.deleteMany({ problem: problem.id })

        await expect(
            processSubmission({
                data: { submissionId: submission.id }
            })
        ).rejects.toThrow('No test cases found for this problem')

        expect(fakeRunSubmission).not.toHaveBeenCalled()

        const updatedSubmission = await Submission.findById(submission.id)

        expect(updatedSubmission.status).toBe('Pending')
    })
})
