// Servidor proxy simple para evitar problemas de CORS
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Ruta para servir archivos estáticos
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Endpoint proxy para Instagram
app.get('/api/instagram-proxy', async (req, res) => {
    try {
        const { url } = req.query;
        
        if (!url) {
            return res.status(400).json({ error: 'URL parameter is required' });
        }

        // Validar que sea una URL de Instagram
        const instagramRegex = /^https?:\/\/(www\.)?instagram\.com\/(p|reel|tv)\/[A-Za-z0-9_-]+\/?/;
        if (!instagramRegex.test(url)) {
            return res.status(400).json({ error: 'Invalid Instagram URL' });
        }

        console.log(`Fetching Instagram URL: ${url}`);

        // Headers para simular un navegador real
        const headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
            'Accept-Language': 'en-US,en;q=0.9,es;q=0.8',
            'Accept-Encoding': 'gzip, deflate, br',
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache',
            'Sec-Ch-Ua': '"Not_A Brand";v="8", "Chromium";v="120", "Google Chrome";v="120"',
            'Sec-Ch-Ua-Mobile': '?0',
            'Sec-Ch-Ua-Platform': '"Windows"',
            'Sec-Fetch-Dest': 'document',
            'Sec-Fetch-Mode': 'navigate',
            'Sec-Fetch-Site': 'none',
            'Sec-Fetch-User': '?1',
            'Upgrade-Insecure-Requests': '1',
        };

        const response = await fetch(url, { 
            headers,
            timeout: 10000 // 10 segundos de timeout
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const html = await response.text();
        
        // Extraer la imagen thumbnail del HTML
        const thumbnailUrl = extractThumbnailFromHtml(html);
        
        if (thumbnailUrl) {
            res.json({ 
                success: true, 
                thumbnailUrl: thumbnailUrl,
                originalUrl: url 
            });
        } else {
            res.status(404).json({ 
                error: 'No se pudo encontrar la imagen thumbnail en la página',
                success: false 
            });
        }

    } catch (error) {
        console.error('Error in proxy:', error);
        res.status(500).json({ 
            error: `Error al obtener la página de Instagram: ${error.message}`,
            success: false 
        });
    }
});

// Función para extraer thumbnail del HTML
function extractThumbnailFromHtml(html) {
    // Patrones para buscar la imagen thumbnail
    const patterns = [
        // Meta property og:image
        /<meta\s+property="og:image"\s+content="([^"]+)"/i,
        // Meta name twitter:image
        /<meta\s+name="twitter:image"\s+content="([^"]+)"/i,
        // Instagram specific JSON patterns
        /"display_url":\s*"([^"]+)"/i,
        /"thumbnail_src":\s*"([^"]+)"/i,
        /"src":\s*"([^"]*scontent[^"]*\.jpg[^"]*)"/i,
        // Img tags con src que contengan scontent
        /<img[^>]+src="([^"]*scontent[^"]*\.jpg[^"]*)"/i,
        /<img[^>]+src="([^"]*cdninstagram[^"]*\.jpg[^"]*)"/i,
        // JSON-LD structured data
        /"image":\s*"([^"]+\.jpg[^"]*)"/i,
        // Instagram media URLs
        /"url":\s*"([^"]*scontent[^"]*\.jpg[^"]*)"/i,
        // Additional patterns for Instagram media
        /"media_url":\s*"([^"]+)"/i,
        /"preview_url":\s*"([^"]+)"/i
    ];

    console.log('Analyzing HTML content for thumbnail patterns...');

    for (let i = 0; i < patterns.length; i++) {
        const pattern = patterns[i];
        const match = html.match(pattern);
        if (match && match[1]) {
            let imageUrl = match[1];
            console.log(`Found potential image URL with pattern ${i + 1}: ${imageUrl.substring(0, 100)}...`);
            
            // Decodificar entidades HTML
            imageUrl = imageUrl.replace(/&amp;/g, '&');
            imageUrl = imageUrl.replace(/\\u0026/g, '&');
            imageUrl = imageUrl.replace(/\\/g, '');
            imageUrl = imageUrl.replace(/&quot;/g, '"');
            
            // Verificar que sea una URL válida de imagen
            if ((imageUrl.includes('scontent') || imageUrl.includes('cdninstagram')) && 
                (imageUrl.includes('.jpg') || imageUrl.includes('.jpeg') || imageUrl.includes('.png'))) {
                console.log(`Valid image URL found: ${imageUrl}`);
                return imageUrl;
            }
        }
    }

    // Buscar en el contenido JavaScript embebido
    const jsPatterns = [
        /window\._sharedData\s*=\s*({.*?});/s,
        /__additionalDataLoaded\([^,]+,\s*({.*?})\);/s
    ];

    for (const jsPattern of jsPatterns) {
        const jsMatch = html.match(jsPattern);
        if (jsMatch && jsMatch[1]) {
            try {
                const data = JSON.parse(jsMatch[1]);
                const imageUrl = findImageInObject(data);
                if (imageUrl) {
                    console.log(`Found image in JavaScript data: ${imageUrl}`);
                    return imageUrl;
                }
            } catch (e) {
                console.log('Error parsing JavaScript data:', e.message);
            }
        }
    }

    console.log('No thumbnail URL found in HTML content');
    return null;
}

// Función auxiliar para buscar imágenes en objetos JavaScript
function findImageInObject(obj, depth = 0) {
    if (depth > 10) return null; // Evitar recursión infinita
    
    if (typeof obj === 'string') {
        if ((obj.includes('scontent') || obj.includes('cdninstagram')) && 
            (obj.includes('.jpg') || obj.includes('.jpeg') || obj.includes('.png'))) {
            return obj;
        }
    } else if (typeof obj === 'object' && obj !== null) {
        // Buscar en propiedades específicas primero
        const priorityKeys = ['display_url', 'thumbnail_src', 'src', 'url', 'media_url', 'preview_url'];
        for (const key of priorityKeys) {
            if (obj[key]) {
                const result = findImageInObject(obj[key], depth + 1);
                if (result) return result;
            }
        }
        
        // Buscar en todas las propiedades
        for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
                const result = findImageInObject(obj[key], depth + 1);
                if (result) return result;
            }
        }
    }
    
    return null;
}

// Endpoint para verificar si una imagen existe
app.get('/api/check-image', async (req, res) => {
    try {
        const { url } = req.query;
        
        if (!url) {
            return res.status(400).json({ error: 'URL parameter is required' });
        }

        const response = await fetch(url, { method: 'HEAD' });
        const exists = response.ok && response.headers.get('content-type')?.startsWith('image/');
        
        res.json({ exists, status: response.status });
    } catch (error) {
        res.json({ exists: false, error: error.message });
    }
});

// Manejo de errores
app.use((error, req, res, next) => {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error' });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor proxy ejecutándose en http://localhost:${PORT}`);
    console.log(`📸 Instagram Thumbnail Extractor listo para usar`);
});

module.exports = app;