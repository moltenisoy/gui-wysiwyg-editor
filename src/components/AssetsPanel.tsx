import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card } from '@/components/ui/card'
import { Plus, Image as ImageIcon, SpeakerHigh } from '@phosphor-icons/react'
import type { Asset } from '@/lib/types'

interface AssetsPanelProps {
  assets: Asset[]
  onAssetAdd: (file: File) => void
  onAssetSelect: (asset: Asset) => void
}

export default function AssetsPanel({ assets, onAssetAdd, onAssetSelect }: AssetsPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onAssetAdd(file)
    }
  }

  return (
    <div className="h-full flex flex-col">
      <div className="p-3 border-b flex items-center justify-between">
        <h3 className="text-sm font-semibold">Assets</h3>
        <Button
          size="icon"
          variant="ghost"
          onClick={() => fileInputRef.current?.click()}
          className="h-7 w-7"
        >
          <Plus weight="bold" />
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,audio/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-2">
          {assets.length === 0 ? (
            <div className="text-xs text-muted-foreground text-center py-8">
              <ImageIcon size={32} className="mx-auto mb-2 opacity-50" />
              <div>No assets yet</div>
              <div className="mt-1">Click + to import images/audio</div>
            </div>
          ) : (
            assets.map((asset) => (
              <Card
                key={asset.id}
                className="p-2 cursor-pointer hover:bg-muted transition-colors"
                onClick={() => asset.type === 'image' && onAssetSelect(asset)}
              >
                {asset.type === 'image' ? (
                  <>
                    <div className="aspect-video bg-muted rounded overflow-hidden mb-2">
                      {asset.dataUrl && (
                        <img
                          src={asset.dataUrl}
                          alt={asset.name}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="text-xs font-medium truncate">{asset.name}</div>
                  </>
                ) : (
                  <div className="flex items-center gap-2 p-2">
                    <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center">
                      <SpeakerHigh weight="bold" className="text-primary" size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium truncate">{asset.name}</div>
                      <div className="text-[10px] text-muted-foreground">Audio File</div>
                    </div>
                  </div>
                )}
              </Card>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
