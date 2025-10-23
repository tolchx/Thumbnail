// Instagram Thumbnail Extractor
class InstagramThumbnailExtractor {
    constructor() {
        this.initializeElements();
        this.bindEvents();
    }

    initializeElements() {
        this.urlInput = document.getElementById('instagram-url');
        this.extractBtn = document.getElementById('extract-btn');
        this.buttonText = document.querySelector('.button-text');
        this.loadingSpinner = document.querySelector('.loading-spinner');
        this.resultSection = document.getElementById('result-section');
        this.errorSection = document.getElementById('error-section');
        this.thumbnailImage = document.getElementById('thumbnail-image');
        this.thumbnailUrl = document.getElementById('thumbnail-url');
        this.copyUrlBtn = document.getElementById('copy-url-btn');
        this.downloadBtn = document.getElementById('download-btn');
        this.errorText = document.getElementById('error-text');
    }

    bindEvents() {
        this.extractBtn.addEventListener('click', () => this.extractThumbnail());
        this.urlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.extractThumbnail();
            }
        });
        this.copyUrlBtn.addEventListener('click', () => this.copyUrl());
        this.downloadBtn.addEventListener('click', () => this.downloadImage());
    }

    validateInstagramUrl(url) {
        const instagramRegex = /^https?:\/\/(www\.)?instagram\.com\/(p|reel|tv)\/[A-Za-z0-9_-]+\/?/;
        return instagramRegex.test(url);
    }

    showLoading() {
        this.extractBtn.disabled = true;
        this.buttonText.style.display = 'none';
        this.loadingSpinner.style.display = 'inline';
        this.hideResults();
        this.hideError();
    }

    hideLoading() {
        this.extractBtn.disabled = false;
        this.buttonText.style.display = 'inline';
        this.loadingSpinner.style.display = 'none';
    }

    showError(message) {
        this.errorText.textContent = message;
        this.errorSection.style.display = 'block';
        this.hideResults();
    }

    hideError() {
        this.errorSection.style.display = 'none';
    }

    showResults(imageUrl) {
        this.thumbnailImage.src = imageUrl;
        this.thumbnailUrl.value = imageUrl;
        this.resultSection.style.display = 'block';
        this.hideError();
    }

    hideResults() {
        this.resultSection.style.display = 'none';
    }

    async extractThumbnail() {
        const url = this.urlInput.value.trim();

        if (!url) {
            this.showError('Por favor, ingresa una URL de Instagram válida.');
            return;
        }

        if (!this.validateInstagramUrl(url)) {
            this.showError('La URL no es válida. Debe ser una URL de Instagram (post, reel o IGTV).');
            return;
        }

        this.showLoading();

        try {
            // Intentar múltiples métodos de extracción
            let thumbnailUrl = await this.extractUsingProxy(url);
            
            if (!thumbnailUrl) {
                thumbnailUrl = await this.extractUsingOEmbed(url);
            }

            if (!thumbnailUrl) {
                throw new Error('No se pudo extraer la imagen thumbnail');
            }

            this.showResults(thumbnailUrl);
        } catch (error) {
            console.error('Error extracting thumbnail:', error);
            this.showError(`Error al extraer la imagen: ${error.message}`);
        } finally {
            this.hideLoading();
        }
    }

    async extractUsingProxy(instagramUrl) {
        try {
            // Usar nuestro servidor proxy local
            const proxyUrl = `/api/instagram-proxy?url=${encodeURIComponent(instagramUrl)}`;
            
            const response = await fetch(proxyUrl);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            if (data.success && data.thumbnailUrl) {
                return data.thumbnailUrl;
            } else {
                throw new Error(data.error || 'No se pudo extraer la imagen');
            }
        } catch (error) {
            console.error('Proxy method failed:', error);
            return null;
        }
    }

    async extractUsingOEmbed(instagramUrl) {
        try {
            // Método alternativo: usar diferentes enfoques de extracción
            console.log('Trying alternative extraction methods...');
            
            // Intentar con diferentes variaciones de la URL
            const urlVariations = [
                instagramUrl,
                instagramUrl.replace('/reel/', '/p/'),
                instagramUrl.replace('/tv/', '/p/'),
                instagramUrl + '?__a=1',
                instagramUrl + '?__a=1&__d=dis'
            ];

            for (const url of urlVariations) {
                try {
                    console.log(`Trying URL variation: ${url}`);
                    const response = await fetch(`/api/instagram-proxy?url=${encodeURIComponent(url)}`);
                    
                    if (response.ok) {
                        const data = await response.json();
                        if (data.success && data.thumbnailUrl) {
                            return data.thumbnailUrl;
                        }
                    }
                } catch (error) {
                    console.log(`Failed with URL ${url}:`, error.message);
                }
            }
            
            return null;
        } catch (error) {
            console.error('Alternative extraction method failed:', error);
            return null;
        }
    }

    extractThumbnailFromHtml(html) {
        // Buscar patrones comunes de imágenes en Instagram
        const patterns = [
            // Meta property og:image
            /<meta\s+property="og:image"\s+content="([^"]+)"/i,
            // Meta name twitter:image
            /<meta\s+name="twitter:image"\s+content="([^"]+)"/i,
            // Img tags con src que contengan scontent
            /<img[^>]+src="([^"]*scontent[^"]*\.jpg[^"]*)"/i,
            // Img tags con src que contengan instagram
            /<img[^>]+src="([^"]*instagram[^"]*\.jpg[^"]*)"/i,
            // JSON-LD structured data
            /"image":\s*"([^"]+\.jpg[^"]*)"/i
        ];

        for (const pattern of patterns) {
            const match = html.match(pattern);
            if (match && match[1]) {
                let imageUrl = match[1];
                // Decodificar entidades HTML
                imageUrl = imageUrl.replace(/&amp;/g, '&');
                return imageUrl;
            }
        }

        return null;
    }

    extractPostId(url) {
        const match = url.match(/\/(p|reel|tv)\/([A-Za-z0-9_-]+)/);
        return match ? match[2] : null;
    }

    generatePossibleImageUrls(postId) {
        // Generar URLs posibles basadas en patrones conocidos de Instagram
        const baseUrls = [
            'https://scontent.cdninstagram.com/v/',
            'https://instagram.com/p/',
            'https://www.instagram.com/p/'
        ];

        const possibleUrls = [];
        
        // Agregar URLs basadas en patrones conocidos
        possibleUrls.push(`https://www.instagram.com/p/${postId}/media/?size=m`);
        possibleUrls.push(`https://www.instagram.com/p/${postId}/media/?size=l`);
        
        return possibleUrls;
    }

    async checkImageExists(url) {
        try {
            const response = await fetch(url, { method: 'HEAD' });
            return response.ok && response.headers.get('content-type')?.startsWith('image/');
        } catch {
            return false;
        }
    }

    async copyUrl() {
        try {
            await navigator.clipboard.writeText(this.thumbnailUrl.value);
            
            // Feedback visual
            const originalText = this.copyUrlBtn.textContent;
            this.copyUrlBtn.textContent = '¡Copiado!';
            this.copyUrlBtn.style.background = '#28a745';
            
            setTimeout(() => {
                this.copyUrlBtn.textContent = originalText;
                this.copyUrlBtn.style.background = '#17a2b8';
            }, 2000);
        } catch (error) {
            console.error('Error copying to clipboard:', error);
            // Fallback para navegadores que no soportan clipboard API
            this.thumbnailUrl.select();
            document.execCommand('copy');
        }
    }

    async downloadImage() {
        try {
            const imageUrl = this.thumbnailUrl.value;
            const response = await fetch(imageUrl);
            const blob = await response.blob();
            
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `instagram-thumbnail-${Date.now()}.jpg`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            
            // Feedback visual
            const originalText = this.downloadBtn.textContent;
            this.downloadBtn.textContent = '¡Descargado!';
            
            setTimeout(() => {
                this.downloadBtn.textContent = originalText;
            }, 2000);
        } catch (error) {
            console.error('Error downloading image:', error);
            this.showError('Error al descargar la imagen. Intenta hacer clic derecho en la imagen y seleccionar "Guardar imagen como..."');
        }
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new InstagramThumbnailExtractor();
});

// Agregar ejemplo de URL para testing
document.addEventListener('DOMContentLoaded', () => {
    const urlInput = document.getElementById('instagram-url');
    if (urlInput && !urlInput.value) {
        // Agregar la URL de ejemplo proporcionada
        urlInput.placeholder = 'https://www.instagram.com/tolch.x/reel/DNY4fxQREcG';
    }
});