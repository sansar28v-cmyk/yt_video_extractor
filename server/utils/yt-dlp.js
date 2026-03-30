const { spawn, execFile } = require('child_process');
const path = require('path');
const os = require('os');
const isWin = process.platform === 'win32';
const binName = isWin ? 'yt-dlp.exe' : 'yt-dlp';
const binPath = path.join(__dirname, '..', 'bin', binName);

function parseArgs(options = {}) {
    const args = [];
    for (const [key, value] of Object.entries(options)) {
        if (value === false) continue;
        const flag = '--' + key.replace(/[A-Z]/g, m => '-' + m.toLowerCase());
        args.push(flag);
        if (value !== true) {
            args.push(String(value));
        }
    }
    return args;
}

const ytDlp = (url, options = {}) => {
    return new Promise((resolve, reject) => {
        const args = parseArgs(options);
        // url is sometimes not strictly required if using generic flags but mostly is
        if (url) args.unshift(url);

        execFile(binPath, args, { maxBuffer: 1024 * 1024 * 10 }, (error, stdout, stderr) => {
            if (error) {
                return reject(new Error(`Command failed with exit code ${error.code}: ${stderr || error.message}`));
            }
            try {
                const outTxt = stdout.trim();
                if (outTxt.startsWith('{') || outTxt.startsWith('[')) {
                    resolve(JSON.parse(outTxt));
                } else {
                    resolve(outTxt);
                }
            } catch (err) {
                reject(err);
            }
        });
    });
};

ytDlp.exec = (url, options = {}, spawnOpts = {}) => {
    const args = parseArgs(options);
    if (url) args.unshift(url);
    return spawn(binPath, args, spawnOpts);
};

module.exports = ytDlp;
