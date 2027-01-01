import { useEffect, useRef, useState } from 'react'
import type { VaultItem, VaultTheme } from '../types/vault'
import { verifyCuratorPin } from '../utils/curatorAuth'
import { Icon } from './Icons'

interface CuratorModalProps {
  theme: VaultTheme
  isCurator: boolean
  hasCustomLayout: boolean
  hiddenBuiltInItems: Array<{ item: VaultItem; deckTitle: string }>
  onUnlock: (rememberDevice: boolean) => void
  onLock: () => void
  onResetLayout: () => void
  onRestoreBuiltInItem: (itemId: string) => void
  onRestoreAllBuiltIn: () => void
  onClose: () => void
}

export function CuratorModal({
  theme,
  isCurator,
  hasCustomLayout,
  hiddenBuiltInItems,
  onUnlock,
  onLock,
  onResetLayout,
  onRestoreBuiltInItem,
  onRestoreAllBuiltIn,
  onClose,
}: CuratorModalProps) {
  const isGallery = theme === 'gallery'
  const [pin, setPin] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [verifying, setVerifying] = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (!isCurator) {
      window.setTimeout(() => inputRef.current?.focus(), 40)
    }
  }, [isCurator])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const submitPin = async (candidate: string) => {
    if (verifying || candidate.length < 4) return
    setVerifying(true)
    setError(null)
    const ok = await verifyCuratorPin(candidate)
    setVerifying(false)
    if (ok) {
      onUnlock(remember)
      onClose()
    } else {
      setError('馆长口令不正确，请重试')
      setPin('')
      window.setTimeout(() => inputRef.current?.focus(), 40)
    }
  }

  const handlePinChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4)
    setPin(digits)
    setError(null)
    if (digits.length === 4) {
      void submitPin(digits)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/68 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-[440px] overflow-hidden rounded-[22px] border p-6 shadow-2xl ${
          isGallery
            ? 'border-[#1C1916]/14 bg-[#FAF7F0] text-[#1C1916]'
            : 'border-[#E6C792]/22 bg-[#171310] text-[#F3ECE1]'
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <p
              className={`font-mono-tech text-[10px] tracking-[0.22em] uppercase ${
                isGallery ? 'text-[#8B6A3C]' : 'text-[#D4AF72]'
              }`}
            >
              {isCurator ? 'CURATOR CONTROL · 馆长控制台' : 'CURATOR ACCESS · 馆长身份验证'}
            </p>
            <h3 className="font-editorial mt-1 text-[22px] font-medium tracking-[0.06em]">
              {isCurator ? '馆长管理模式已开启' : '解锁馆长管理权限'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭"
            className={`rounded-full p-1.5 transition ${
              isGallery ? 'hover:bg-[#1C1916]/8' : 'hover:bg-white/10'
            }`}
          >
            <Icon size={16}>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </Icon>
          </button>
        </div>

        {!isCurator ? (
          /* -------------------- LOCKED: 4-Digit PIN Form -------------------- */
          <form
            className="mt-5 flex flex-col gap-5"
            onSubmit={(e) => {
              e.preventDefault()
              void submitPin(pin)
            }}
          >
            <p className="text-[12.5px] leading-relaxed opacity-68">
              访客默认处于纯净赏览模式。输入 4 位馆长密码后，即可解锁
              <span className="font-medium opacity-100">
                新建卡盒、上传照片、删除任意藏品、下载原图/微动、自选封面与编辑笔记
              </span>
              。
            </p>

            {/* 4-Slot Tactile PIN Display backed by accessible input */}
            <div
              onClick={() => inputRef.current?.focus()}
              className="relative mx-auto flex w-full max-w-[270px] cursor-text items-center justify-between gap-3 py-1"
            >
              <input
                ref={inputRef}
                type="password"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={4}
                value={pin}
                onChange={(e) => handlePinChange(e.target.value)}
                aria-label="4位馆长密码"
                className="absolute inset-0 h-full w-full cursor-text opacity-0"
              />
              {[0, 1, 2, 3].map((slot) => {
                const filled = slot < pin.length
                const active = slot === pin.length && pin.length < 4
                return (
                  <div
                    key={slot}
                    className={`flex h-[58px] w-[58px] items-center justify-center rounded-[14px] border text-[22px] font-medium transition-all ${
                      error
                        ? 'border-[#E06253] bg-[#E06253]/8'
                        : active
                          ? isGallery
                            ? 'border-[#8B6A3C] bg-white shadow-sm'
                            : 'border-[#DFBD82] bg-[#241D16]'
                          : isGallery
                            ? 'border-[#1C1916]/16 bg-white/70'
                            : 'border-white/14 bg-white/[0.04]'
                    }`}
                  >
                    {filled ? (
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          isGallery ? 'bg-[#1C1916]' : 'bg-[#DFBD82]'
                        }`}
                      />
                    ) : null}
                  </div>
                )
              })}
            </div>

            {error && (
              <p className="text-center text-[12px] font-medium text-[#E06253]">{error}</p>
            )}

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-current/10 px-3.5 py-2.5 text-[12px]">
              <span className="opacity-80">在本设备记住馆长登录状态</span>
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 accent-[#C89F5D]"
              />
            </label>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className={`rounded-full px-4 py-2 text-[12px] transition ${
                  isGallery ? 'hover:bg-[#1C1916]/8' : 'hover:bg-white/10'
                }`}
              >
                保持访客模式
              </button>
              <button
                type="submit"
                disabled={pin.length < 4 || verifying}
                className={`rounded-full px-5 py-2 text-[12px] font-medium transition disabled:opacity-40 ${
                  isGallery
                    ? 'bg-[#1C1916] text-[#F8F5EE] hover:bg-[#332E28]'
                    : 'bg-[#DFBD82] text-[#14100C] hover:bg-[#EBD09F]'
                }`}
              >
                {verifying ? '验证中...' : '解锁馆长权限'}
              </button>
            </div>
          </form>
        ) : (
          /* -------------------- UNLOCKED: Curator Control + Recycle Bin -------------------- */
          <div className="mt-5 flex flex-col gap-5">
            <div
              className={`rounded-xl border p-3.5 text-[12px] leading-relaxed ${
                isGallery
                  ? 'border-[#8B6A3C]/24 bg-[#8B6A3C]/8 text-[#1C1916]/85'
                  : 'border-[#D4AF72]/24 bg-[#D4AF72]/8 text-[#F3ECE1]/85'
              }`}
            >
              当前已解锁全部馆长权限：可在首页<strong>拖拽或按键调整卡盒顺序</strong>、新建/删除卡盒，在卡盒与灯箱内
              <strong>拖拽排序照片、跨卡盒移动藏品、下载原图/壁纸裁切、自选封面与删除藏品</strong>。
            </div>

            {hasCustomLayout && (
              <div className="flex items-center justify-between rounded-xl border border-current/12 px-3.5 py-2.5 text-[12px]">
                <span className="opacity-80">已自定义卡盒或照片的顺序 / 归属</span>
                <button
                  type="button"
                  onClick={onResetLayout}
                  className={`rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                    isGallery
                      ? 'border-[#141312]/16 hover:bg-[#141312]/8'
                      : 'border-[#DFBD82]/35 text-[#EBD09F] hover:bg-[#DFBD82]/14'
                  }`}
                >
                  恢复默认排序
                </button>
              </div>
            )}

            {/* Built-In Artwork Recycle Bin */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono-tech text-[10px] tracking-[0.16em] uppercase opacity-60">
                  已移出内置藏品回收站 · RECYCLE BIN ({hiddenBuiltInItems.length})
                </span>
                {hiddenBuiltInItems.length > 0 && (
                  <button
                    type="button"
                    onClick={onRestoreAllBuiltIn}
                    className={`text-[11px] font-medium underline underline-offset-2 ${
                      isGallery ? 'text-[#8B6A3C]' : 'text-[#DFBD82]'
                    }`}
                  >
                    全部恢复
                  </button>
                )}
              </div>

              {hiddenBuiltInItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-current/12 px-4 py-4 text-center text-[11.5px] opacity-55">
                  回收站为空 · 被移出的内置藏品会暂存此处，随时可一键还原
                </div>
              ) : (
                <div className="max-h-[210px] space-y-2 overflow-y-auto pr-1">
                  {hiddenBuiltInItems.map(({ item, deckTitle }) => (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-3 rounded-xl border p-2 ${
                        isGallery
                          ? 'border-[#1C1916]/10 bg-white/70'
                          : 'border-white/10 bg-white/[0.04]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <img
                          src={item.thumbUrl}
                          alt={item.title}
                          className="h-10 w-10 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-[12.5px] font-medium">{item.title}</p>
                          <p className="truncate text-[10.5px] opacity-55">{deckTitle}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRestoreBuiltInItem(item.id)}
                        className={`shrink-0 rounded-full border px-3 py-1 text-[11px] transition ${
                          isGallery
                            ? 'border-[#1C1916]/16 hover:bg-[#1C1916]/8'
                            : 'border-[#DFBD82]/35 text-[#EBD09F] hover:bg-[#DFBD82]/14'
                        }`}
                      >
                        恢复上架
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-current/10 pt-4">
              <button
                type="button"
                onClick={() => {
                  onLock()
                  onClose()
                }}
                className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-[12px] transition ${
                  isGallery
                    ? 'border-[#B43B2B]/30 text-[#B43B2B] hover:bg-[#B43B2B]/8'
                    : 'border-[#F07868]/30 text-[#F07868] hover:bg-[#F07868]/12'
                }`}
              >
                <Icon size={13}>
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </Icon>
                <span>锁定退出馆长模式</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className={`rounded-full px-5 py-2 text-[12px] font-medium transition ${
                  isGallery
                    ? 'bg-[#1C1916] text-[#F8F5EE] hover:bg-[#332E28]'
                    : 'bg-[#DFBD82] text-[#14100C] hover:bg-[#EBD09F]'
                }`}
              >
                继续管理
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
