const Submission = require('../models/submissionModel')
const TestCase = require('../models/testCaseModel')
const defaultRunSubmission = require('../utils/codeRunner')

const createSubmissionProcessor = ({
    SubmissionModel = Submission,
    TestCaseModel = TestCase,
    runSubmission = defaultRunSubmission
} = {}) => {

    const processSubmission = async job => {
        const submission = await SubmissionModel.findById(
            job.data.submissionId
        )

        if (!submission) {
            throw new Error('Submission not found')
        }

        const testCases = await TestCaseModel.find({
            problem: submission.problem
        })

        if (testCases.length === 0) {
            throw new Error('No test cases found for this problem')
        }

        submission.status = 'Running'
        await submission.save()

        const result = await runSubmission(
            submission.code,
            testCases,
            submission.language
        )

        submission.status = result.status
        submission.failedTestCase = result.failedTestCase ?? null
        submission.actualOutput = result.actualOutput ?? null
        submission.expectedOutput = result.expectedOutput ?? null
        submission.runtime = result.runtime
            ? Math.round(result.runtime)
            : null
        submission.memory = 1024

        await submission.save()
    }

    return processSubmission
}

module.exports = createSubmissionProcessor
