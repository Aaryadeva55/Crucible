const languageRunners = {
    cpp: {
        image: 'gcc:latest',
        sourceFile: 'submission.cpp',
        compileCommand: 'g++ /source/submission.cpp -o /build/submission',
        runCommand: '/build/submission'
    },
    python: {
        image: 'python:3.13',
        sourceFile: 'submission.py',
        compileCommand: null,
        runCommand: 'python /source/submission.py'
    },
    java: {
        image: 'eclipse-temurin:21',
        sourceFile: 'Main.java',
        compileCommand: 'javac -d /build /source/Main.java',
        runCommand: 'java -cp /build Main'
    },
    javascript: {
        image: 'node:24',
        sourceFile: 'submission.js',
        compileCommand: null,
        runCommand: 'node /source/submission.js'
    }
}

module.exports = languageRunners