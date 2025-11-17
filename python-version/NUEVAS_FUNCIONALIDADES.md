# Nuevas Funcionalidades - WYSIWYG Editor Python

Este documento detalla todas las nuevas funcionalidades agregadas a la versión Python del editor WYSIWYG.

## 📋 Índice

1. [Menú Contextual](#menú-contextual)
2. [Importación de Assets](#importación-de-assets)
3. [Sistema de Eventos y Acciones](#sistema-de-eventos-y-acciones)
4. [Tema Oscuro](#tema-oscuro)
5. [Música de Fondo](#música-de-fondo)
6. [Exportación Mejorada](#exportación-mejorada)
7. [Gestión de Capas Mejorada](#gestión-de-capas-mejorada)

---

## Menú Contextual

### ¿Cómo acceder?
- **Click derecho** en cualquier objeto del canvas

### Opciones Disponibles

#### Edición de Objetos
- **Copiar** (Ctrl+C): Copia el objeto seleccionado al portapapeles
- **Cortar** (Ctrl+X): Corta el objeto seleccionado
- **Pegar** (Ctrl+V): Pega el objeto desde el portapapeles
- **Duplicar**: Crea una copia inmediata del objeto con offset de posición
- **Eliminar** (Delete): Elimina el objeto seleccionado

#### Gestión de Capas
- **Traer al Frente**: Mueve el objeto a la capa superior (z-index máximo)
- **Enviar al Fondo**: Mueve el objeto a la capa inferior (z-index 0)
- **Subir**: Incrementa el z-index del objeto en 1
- **Bajar**: Decrementa el z-index del objeto en 1

#### Configuración de Eventos
- **Agregar Eventos/Acciones**: Abre el diálogo de configuración de eventos interactivos

---

## Importación de Assets

### ¿Cómo importar?
1. Menú: `Archivo → Importar Assets`
2. Selecciona uno o múltiples archivos

### Tipos de Assets Soportados

#### Imágenes
- **Formatos**: PNG, JPG, JPEG
- **Uso**: Objetos de imagen en el canvas

#### GIFs Animados
- **Formato**: GIF
- **Uso**: Animaciones en loop automático

#### Audio
- **Formatos**: MP3, WAV
- **Uso**: 
  - Efectos de sonido
  - Música de fondo
  - Acciones de reproducción de audio

#### Video
- **Formatos**: MP4, AVI
- **Uso**: Objetos de video (funcionalidad en desarrollo)

### Almacenamiento
- Los assets se convierten a Base64 y se almacenan dentro del proyecto
- Se mantienen referencias a los archivos originales
- Compatible con exportación

---

## Sistema de Eventos y Acciones

### Configuración de Eventos

#### Acceso
1. Click derecho en un objeto → "Agregar Eventos/Acciones"
2. O desde el menú contextual del objeto

### Tipos de Eventos Soportados

#### Eventos de Mouse
| Evento | Descripción |
|--------|-------------|
| `left_click` | Click simple con botón izquierdo |
| `double_left_click` | Doble click con botón izquierdo |
| `left_hold` | Click sostenido con botón izquierdo |
| `right_click` | Click simple con botón derecho |
| `double_right_click` | Doble click con botón derecho |
| `right_hold` | Click sostenido con botón derecho |
| `middle_click` | Click con botón central/rueda |
| `double_middle_click` | Doble click con botón central |
| `middle_hold` | Click sostenido con botón central |

#### Eventos de Rueda del Mouse
| Evento | Descripción |
|--------|-------------|
| `mouse_wheel_up` | Scroll hacia arriba |
| `mouse_wheel_down` | Scroll hacia abajo |

#### Eventos de Hover
| Evento | Descripción |
|--------|-------------|
| `hover_enter` | El cursor entra en el área del objeto |
| `hover_exit` | El cursor sale del área del objeto |

### Acciones Disponibles

#### Acciones de Interfaz
| Acción | Descripción | Parámetros |
|--------|-------------|------------|
| `show_message` | Muestra un mensaje emergente | `message`: Texto del mensaje |
| `toggle_visibility` | Alterna visibilidad del objeto | Ninguno |
| `change_color` | Cambia el color del objeto | `color`: Código de color |
| `change_opacity` | Cambia la opacidad | `opacity`: Valor 0-1 |
| `move_to_position` | Mueve a posición específica | `x`, `y`: Coordenadas |
| `scale_object` | Escala el objeto | `scale`: Factor de escala |
| `rotate_object` | Rota el objeto | `rotation`: Ángulos |

#### Acciones de Audio
| Acción | Descripción | Parámetros |
|--------|-------------|------------|
| `play_sound` | Reproduce un sonido | `asset_id`: ID del asset de audio |
| `stop_audio` | Detiene el audio actual | Ninguno |
| `play_background_music` | Inicia música de fondo | Ninguno |
| `stop_background_music` | Detiene música de fondo | Ninguno |

#### Acciones de Sistema
| Acción | Descripción | Parámetros | Requisitos |
|--------|-------------|------------|------------|
| `execute_file` | Ejecuta un archivo | `file_path`: Ruta del archivo | Permisos de ejecución |
| `run_script` | Ejecuta un script | `script`: Comando/script | Shell access |
| `open_program` | Abre un programa | `file_path`: Ruta del programa | Windows OS |
| `volume_up` | Sube el volumen del sistema | Ninguno | nircmd.exe |
| `volume_down` | Baja el volumen del sistema | Ninguno | nircmd.exe |
| `close_all_windows` | Cierra todas las ventanas | Ninguno | Admin rights |
| `minimize_all_windows` | Minimiza todas las ventanas | Ninguno | - |

#### Acciones de Navegación
| Acción | Descripción | Parámetros |
|--------|-------------|------------|
| `goto_slide` | Navega a otra diapositiva | `slide_id`: ID de la diapositiva |
| `play_animation` | Reproduce animación | Ninguno |

#### Acciones Personalizadas
| Acción | Descripción | Parámetros |
|--------|-------------|------------|
| `call_callback` | Ejecuta callback personalizado | Definido en exportación |

### Ejemplo de Configuración

```
Evento: left_click
Acción: show_message
Parámetros:
  - message: "¡Hola Mundo!"
```

```
Evento: hover_enter
Acción: change_color
Parámetros:
  - color: "#ff0000"
```

```
Evento: right_click
Acción: execute_file
Parámetros:
  - file_path: "C:\Program Files\App\app.exe"
```

---

## Tema Oscuro

### Activación
1. Menú: `Ver → Tema Oscuro`
2. El tema alterna entre claro y oscuro

### Características
- **Persistencia**: El tema se guarda con el proyecto
- **Colores optimizados**: Esquema de colores diseñado para reducir fatiga visual
- **Aplicación global**: Afecta toda la interfaz del editor

### Paleta de Colores

#### Tema Claro
- Background: #ffffff
- Foreground: #000000
- Panel Background: #f9fafb
- Panel Foreground: #111827

#### Tema Oscuro
- Background: #1f2937
- Foreground: #f9fafb
- Panel Background: #111827
- Panel Foreground: #f9fafb

---

## Música de Fondo

### Configuración

1. **Importar Audio**
   - `Archivo → Importar Assets`
   - Selecciona archivos MP3 o WAV

2. **Configurar Música de Fondo**
   - `Audio → Configurar Música de Fondo`
   - Selecciona un archivo de la lista de assets de audio

3. **Controles de Reproducción**
   - `Audio → Reproducir Música de Fondo`
   - `Audio → Detener Música de Fondo`

### Opciones de Inicio
- **Inicio automático**: Configurar evento en el objeto raíz con trigger de inicio
- **Disparador manual**: Asignar acción `play_background_music` a cualquier evento

### Requisitos
- **pygame**: Librería necesaria para reproducción de audio
  ```bash
  pip install pygame
  ```

---

## Exportación Mejorada

### Generación de Código Python

La exportación ahora genera código Python completo y funcional con:

#### Estructura del Código
```python
# Generated Interface - Auto-generated from WYSIWYG Editor
import tkinter as tk
from tkinter import messagebox
from PIL import Image, ImageTk
import subprocess
import os

class GeneratedInterface:
    def __init__(self, root):
        # Inicialización del canvas
        # Creación de objetos
        # Vinculación de eventos
    
    def _create_objects(self):
        # Código de creación de objetos
    
    def on_objectid_eventtype(self, event):
        # Handlers de eventos
```

#### Componentes Generados

1. **Objetos del Canvas**
   - Rectángulos
   - Círculos
   - Texto
   - Imágenes
   - Cada uno con sus propiedades correctas

2. **Event Handlers**
   - Un método por cada evento configurado
   - Código de acción específico según el tipo
   - Manejo de errores incluido

3. **Vinculación de Eventos**
   - `tag_bind` para cada evento configurado
   - Mapeo correcto de eventos Tkinter

#### Archivos de Exportación

1. **generated_interface.py**
   - Código Python ejecutable
   - Interfaz completa y funcional
   - Todos los event handlers implementados

2. **interface_manifest.json**
   - Datos completos del proyecto
   - Puede reimportarse al editor

3. **install_dependencies.bat**
   - Instalador automático de dependencias
   - Compatible con Windows
   - Manejo de errores incluido

4. **requirements.txt**
   - Lista de todas las dependencias necesarias
   - Versiones específicas
   - Formato estándar pip

### Ejemplo de Código Exportado

```python
# Crear rectángulo
self.canvas.create_rectangle(
    100, 100,
    300, 250,
    fill='#3b82f6',
    outline='#1e40af',
    width=2,
    tags=('obj_123',)
)

# Handler de evento
def on_obj_123_left_click(self, event):
    """Handler for left_click on obj_123"""
    messagebox.showinfo('Mensaje', 'Botón clickeado!')

# Vincular evento
self.canvas.tag_bind('obj_123', '<Button-1>', self.on_obj_123_left_click)
```

---

## Gestión de Capas Mejorada

### Panel de Capas
- Visualización en orden de z-index (arriba = al frente)
- Indicador visual del objeto seleccionado (►)
- Click en capa para seleccionar objeto

### Operaciones de Capas

#### Desde el Menú Contextual
- **Traer al Frente**: z-index máximo + 1
- **Enviar al Fondo**: z-index = 0, incrementa otros objetos
- **Subir**: z-index + 1
- **Bajar**: z-index - 1 (mínimo 0)

#### Desde el Panel de Propiedades
- Botones **↑ Up** y **↓ Down**
- Control fino del z-index

### Comportamiento
- Los objetos con mayor z-index se renderizan encima
- El orden en el panel de capas refleja el orden visual
- Selección automática al cambiar capas

---

## Notas Técnicas

### Requisitos del Sistema

#### Acciones de Sistema
- **Control de volumen**: Requiere `nircmd.exe` (Windows)
- **Gestión de ventanas**: Requiere permisos de administrador
- **Ejecución de archivos**: Requiere permisos de ejecución

#### Audio
- **pygame**: Obligatorio para reproducción de audio
  ```bash
  pip install pygame
  ```

### Limitaciones Conocidas

1. **Audio en bucle**: En desarrollo
2. **Video playback**: Funcionalidad básica
3. **Eventos de hold**: Detección de tiempo configurable en desarrollo
4. **Multiplataforma**: Algunas acciones de sistema son específicas de Windows

### Próximas Mejoras

- [ ] Timeline de animaciones completo
- [ ] Editor de keyframes visual
- [ ] Más acciones de sistema multiplataforma
- [ ] Preview en ventana separada
- [ ] Grabación de macros
- [ ] Plantillas de eventos comunes

---

## Solución de Problemas

### El menú contextual no aparece
- Asegúrate de que hay un objeto seleccionado
- Verifica que estás en modo de edición (no preview)

### Los eventos no se ejecutan
- Activa el modo Preview (botón Preview en toolbar)
- Los eventos solo funcionan en modo Preview

### Error al importar assets
- Verifica que Pillow está instalado: `pip install Pillow`
- Comprueba que el formato de archivo es soportado

### No se reproduce el audio
- Instala pygame: `pip install pygame`
- Verifica que el archivo de audio es MP3 o WAV

### Errores de exportación
- Comprueba que tienes permisos de escritura en el directorio
- Verifica que todos los objetos tienen propiedades válidas

---

## Contacto y Soporte

Para reportar bugs o solicitar nuevas funcionalidades:
1. Revisa la documentación completa
2. Verifica los issues existentes en GitHub
3. Crea un nuevo issue con información detallada

---

**Última actualización**: Versión con todas las nuevas funcionalidades implementadas
