import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Code, FileCode, FileJs, FileTs, FileHtml } from '@phosphor-icons/react'
import type { ExportLanguage } from '@/lib/types'

interface ExportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onExport: (language: ExportLanguage) => void
}

export default function ExportDialog({ open, onOpenChange, onExport }: ExportDialogProps) {
  const [selectedLanguage, setSelectedLanguage] = useState<ExportLanguage>('python')

  const handleExport = () => {
    onExport(selectedLanguage)
    onOpenChange(false)
  }

  const languages = [
    {
      value: 'python' as ExportLanguage,
      label: 'Python (Tkinter)',
      description: 'Generate Python code with Tkinter GUI framework',
      icon: <FileCode size={24} className="text-blue-600" />,
      extension: '.py'
    },
    {
      value: 'javascript' as ExportLanguage,
      label: 'JavaScript (Canvas API)',
      description: 'Generate vanilla JavaScript with HTML5 Canvas',
      icon: <FileJs size={24} className="text-yellow-600" />,
      extension: '.html + .js'
    },
    {
      value: 'typescript' as ExportLanguage,
      label: 'TypeScript (Canvas API)',
      description: 'Generate TypeScript code with HTML5 Canvas',
      icon: <FileTs size={24} className="text-blue-500" />,
      extension: '.html + .ts'
    },
    {
      value: 'html' as ExportLanguage,
      label: 'HTML/CSS',
      description: 'Generate static HTML with CSS styling',
      icon: <FileHtml size={24} className="text-orange-600" />,
      extension: '.html'
    },
    {
      value: 'react' as ExportLanguage,
      label: 'React (TypeScript)',
      description: 'Generate React component with TypeScript',
      icon: <Code size={24} className="text-cyan-500" />,
      extension: '.tsx'
    }
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Export Interface Code</DialogTitle>
          <DialogDescription>
            Choose the programming language and framework for your exported interface
          </DialogDescription>
        </DialogHeader>

        <RadioGroup value={selectedLanguage} onValueChange={(value) => setSelectedLanguage(value as ExportLanguage)}>
          <div className="space-y-3">
            {languages.map((lang) => (
              <div key={lang.value} className="flex items-start space-x-3">
                <RadioGroupItem value={lang.value} id={lang.value} className="mt-1" />
                <Label
                  htmlFor={lang.value}
                  className="flex items-start space-x-3 flex-1 cursor-pointer rounded-lg border p-4 hover:bg-accent transition-colors"
                >
                  <div className="mt-0.5">{lang.icon}</div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold">{lang.label}</p>
                      <span className="text-xs text-muted-foreground font-mono">{lang.extension}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{lang.description}</p>
                  </div>
                </Label>
              </div>
            ))}
          </div>
        </RadioGroup>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleExport}>
            Export Code
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
