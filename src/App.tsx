import { useState, useEffect, useRef } from 'react'
import { useKV } from '@github/spark/hooks'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast, Toaster } from 'sonner'
import Toolbar from '@/components/Toolbar'
import Canvas from '@/components/Canvas'
import PropertiesPanel from '@/components/PropertiesPanel'
import SlidesPanel from '@/components/SlidesPanel'
import TimelinePanel from '@/components/TimelinePanel'
import AssetsPanel from '@/components/AssetsPanel'
import EventsPanel from '@/components/EventsPanel'
import LayersPanel from '@/components/LayersPanel'
import ExportDialog from '@/components/ExportDialog'
import type { Project, Slide, CanvasObject, EditorState, Asset, ToolType, ExportLanguage } from '@/lib/types'
import { generateId, exportToJSON, generateInterfaceCode, generateBatchInstaller, generateRequirementsTxt, generatePythonReadme, fileToDataUrl, applyAnimationToObject } from '@/lib/editor-utils'

const DEMO_PROJECT: Project = {
  id: generateId(),
  name: 'Demo Project',
  canvasWidth: 800,
  canvasHeight: 600,
  currentSlideId: 'slide_1',
  slides: [
    {
      id: 'slide_1',
      name: 'Slide 1',
      background: '#ffffff',
      objects: [
        {
          id: 'obj_demo_1',
          type: 'rectangle',
          x: 100,
          y: 100,
          width: 200,
          height: 150,
          rotation: 0,
          opacity: 1,
          zIndex: 0,
          fill: '#3b82f6',
          stroke: '#1e40af',
          strokeWidth: 2,
          visible: true,
          events: [],
        },
        {
          id: 'obj_demo_2',
          type: 'text',
          x: 120,
          y: 300,
          width: 300,
          height: 40,
          rotation: 0,
          opacity: 1,
          zIndex: 1,
          fill: '#1e40af',
          text: 'Welcome to Interface Studio',
          fontSize: 24,
          fontFamily: 'Inter',
          visible: true,
          events: [],
        },
      ],
      animations: [],
    },
  ],
  assets: [],
}

function App() {
  const [project, setProject] = useKV<Project>('interface-studio-project', DEMO_PROJECT)
  const [editorState, setEditorState] = useState<EditorState>({
    tool: 'select',
    selectedObjectId: null,
    isPreviewMode: false,
    zoom: 1,
    panX: 0,
    panY: 0,
    isPlaying: false,
    currentTime: 0,
  })
  const [showExportDialog, setShowExportDialog] = useState(false)

  const animationFrameRef = useRef<number | undefined>(undefined)
  const lastTimeRef = useRef<number>(0)

  const currentProject = project || DEMO_PROJECT
  const currentSlide = currentProject.slides.find((s) => s.id === currentProject.currentSlideId) || currentProject.slides[0]

  const updateSlide = (updates: Partial<Slide>) => {
    setProject((p) => {
      const proj = p || DEMO_PROJECT
      return {
        ...proj,
        slides: proj.slides.map((s) => (s.id === currentSlide.id ? { ...s, ...updates } : s)),
      }
    })
  }

  const updateObject = (objectId: string, updates: Partial<CanvasObject>) => {
    updateSlide({
      objects: currentSlide.objects.map((obj) =>
        obj.id === objectId ? { ...obj, ...updates } : obj
      ),
    })
  }

  const deleteObject = (objectId: string) => {
    updateSlide({
      objects: currentSlide.objects.filter((obj) => obj.id !== objectId),
    })
    setEditorState((s) => ({ ...s, selectedObjectId: null }))
  }

  const changeZIndex = (objectId: string, direction: 'up' | 'down') => {
    const obj = currentSlide.objects.find((o) => o.id === objectId)
    if (!obj) return

    const newZIndex = direction === 'up' ? obj.zIndex + 1 : Math.max(0, obj.zIndex - 1)
    updateObject(objectId, { zIndex: newZIndex })
  }

  const bringToFront = (objectId: string) => {
    const maxZ = Math.max(...currentSlide.objects.map((o) => o.zIndex), 0)
    updateObject(objectId, { zIndex: maxZ + 1 })
  }

  const sendToBack = (objectId: string) => {
    updateObject(objectId, { zIndex: 0 })
    currentSlide.objects.forEach((o) => {
      if (o.id !== objectId && o.zIndex === 0) {
        updateObject(o.id, { zIndex: o.zIndex + 1 })
      }
    })
  }

  const duplicateObject = (objectId: string) => {
    const obj = currentSlide.objects.find((o) => o.id === objectId)
    if (!obj) return

    const newObj = {
      ...obj,
      id: generateId(),
      x: obj.x + 20,
      y: obj.y + 20,
      zIndex: currentSlide.objects.length,
    }
    updateSlide({ objects: [...currentSlide.objects, newObj] })
    setEditorState((s) => ({ ...s, selectedObjectId: newObj.id }))
    toast.success('Object duplicated')
  }

  const toggleVisibility = (objectId: string) => {
    const obj = currentSlide.objects.find((o) => o.id === objectId)
    if (!obj) return
    updateObject(objectId, { visible: !obj.visible })
  }

  const addSlide = () => {
    const newSlide: Slide = {
      id: generateId(),
      name: `Slide ${currentProject.slides.length + 1}`,
      background: '#ffffff',
      objects: [],
      animations: [],
    }
    setProject((p) => {
      const proj = p || DEMO_PROJECT
      return {
        ...proj,
        slides: [...proj.slides, newSlide],
        currentSlideId: newSlide.id,
      }
    })
    toast.success('Slide created')
  }

  const deleteSlide = (slideId: string) => {
    if (currentProject.slides.length === 1) {
      toast.error('Cannot delete the last slide')
      return
    }
    setProject((p) => {
      const proj = p || DEMO_PROJECT
      const newSlides = proj.slides.filter((s) => s.id !== slideId)
      return {
        ...proj,
        slides: newSlides,
        currentSlideId: proj.currentSlideId === slideId ? newSlides[0].id : proj.currentSlideId,
      }
    })
    toast.success('Slide deleted')
  }

  const addAsset = async (file: File) => {
    try {
      const dataUrl = await fileToDataUrl(file)
      const assetType = file.type.startsWith('audio/') ? 'audio' : 'image'
      const isAnimatedGif = file.type === 'image/gif'
      
      const newAsset: Asset = {
        id: generateId(),
        name: file.name,
        type: assetType,
        url: file.name,
        dataUrl,
      }
      setProject((p) => {
        const proj = p || DEMO_PROJECT
        return {
          ...proj,
          assets: [...proj.assets, newAsset],
        }
      })
      toast.success(`${assetType === 'audio' ? 'Audio' : isAnimatedGif ? 'Animated GIF' : 'Image'} asset imported`)
    } catch (error) {
      toast.error('Failed to import asset')
    }
  }

  const selectAsset = (asset: Asset) => {
    const isAnimatedGif = asset.name.toLowerCase().endsWith('.gif')
    
    const newObj: CanvasObject = {
      id: generateId(),
      type: 'image',
      x: 50,
      y: 50,
      width: 200,
      height: 200,
      rotation: 0,
      opacity: 1,
      zIndex: currentSlide.objects.length,
      imageUrl: asset.dataUrl,
      visible: true,
      events: [],
      isAnimatedGif,
    }
    updateSlide({ objects: [...currentSlide.objects, newObj] })
    setEditorState((s) => ({ ...s, selectedObjectId: newObj.id }))
    toast.success(`${isAnimatedGif ? 'Animated GIF' : 'Image'} added to canvas`)
  }

  const handleSave = () => {
    const json = exportToJSON(currentProject as unknown as Record<string, unknown>)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${currentProject.name.replace(/\s+/g, '_')}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Project saved')
  }

  const handleExport = () => {
    setShowExportDialog(true)
  }

  const handleExportWithLanguage = (language: ExportLanguage) => {
    const code = generateInterfaceCode(currentProject as unknown as Record<string, unknown>, language)
    
    let filename: string
    let mimeType: string = 'text/plain'
    
    switch (language) {
      case 'python':
        filename = 'generated_interface.py'
        break
      case 'javascript':
        filename = 'interface.html'
        mimeType = 'text/html'
        break
      case 'typescript':
        filename = 'interface.html'
        mimeType = 'text/html'
        break
      case 'html':
        filename = 'interface.html'
        mimeType = 'text/html'
        break
      case 'react':
        filename = 'GeneratedInterface.tsx'
        break
      default:
        filename = 'interface.txt'
    }
    
    const blob = new Blob([code], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)

    const json = exportToJSON(currentProject as unknown as Record<string, unknown>)
    const jsonBlob = new Blob([json], { type: 'application/json' })
    const jsonUrl = URL.createObjectURL(jsonBlob)
    const jsonLink = document.createElement('a')
    jsonLink.href = jsonUrl
    jsonLink.download = 'interface_manifest.json'
    jsonLink.click()
    URL.revokeObjectURL(jsonUrl)

    if (language === 'python') {
      const batInstaller = generateBatchInstaller()
      const batBlob = new Blob([batInstaller], { type: 'text/plain' })
      const batUrl = URL.createObjectURL(batBlob)
      const batLink = document.createElement('a')
      batLink.href = batUrl
      batLink.download = 'install_dependencies.bat'
      batLink.click()
      URL.revokeObjectURL(batUrl)

      const requirements = generateRequirementsTxt()
      const reqBlob = new Blob([requirements], { type: 'text/plain' })
      const reqUrl = URL.createObjectURL(reqBlob)
      const reqLink = document.createElement('a')
      reqLink.href = reqUrl
      reqLink.download = 'requirements.txt'
      reqLink.click()
      URL.revokeObjectURL(reqUrl)

      const readme = generatePythonReadme(currentProject.name)
      const readmeBlob = new Blob([readme], { type: 'text/plain' })
      const readmeUrl = URL.createObjectURL(readmeBlob)
      const readmeLink = document.createElement('a')
      readmeLink.href = readmeUrl
      readmeLink.download = 'README.md'
      readmeLink.click()
      URL.revokeObjectURL(readmeUrl)
    }

    toast.success(`Interface exported as ${language.toUpperCase()}`)
  }

  const handleObjectEvent = (objectId: string, eventType: string) => {
    const obj = currentSlide.objects.find((o) => o.id === objectId)
    if (!obj) return

    const eventMapping = obj.events.find((e) => e.event === eventType)
    if (!eventMapping) return

    switch (eventMapping.action) {
      case 'toggle_visibility':
        updateObject(objectId, { visible: !obj.visible })
        break
      case 'change_color':
        if (eventMapping.params?.color) {
          updateObject(objectId, { fill: eventMapping.params.color as string })
        }
        break
      case 'change_opacity':
        if (typeof eventMapping.params?.opacity === 'number') {
          updateObject(objectId, { opacity: eventMapping.params.opacity })
        }
        break
      case 'move_to_position':
        if (typeof eventMapping.params?.x === 'number' && typeof eventMapping.params?.y === 'number') {
          updateObject(objectId, { x: eventMapping.params.x, y: eventMapping.params.y })
        }
        break
      case 'scale_object':
        if (typeof eventMapping.params?.scale === 'number') {
          updateObject(objectId, {
            width: obj.width * eventMapping.params.scale,
            height: obj.height * eventMapping.params.scale,
          })
        }
        break
      case 'rotate_object':
        if (typeof eventMapping.params?.rotation === 'number') {
          updateObject(objectId, { rotation: eventMapping.params.rotation })
        }
        break
      case 'show_message':
        if (eventMapping.params?.message) {
          toast.info(eventMapping.params.message as string)
        }
        break
      case 'play_sound':
        if (eventMapping.params?.asset_id) {
          const asset = currentProject.assets.find(a => a.id === eventMapping.params!.asset_id)
          if (asset?.dataUrl) {
            const audio = new Audio(asset.dataUrl)
            audio.play().catch(() => toast.error('Failed to play sound'))
          }
        }
        break
      case 'run_script':
        if (eventMapping.params?.script) {
          toast.info(`Script: ${eventMapping.params.script}`)
        }
        break
      case 'goto_slide':
        if (eventMapping.params?.slide_id) {
          setProject((p) => {
            const proj = p || DEMO_PROJECT
            return { ...proj, currentSlideId: eventMapping.params!.slide_id as string }
          })
          toast.success('Navigated to slide')
        }
        break
      case 'play_animation':
        setEditorState((s) => ({ ...s, isPlaying: true, currentTime: 0 }))
        break
      case 'call_callback':
        toast.info(`Callback: ${objectId}_${eventType}`)
        break
    }
  }

  useEffect(() => {
    if (!editorState.isPlaying) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
      return
    }

    const animate = (timestamp: number) => {
      if (lastTimeRef.current === 0) {
        lastTimeRef.current = timestamp
      }

      const delta = timestamp - lastTimeRef.current
      lastTimeRef.current = timestamp

      setEditorState((s) => {
        const newTime = s.currentTime + delta
        const maxDuration = Math.max(...currentSlide.animations.map((a) => a.duration), 3000)

        if (newTime >= maxDuration) {
          return { ...s, isPlaying: false, currentTime: 0 }
        }

        return { ...s, currentTime: newTime }
      })

      animationFrameRef.current = requestAnimationFrame(animate)
    }

    animationFrameRef.current = requestAnimationFrame(animate)

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [editorState.isPlaying, currentSlide.animations])

  useEffect(() => {
    if (editorState.isPlaying) {
      const animatedObjects = currentSlide.objects.map((obj) => {
        const relevantAnims = currentSlide.animations.filter((a) => a.objectId === obj.id)
        let animatedObj = { ...obj }
        relevantAnims.forEach((anim) => {
          animatedObj = applyAnimationToObject(animatedObj, anim, editorState.currentTime)
        })
        return animatedObj
      })
      updateSlide({ objects: animatedObjects })
    }
  }, [editorState.currentTime, editorState.isPlaying])

  const selectedObject = currentSlide.objects.find((obj) => obj.id === editorState.selectedObjectId)

  return (
    <div className="h-screen flex flex-col bg-background">
      <Toaster position="top-right" />
      <ExportDialog 
        open={showExportDialog} 
        onOpenChange={setShowExportDialog}
        onExport={handleExportWithLanguage}
      />
      <Toolbar
        tool={editorState.tool}
        isPreviewMode={editorState.isPreviewMode}
        isPlaying={editorState.isPlaying}
        onToolChange={(tool: ToolType) => setEditorState((s) => ({ ...s, tool }))}
        onPreviewToggle={() => setEditorState((s) => ({ ...s, isPreviewMode: !s.isPreviewMode }))}
        onPlayToggle={() => {
          setEditorState((s) => ({ ...s, isPlaying: !s.isPlaying }))
          lastTimeRef.current = 0
        }}
        onSave={handleSave}
        onExport={handleExport}
      />

      <div className="flex-1 flex overflow-hidden">
        <div className="w-64 border-r bg-card">
          <Tabs defaultValue="slides" className="h-full flex flex-col">
            <TabsList className="grid w-full grid-cols-2 rounded-none border-b">
              <TabsTrigger value="slides" className="text-xs">Slides</TabsTrigger>
              <TabsTrigger value="assets" className="text-xs">Assets</TabsTrigger>
            </TabsList>
            <TabsContent value="slides" className="flex-1 m-0">
              <SlidesPanel
                slides={currentProject.slides}
                currentSlideId={currentProject.currentSlideId}
                onSlideSelect={(id) => setProject((p) => {
                  const proj = p || DEMO_PROJECT
                  return { ...proj, currentSlideId: id }
                })}
                onSlideAdd={addSlide}
                onSlideDelete={deleteSlide}
              />
            </TabsContent>
            <TabsContent value="assets" className="flex-1 m-0">
              <AssetsPanel
                assets={currentProject.assets}
                onAssetAdd={addAsset}
                onAssetSelect={selectAsset}
              />
            </TabsContent>
          </Tabs>
        </div>

        <Canvas
          objects={currentSlide.objects}
          selectedObjectId={editorState.selectedObjectId}
          tool={editorState.tool}
          isPreviewMode={editorState.isPreviewMode}
          width={currentProject.canvasWidth}
          height={currentProject.canvasHeight}
          onObjectsChange={(objects) => updateSlide({ objects })}
          onObjectSelect={(id) => setEditorState((s) => ({ ...s, selectedObjectId: id }))}
          onObjectEvent={handleObjectEvent}
        />

        <LayersPanel
          objects={currentSlide.objects}
          selectedObjectId={editorState.selectedObjectId}
          onObjectSelect={(id) => setEditorState((s) => ({ ...s, selectedObjectId: id }))}
          onToggleVisibility={toggleVisibility}
        />

        <div className="flex flex-col">
          <PropertiesPanel
            object={selectedObject || null}
            onUpdate={(updates) => {
              if (editorState.selectedObjectId) {
                updateObject(editorState.selectedObjectId, updates)
              }
            }}
            onDelete={() => {
              if (editorState.selectedObjectId) {
                deleteObject(editorState.selectedObjectId)
              }
            }}
            onZIndexChange={(direction) => {
              if (editorState.selectedObjectId) {
                changeZIndex(editorState.selectedObjectId, direction)
              }
            }}
          />
          {selectedObject && (
            <div className="w-80 border-l border-t bg-card p-4 overflow-y-auto max-h-[50vh]">
              <EventsPanel
                events={selectedObject.events}
                onEventsChange={(events) => {
                  if (editorState.selectedObjectId) {
                    updateObject(editorState.selectedObjectId, { events })
                  }
                }}
                slides={currentProject.slides}
                assets={currentProject.assets}
              />
            </div>
          )}
        </div>
      </div>

      <TimelinePanel
        animations={currentSlide.animations}
        objects={currentSlide.objects}
        currentTime={editorState.currentTime}
        duration={3000}
        onAnimationsChange={(animations) => updateSlide({ animations })}
        onTimeChange={(time) => setEditorState((s) => ({ ...s, currentTime: time }))}
      />
    </div>
  )
}

export default App
