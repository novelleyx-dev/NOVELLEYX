const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

/**
 * NOVELLEYX AUTO-PUSH SCRIPT
 * Automatically stages, commits with a timestamp, and pushes code to the repository.
 */
async function autoPush() {
    const timestamp = new Date().toLocaleString();
    const commitMessage = `Auto-Update: ${timestamp} | Continuous Development Sync`;

    try {
        console.log('📦 Staging changes...');
        await execPromise('git add .');

        console.log(`📝 Committing: "${commitMessage}"`);
        await execPromise(`git commit -m "${commitMessage}"`);

        console.log('🚀 Pushing to repository...');
        await execPromise('git push');

        console.log('✅ NOVELLEYX ecosystem successfully synchronized with GitHub!');
    } catch (error) {
        if (error.stdout && error.stdout.includes('nothing to commit')) {
            console.log('ℹ️ No changes to commit. Ecosystem is up to date.');
        } else {
            console.error('❌ Git Auto-Push Error:', error.message);
        }
    }
}

autoPush();
