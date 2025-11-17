# WYSIWYG Interface Editor - Python Version

This is a complete Python implementation of the WYSIWYG Interface Editor, converted from the original React/TypeScript application. The Python version uses tkinter for the GUI and provides full functionality for creating and editing visual interfaces.

## Nuevas Características / New Features ✨

### Menú Contextual (Context Menu)
- **Click derecho** en cualquier objeto para acceder a opciones:
  - Copiar, Cortar, Pegar
  - Duplicar, Eliminar
  - Controles de capas (Traer al frente, Enviar al fondo, Subir, Bajar)
  - Configurar Eventos y Acciones

### Importación de Assets
- **Importar múltiples tipos de archivos**:
  - Imágenes (PNG, JPG, JPEG)
  - GIFs animados
  - Audio (MP3, WAV)
  - Video (MP4, AVI)
- Acceso desde el menú: `Archivo → Importar Assets`

### Sistema de Eventos Completo
Configura acciones para los siguientes eventos:
- **Clicks**: Click simple, doble click, click sostenido (izquierdo, derecho, central)
- **Rueda del mouse**: Scroll arriba/abajo
- **Hover**: Al pasar el cursor sobre el objeto

### Acciones Disponibles
Las siguientes acciones se pueden asignar a eventos:
- **Mensajes**: Mostrar mensajes emergentes
- **Visibilidad**: Toggle de visibilidad del objeto
- **Colores**: Cambiar color del objeto
- **Audio**: Reproducir/detener sonidos
- **Archivos**: Ejecutar archivos, scripts o programas
- **Sistema**: 
  - Subir/bajar volumen del sistema
  - Cerrar o minimizar todas las ventanas
- **Navegación**: Cambiar de diapositiva
- **Animación**: Reproducir animaciones
- **Música de fondo**: Iniciar con la interfaz o con disparador

### Tema Oscuro
- **Selector de tema** disponible en el menú: `Ver → Tema Oscuro`
- Alterna entre tema claro y oscuro

### Música de Fondo
- Configura música de fondo desde `Audio → Configurar Música de Fondo`
- Puede reproducirse al iniciar la interfaz o mediante eventos

### Exportación Mejorada
- Genera código Python completo y funcional
- Incluye todos los event handlers configurados
- Exporta con estructura correcta de importaciones
- Genera automáticamente:
  - `generated_interface.py` - Código de la interfaz
  - `interface_manifest.json` - Datos del proyecto
  - `install_dependencies.bat` - Instalador de dependencias
  - `requirements.txt` - Lista de dependencias Python

## Features / Características

- **Visual Canvas Editor**: Editor de canvas con arrastrar y soltar
- **Property Inspector**: Control preciso sobre atributos de objetos
- **Layer Management**: Panel profesional de capas con control de z-index
- **Multi-Slide Support**: Crea y maneja múltiples diapositivas
- **Preview Mode**: Prueba interacciones sin interferencia de la UI de edición
- **Project Save/Export**: Guarda proyectos como JSON y exporta a varios formatos
- **Event System**: Sistema completo de eventos interactivos

## Requirements / Requisitos

- **Python 3.8 or higher**
- **Windows OS** (para scripts .bat)
- **Required Python packages**:
  - Pillow (para manejo de imágenes)
  - pygame (para audio)
  - tkinter (usualmente incluido con Python)

## Installation / Instalación

### Opción 1: Instalación Automatizada (Recomendada)

1. Abre Command Prompt en este directorio
2. Ejecuta el instalador:
   ```batch
   install_dependencies.bat
   ```
3. Espera a que la instalación se complete

### Opción 2: Instalación Manual

1. Abre Command Prompt en este directorio
2. Instala las dependencias de Python:
   ```bash
   pip install -r requirements.txt
   ```

## Running the Application / Ejecutar la Aplicación

### Opción 1: Usando el Script Launcher

Doble-click en `run_app.bat` o ejecuta desde Command Prompt:
```batch
run_app.bat
```

### Opción 2: Ejecución Directa con Python

```bash
python main_app.py
```

## Project Structure / Estructura del Proyecto

```
python-version/
├── main_app.py                 # Punto de entrada de la aplicación
├── requirements.txt            # Dependencias de Python
├── install_dependencies.bat    # Instalador de dependencias
├── run_app.bat                 # Lanzador de la aplicación
├── README.md                   # Este archivo
├── lib/
│   ├── types.py               # Definiciones de tipos
│   └── editor_utils.py        # Funciones de utilidad
├── components/
│   ├── canvas.py              # Componente Canvas
│   ├── toolbar.py             # Componente Toolbar
│   └── properties_panel.py    # Panel de propiedades
└── assets/                     # Directorio de almacenamiento de assets
```

## Usage Guide / Guía de Uso

### Crear Objetos

1. **Selecciona una Herramienta**: Click en un botón de herramienta en el toolbar
2. **Dibuja en el Canvas**: Click y arrastra en el canvas para crear el objeto
3. **Edita Propiedades**: Selecciona el objeto y usa el panel de Propiedades

### Editar Objetos

1. **Herramienta de Selección**: Asegúrate de que la herramienta "Select" está activa
2. **Click en el Objeto**: Click en cualquier objeto para seleccionarlo
3. **Mover**: Arrastra el objeto para moverlo
4. **Redimensionar**: Arrastra los tiradores alrededor del objeto seleccionado
5. **Propiedades**: Usa el panel de Propiedades a la derecha

### Menú Contextual (NUEVO)

1. **Click derecho** en un objeto para abrir el menú contextual
2. Opciones disponibles:
   - **Copiar/Cortar/Pegar**: Gestión de portapapeles
   - **Duplicar**: Crea una copia del objeto
   - **Eliminar**: Elimina el objeto
   - **Capas**: Traer al frente, Enviar al fondo, Subir, Bajar
   - **Agregar Eventos/Acciones**: Configura interactividad

### Configurar Eventos (NUEVO)

1. Click derecho en un objeto → "Agregar Eventos/Acciones"
2. Selecciona el **Tipo de Evento**:
   - Clicks: left_click, double_left_click, right_click, etc.
   - Hover: hover_enter, hover_exit
   - Rueda: mouse_wheel_up, mouse_wheel_down
3. Selecciona la **Acción** a ejecutar:
   - show_message: Mostrar mensaje
   - execute_file: Ejecutar archivo
   - run_script: Ejecutar script
   - open_program: Abrir programa
   - play_sound: Reproducir audio
   - volume_up/down: Controlar volumen
   - Y más...
4. Configura **Parámetros** según la acción
5. Click en "Agregar Evento"

### Importar Assets (NUEVO)

1. Menú: `Archivo → Importar Assets`
2. Selecciona uno o múltiples archivos:
   - Imágenes: PNG, JPG, JPEG
   - GIFs animados: GIF
   - Audio: MP3, WAV
   - Video: MP4, AVI
3. Los assets se importan y quedan disponibles para usar

### Música de Fondo (NUEVO)

1. Importa archivos de audio primero
2. Menú: `Audio → Configurar Música de Fondo`
3. Selecciona un archivo de audio de la lista
4. Para reproducir: `Audio → Reproducir Música de Fondo`
5. Para detener: `Audio → Detener Música de Fondo`

### Tema Oscuro (NUEVO)

1. Menú: `Ver → Tema Oscuro`
2. Alterna entre tema claro y oscuro
3. El tema se guarda con el proyecto

### Guardar Tu Trabajo

1. Click en el botón **Save** en el toolbar o `Archivo → Guardar Proyecto`
2. Elige una ubicación y nombre de archivo
3. El proyecto se guarda como archivo JSON

### Exportar (MEJORADO)

1. Click en el botón **Export** en el toolbar o `Archivo → Exportar`
2. Selecciona formato de exportación:
   - **Python (tkinter)**: Genera código Python standalone
   - JavaScript/TypeScript/HTML/React (en desarrollo)
3. Elige directorio de exportación
4. Para Python, recibirás:
   - `generated_interface.py` - Interfaz funcional completa
   - `interface_manifest.json` - Datos del proyecto
   - `install_dependencies.bat` - Instalador automático
   - `requirements.txt` - Dependencias necesarias

## Keyboard Shortcuts / Atajos de Teclado

- **Ctrl+C**: Copiar (en desarrollo)
- **Ctrl+X**: Cortar (en desarrollo)
- **Ctrl+V**: Pegar (en desarrollo)
- **Delete**: Eliminar objeto seleccionado (en desarrollo)

## Known Limitations / Limitaciones Conocidas

- Algunas acciones de sistema requieren herramientas adicionales (nircmd para volumen)
- La reproducción de audio requiere pygame
- Timeline de animación en desarrollo
- Undo/redo en desarrollo

## Troubleshooting / Solución de Problemas

### Python No Encontrado

Si recibes "Python is not installed or not in PATH":
1. Descarga Python desde https://www.python.org/
2. Durante la instalación, marca "Add Python to PATH"
3. Reinicia tu computadora
4. Intenta ejecutar el instalador nuevamente

### Errores de Importación

Si obtienes errores de módulos:
```bash
pip install --upgrade pip
pip install -r requirements.txt
```

### tkinter No Encontrado

tkinter usualmente viene incluido con Python. Si falta:
- **Windows**: Reinstala Python con "tcl/tk and IDLE" marcado
- **Linux**: `sudo apt-get install python3-tk`
- **macOS**: Usualmente incluido por defecto

### Problemas con Audio

Si el audio no funciona:
```bash
pip install pygame
```

## Development / Desarrollo

Para extender o modificar la versión Python:

1. **Types**: Ver `lib/types.py` para definiciones de estructuras de datos
2. **Utilities**: Ver `lib/editor_utils.py` para funciones helper
3. **Components**: Componentes UI individuales en `components/`
4. **Main App**: `main_app.py` contiene la lógica principal

## License / Licencia

Misma licencia que el proyecto principal. Ver archivo LICENSE en el directorio raíz.

## Support / Soporte

Para problemas o preguntas:
1. Revisa este README para tips de solución de problemas
2. Revisa la documentación del proyecto principal
3. Verifica issues existentes en GitHub
4. Crea un nuevo issue con información detallada

## Credits / Créditos

Versión Python convertida del WYSIWYG Editor original en TypeScript/React.
Mantiene toda la funcionalidad original mientras provee una experiencia nativa en Python.
