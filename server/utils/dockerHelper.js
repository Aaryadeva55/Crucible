const { exec, execFile } = require('child_process')

const startContainer = (sourceDir, buildDir, image) => {
    return new Promise((resolve, reject) => {
        execFile(
            'docker',
            [
                'run',
                '-d',
                '--rm',
                '--network', 'none',
                '--cap-drop', 'ALL',
                '--security-opt', 'no-new-privileges',
                '--user', '1000:1000',
                '--read-only',
                '--tmpfs', '/tmp:rw,noexec,nosuid,size=16m',
                '--memory=128m',
                '--memory-swap=128m',
                '--cpus=1',
                '--pids-limit=64',
                '-v', `${sourceDir}:/source:ro`,
                '-v', `${buildDir}:/build`,
                image,
                'sleep', '300'
            ],
            (error, stdout, stderr) => {
                if (error) {
                    reject(new Error(stderr || error.message))
                    return
                }

                resolve(stdout.trim())
            }
        )
    })
}

const startExecutionContainer = (
    sourceDir,
    buildDir,
    inputDir,
    workDir,
    image
) => {
    return new Promise((resolve, reject) => {
        execFile(
            'docker',
            [
                'run',
                '-d',
                '--rm',
                '--network', 'none',
                '--cap-drop', 'ALL',
                '--security-opt', 'no-new-privileges',
                '--user', '1000:1000',
                '--read-only',
                '--tmpfs', '/tmp:rw,noexec,nosuid,size=16m',
                '--memory=128m',
                '--memory-swap=128m',
                '--cpus=1',
                '--pids-limit=64',
                '-v', `${sourceDir}:/source:ro`,
                '-v', `${buildDir}:/build:ro`,
                '-v', `${inputDir}:/input:ro`,
                '-v', `${workDir}:/work`,
                image,
                'sleep', '300'
            ],
            (error, stdout, stderr) => {
                if (error) {
                    reject(new Error(stderr || error.message))
                    return
                }

                resolve(stdout.trim())
            }
        )
    })
}

const execInContainer = (
    containerId,
    command,
    timeout = 2000,
    workingDirectory = '/work'
) => {
    return new Promise((resolve) => {
        execFile(
            'docker',
            [
                'exec',
                '-w', workingDirectory,
                containerId,
                'sh',
                '-c',
                command
            ],
            { 
                timeout,
                maxBuffer: 1024 * 1024 
            },
            (error, stdout, stderr) => {
                if (error) {
                    resolve({
                        success: false,
                        stdout,
                        stderr,
                        timedOut: error.killed && error.code === null,
                        outputLimitExceeded: error.code === 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER',
                        errorCode: error.code,
                        signal: error.signal,
                        errorMessage: error.message
                    })
                    return
                }

                resolve({
                    success: true,
                    stdout,
                    stderr,
                    timedOut: false
                })
            }
        )
    })
}

const checkOOMKilled = (containerId) => {
    return new Promise((resolve) => {
        execFile(
            'docker',
            [
                'inspect',
                containerId,
                '--format',
                '{{.State.OOMKilled}}'
            ],
            (error, stdout) => {
                if (error) {
                    resolve(null)
                    return
                }

                resolve(stdout.trim() === 'true')
            }
        )
    })
}

const stopContainer = (containerId) => {
    return new Promise((resolve, reject) => {
        execFile(
            'docker',
            ['rm', '-f', containerId],
            (error, stdout, stderr) => {
                if (error) {
                    reject(new Error(stderr || error.message))
                    return
                }

                resolve()
            }
        )
    })
}

const safeStopContainer = async (containerId) => {
    try {
        await stopContainer(containerId)
    } catch (error) {
        console.error(
            `Failed to stop container ${containerId}:`,
            error.message
        )
    }
}

module.exports = { startContainer, startExecutionContainer, execInContainer, stopContainer, checkOOMKilled, safeStopContainer }