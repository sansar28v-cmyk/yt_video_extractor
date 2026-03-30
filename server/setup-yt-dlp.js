const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const isWin = process.platform === 'win32';
const binName = isWin ? 'yt-dlp.exe' : 'yt-dlp';

// The default directory where yt-dlp-exec looks for the binary is node_modules/yt-dlp-exec/bin
const binDir = path.join(__dirname, 'node_modules', 'yt-dlp-exec', 'bin');
const binPath = path.join(binDir, binName);

if (!fs.existsSync(binDir)) {
    fs.mkdirSync(binDir, { recursive: true });
}

try {
    if (!fs.existsSync(binPath)) {
        console.log(`[setup] Downloading yt-dlp from GitHub releases...`);
        const url = `https://github.com/yt-dlp/yt-dlp/releases/latest/download/${binName}`;
        execSync(`curl -L -o "${binPath}" "${url}"`, { stdio: 'inherit' });
    }
    
    // Ensure executable permissions on Unix systems
    if (!isWin) {
        fs.chmodSync(binPath, '755');
    }
    console.log(`[setup] yt-dlp is ready at ${binPath}`);
} catch (error) {
    console.error(`[setup] Failed to process yt-dlp binary:`, error.message);
}
