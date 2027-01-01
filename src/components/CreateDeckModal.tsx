import { useState, type FormEvent } from 'react'
import type { VaultTheme } from '../types/vault'
import { Icon } from './Icons'

const ACCENT_PRESETS = [
  { label: '流金', hex: '#D4A359' },
  { label: '星蓝', hex: '#7BA8E8' },
  { label: '青翠', hex: '#6EC9A8' },
  { label: '紫晶', hex: '#B48CE8' },
  { label: '赤琥', hex: '#E08963' },
  { label: '胭脂', hex: '#D97B93' },
]

interface CreateDeckModalProps {
  theme: VaultTheme
  nextIndex: number
  onClose: () => void
  onCreate: (payload: {
    titleZh: string
    titleEn: string
    subtitle: string
    accent: string
    initialFiles: File[]
  }) => void
}

export function CreateDeckModal({
  theme,
  nextIndex,
  onClose,
  onCreate,
}: CreateDeckModalProps) {
  const [titleZh, setTitleZh] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [accent, setAccent] = useState(ACCENT_PRESETS[0].hex)
  const [files, setFiles] = useState<File[]>([])

  const isGallery = theme === 'gallery'

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const cleanTitle = titleZh.trim() || `私人藏盒 #${String(nextIndex).padStart(2, '0')}`
    onCreate({
      titleZh: cleanTitle,
      titleEn: `CUSTOM VAULT ${String(nextIndex).padStart(2, '0')}`,
      subtitle: subtitle.trim() || '本地持久典藏 · 支持图片与微动短视频',
      accent,
      initialFiles: files,
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/62 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-[440px] rounded-[22px] border p-6 shadow-2xl ${
          isGallery
            ? 'border-[#1C1916]/14 bg-[#F8F5EE] text-[#1C1916]'
            : 'border-[#E6C792]/18 bg-[#171310] text-[#F3ECE1]'
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <p
              className="font-mono-tech text-[10px] tracking-[0.2em] uppercase"
              style={{ color: accent }}
            >
              DECK {String(nextIndex).padStart(2, '0')} · NEW SLIPCASE
            </p>
            <h3 className="font-editorial mt-1 text-[21px] font-medium tracking-[0.06em]">
              新建典藏卡盒
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`rounded-full p-2 transition ${
              isGallery ? 'hover:bg-[#1C1916]/8' : 'hover:bg-white/10'
            }`}
            aria-label="关闭"
          >
            <Icon size={16}>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </Icon>
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <label className="block">
            <span className="text-[12px] opacity-70">卡盒名称</span>
            <input
              type="text"
              maxLength={28}
              value={titleZh}
              onChange={(e) => setTitleZh(e.target.value)}
              placeholder="例如：京都秋日胶片 / Krea2 新系列"
              autoFocus
              className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-[13px] focus:outline-none ${
                isGallery
                  ? 'border-[#1C1916]/16 bg-white text-[#1C1916] focus:border-[#8B6A3C]'
                  : 'border-white/12 bg-white/5 text-white focus:border-[#D4AF72]'
              }`}
            />
          </label>

          <label className="block">
            <span className="text-[12px] opacity-70">副标题 / 策展说明（选填）</span>
            <input
              type="text"
              maxLength={48}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="例如：2027 年随拍与光影实验"
              className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-[13px] focus:outline-none ${
                isGallery
                  ? 'border-[#1C1916]/16 bg-white text-[#1C1916] focus:border-[#8B6A3C]'
                  : 'border-white/12 bg-white/5 text-white focus:border-[#D4AF72]'
              }`}
            />
          </label>

          <div>
            <span className="text-[12px] opacity-70">烫金书脊饰色</span>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {ACCENT_PRESETS.map((p) => {
                const active = accent === p.hex
                return (
                  <button
                    key={p.hex}
                    type="button"
                    onClick={() => setAccent(p.hex)}
                    className={`flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-[11.5px] transition ${
                      active
                        ? isGallery
                          ? 'border-[#1C1916] bg-[#1C1916] text-white'
                          : 'border-white/75 bg-white/14 text-white'
                        : isGallery
                          ? 'border-[#1C1916]/14 hover:bg-[#1C1916]/6'
                          : 'border-white/10 hover:bg-white/6'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: p.hex }}
                    />
                    <span>{p.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <label
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-4 text-center transition ${
              isGallery
                ? 'border-[#1C1916]/20 bg-white/50 hover:border-[#8B6A3C]'
                : 'border-white/15 bg-white/[0.03] hover:border-[#D4AF72]/60'
            }`}
          >
            <input
              type="file"
              multiple
              accept="image/*,video/mp4,video/webm"
              className="hidden"
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
            />
            <Icon size={18} className="opacity-70">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </Icon>
            <span className="mt-1.5 text-[12px] font-medium">
              {files.length > 0 ? `已选择 ${files.length} 个文件` : '可选：顺便导入首批照片或微动视频'}
            </span>
            <span className="mt-0.5 text-[11px] opacity-55">
              支持 JPG / PNG / WebP / MP4，建盒后也可随时拖拽添加
            </span>
          </label>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className={`rounded-full px-4 py-2 text-[12px] transition ${
              isGallery ? 'hover:bg-[#1C1916]/8' : 'hover:bg-white/10'
            }`}
          >
            取消
          </button>
          <button
            type="submit"
            className={`rounded-full px-5 py-2 text-[12px] font-medium tracking-[0.06em] transition ${
              isGallery
                ? 'bg-[#1C1916] text-[#F8F5EE] hover:bg-[#332E28]'
                : 'bg-[#DFBD82] text-[#14100C] hover:bg-[#EBD09F]'
            }`}
          >
            上架新卡盒
          </button>
        </div>
      </form>
    </div>
  )
}
