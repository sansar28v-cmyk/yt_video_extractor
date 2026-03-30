const express = require('express');
const router = express.Router();
const ytDlp = require('../utils/yt-dlp');

function isValidYouTubeUrl(url) {
    const regex = /^(https?:\/\/)?(www\.)?(youtube\.com\/(watch\?v=|embed\/|v\/|shorts\/)|youtu\.be\/)[\w-]{11}/;
    return regex.test(url);
}

router.get('/video-info', async (req, res) => {
    const { url } = req.query;

    if (!url) return res.status(400).json({ error: 'URL is required' });
    if (!isValidYouTubeUrl(url)) return res.status(400).json({ error: 'Invalid YouTube URL' });

    try {
        const info = await ytDlp(url, {
            dumpSingleJson: true,
            noWarnings: true,
            noCallHome: true,
            noCheckCertificates: true,
            preferFreeFormats: true,
        });

        if (info.duration > 7200) {
            return res.status(400).json({ error: 'Video too long. Maximum allowed is 2 hours.' });
        }

        res.json({
            title: info.title,
            duration: info.duration,
            thumbnail: info.thumbnail,
            uploader: info.uploader,
            viewCount: info.view_count,
            videoId: info.id,
            uploadDate: info.upload_date,
        });
    } catch (error) {
        console.error('Error fetching video info:', error.message || error);
        
        let msg = error.message || String(error);
        if (msg.includes('ENOENT')) {
             return res.status(500).json({ error: 'yt-dlp executable not found. Please ensure it is installed correctly.' });
        }
        
        // Strip out the exact command line so we don't return sensitive stuff
        if (msg.includes('Command failed with exit code')) {
             const lines = msg.split('\n');
             msg = lines.find(l => l.includes('ERROR:')) || lines[0] || msg;
        }

        res.status(500).json({ error: 'Failed to fetch video info: ' + msg });
    }
});

module.exports = router;
module.exports.isValidYouTubeUrl = isValidYouTubeUrl;
