const fs = require('fs')
const os = require('os')
const path = require('path')
const { performance } = require('perf_hooks')
const { startContainer, startExecutionContainer, execInContainer, checkOOMKilled, stopContainer, safeStopContainer } = require('./dockerHelper')
const languageRunners = require('./languageRunners')
const normalizeOutput = require('./normalizeOutput')

const runSubmission = async (code, testCases, language) => {
    const runner = languageRunners[language]

    if (!runner) {
        return {
            status: 'Internal Error'
        }
    }

    const tempDir = fs.mkdtempSync(
        path.join(os.tmpdir(), 'crucible-')
    )

    try {
        const sourceDir = path.join(tempDir, 'source')
        const buildDir = path.join(tempDir, 'build')
        const inputDir = path.join(tempDir, 'input')

        fs.mkdirSync(sourceDir)
        fs.mkdirSync(buildDir)
        fs.mkdirSync(inputDir)

        const sourceFile = path.join(sourceDir, runner.sourceFile)

        fs.writeFileSync(sourceFile, code)

        if (runner.compileCommand) {
            let buildContainerId

            try {
                buildContainerId = await startContainer(
                    sourceDir,
                    buildDir,
                    runner.image
                )

                console.log('Compilation container started:', buildContainerId)

                const compileResult = await execInContainer(
                    buildContainerId,
                    runner.compileCommand,
                    10000,
                    '/source'
                )

                if (!compileResult.success) {
                    console.log('Compilation failed:')
                    console.log(compileResult.stderr)

                    if (compileResult.timedOut) {
                        return {
                            status: 'Time Limit Exceeded',
                            runtime: null
                        }
                    }

                    const oomKilled = await checkOOMKilled(buildContainerId)

                    if (oomKilled === true) {
                        return {
                            status: 'Memory Limit Exceeded',
                            runtime: null
                        }
                    }

                    if (
                        oomKilled === null ||
                        [125, 126, 127].includes(compileResult.errorCode)
                    ) {
                        return {
                            status: 'Internal Error',
                            runtime: null
                        }
                    }

                    return {
                        status: 'Compilation Error',
                        runtime: null
                    }
                }

                console.log('Compilation successful!')
            } finally {
                if (buildContainerId) {
                    await safeStopContainer(buildContainerId)
                }
            }
        }

        let totalRuntime = 0

        for (let i = 0; i < testCases.length; i++) {
            const testCase = testCases[i]

            const testInputDir = path.join(inputDir, `test-${i + 1}`)
            const workDir = path.join(tempDir, `work-${i + 1}`)

            fs.mkdirSync(testInputDir)
            fs.mkdirSync(workDir)

            const inputFile = path.join(testInputDir, 'input.txt')

            fs.writeFileSync(inputFile, testCase.input)

            const containerId = await startExecutionContainer(
                sourceDir,
                buildDir,
                testInputDir,
                workDir,
                runner.image
            )

            console.log(`Execution container started for test ${i + 1}:`, containerId)

            try {
                const startTime = performance.now()

                const result = await execInContainer(
                    containerId,
                    `${runner.runCommand} < /input/input.txt`
                )

                const endTime = performance.now()
                const runtime = endTime - startTime

                totalRuntime += runtime

                if (result.outputLimitExceeded) {
                    return {
                        status: 'Output Limit Exceeded',
                        runtime: totalRuntime
                    }
                }

                if (result.timedOut) {
                    console.log('Time Limit Exceeded')

                    return {
                        status: 'Time Limit Exceeded',
                        failedTestCase: i + 1,
                        runtime: totalRuntime
                    }
                }

                if (!result.success) {
                   const oomKilled = await checkOOMKilled(containerId)

                    if (oomKilled === true) {
                        return {
                            status: 'Memory Limit Exceeded',
                            failedTestCase: i + 1,
                            runtime: totalRuntime
                        }
                    }

                    if (oomKilled === null) {
                        return {
                            status: 'Internal Error',
                            failedTestCase: i + 1,
                            runtime: totalRuntime
                        }
                    }

                    console.log('Runtime Error')
                    console.log(result.stderr)

                    return {
                        status: 'Runtime Error',
                        failedTestCase: i + 1,
                        runtime: totalRuntime
                    }
                }

                const actualOutput = normalizeOutput(result.stdout)
                const expectedOutput = normalizeOutput(testCase.expectedOutput)

                if (actualOutput !== expectedOutput) {
                    console.log('Wrong Answer')

                    return {
                        status: 'Wrong Answer',
                        failedTestCase: i + 1,
                        actualOutput,
                        expectedOutput,
                        runtime: totalRuntime
                    }
                }

                console.log('Input:', testCase.input)
                console.log('Output:', result.stdout)
                console.log('Test case passed')
            } finally {
                await safeStopContainer(containerId)
            }
        
        }
        return {
            status: 'Accepted',
            runtime: totalRuntime
        }
    } finally {
        try {
            fs.rmSync(tempDir, {
                recursive: true,
                force: true
            })
            console.log('Cleaned up.')
        } catch (error) {
            console.error('Failed to clean up temporary directory:', error.message)
        }
    }
}

module.exports = runSubmission