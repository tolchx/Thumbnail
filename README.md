# 📸 Instagram Thumbnail Extractor

Una aplicación web completa para extraer imágenes thumbnail de publicaciones de Instagram de forma sencilla y eficiente.

## 🚀 Características

- **Interfaz moderna y responsive**: Diseño atractivo que funciona en todos los dispositivos
- **Extracción automática**: Analiza el HTML de Instagram para encontrar la imagen thumbnail
- **Múltiples métodos**: Implementa diferentes técnicas de extracción para mayor confiabilidad
- **Servidor proxy incluido**: Evita problemas de CORS con un servidor Node.js integrado
- **Validación de URLs**: Verifica que las URLs sean válidas de Instagram
- **Descarga directa**: Permite descargar las imágenes extraídas
- **Copia al portapapeles**: Copia fácilmente las URLs de las imágenes

## 🛠️ Tecnologías Utilizadas

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js, Express.js
- **Dependencias**: CORS, node-fetch

## 📋 Requisitos Previos

- Node.js (versión 14.0.0 o superior)
- npm (incluido con Node.js)

## 🔧 Instalación

1. **Clona o descarga el proyecto**:
   ```bash
   git clone <repository-url>
   cd instagram-thumbnail-extractor
   ```

2. **Instala las dependencias**:
   ```bash
   npm install
   ```

3. **Inicia el servidor**:
   ```bash
   npm start
   ```

4. **Abre tu navegador** y ve a:
   ```
   http://localhost:3000
   ```

## 📖 Uso

1. **Copia la URL** de una publicación de Instagram (post, reel o IGTV)
2. **Pega la URL** en el campo de entrada
3. **Haz clic** en "Extraer Thumbnail"
4. **Espera** a que se procese la solicitud
5. **Visualiza** la imagen extraída
6. **Copia la URL** o **descarga la imagen** según necesites

### Ejemplo de URL soportada:
```
https://www.instagram.com/tolch.x/reel/DNY4fxQREcG
```

## 🔍 Cómo Funciona

### Proceso de Extracción

1. **Validación**: Verifica que la URL sea válida de Instagram
2. **Solicitud Proxy**: Usa el servidor proxy para evitar restricciones CORS
3. **Análisis HTML**: Busca patrones específicos en el código HTML de Instagram
4. **Extracción**: Identifica y extrae la URL de la imagen thumbnail
5. **Presentación**: Muestra la imagen en la interfaz de usuario

### Patrones de Búsqueda

La aplicación busca imágenes usando múltiples patrones:

- Meta tags `og:image` y `twitter:image`
- Elementos `<img>` con URLs de `scontent`
- Datos estructurados JSON-LD
- Propiedades específicas de Instagram como `display_url`

## 🗂️ Estructura del Proyecto

```
instagram-thumbnail-extractor/
├── index.html          # Interfaz principal
├── styles.css          # Estilos CSS
├── script.js           # Lógica del frontend
├── proxy-server.js     # Servidor proxy Node.js
├── package.json        # Configuración y dependencias
└── README.md          # Documentación
```

## 🔧 Scripts Disponibles

- `npm start`: Inicia el servidor de producción
- `npm run dev`: Inicia el servidor en modo desarrollo (con nodemon)
- `npm run install-deps`: Instala todas las dependencias

## ⚠️ Limitaciones y Consideraciones

### Limitaciones Técnicas

- **Contenido Público**: Solo funciona con publicaciones públicas de Instagram
- **Cambios de Instagram**: Instagram puede cambiar su estructura HTML, afectando la extracción
- **Rate Limiting**: Instagram puede limitar las solicitudes desde la misma IP

### Consideraciones Legales

- **Uso Responsable**: Respeta los términos de servicio de Instagram
- **Derechos de Autor**: Las imágenes extraídas mantienen sus derechos originales
- **Uso Personal**: Recomendado para uso personal y educativo

## 🐛 Solución de Problemas

### Error: "No se pudo extraer la imagen"

- Verifica que la URL sea correcta y la publicación sea pública
- Intenta con una URL diferente
- Revisa la consola del navegador para más detalles

### Error de CORS

- Asegúrate de que el servidor proxy esté ejecutándose
- Verifica que estés accediendo a través de `localhost:3000`

### Servidor no inicia

- Verifica que Node.js esté instalado correctamente
- Ejecuta `npm install` para instalar dependencias
- Revisa que el puerto 3000 no esté en uso

## 🔄 Actualizaciones Futuras

- [ ] Soporte para múltiples URLs simultáneas
- [ ] Integración con APIs oficiales de Instagram
- [ ] Caché de imágenes extraídas
- [ ] Soporte para diferentes formatos de imagen
- [ ] Interfaz de administración

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📞 Soporte

Si tienes problemas o preguntas:

1. Revisa la sección de solución de problemas
2. Busca en los issues existentes
3. Crea un nuevo issue con detalles del problema

---

**Desarrollado con ❤️ para la comunidad**