import { useNavigate } from 'react-router-dom'
import { getAudioManager } from '@/services/audio-manager'
import { useState } from 'react'
import { usePreferencesStore } from '@store/preferences-store'
import { useGameplaySettingsStore } from '@store/gameplay-settings-store'
import { DIFFICULTIES, DIFFICULTY_INFO } from '@/player-control/difficulty'
import { GAME_SPEEDS } from '@/player-control/game-speed'
import { KEY_ACTIONS, keyDisplayLabel, isAssignableKey, findKeyConflicts } from '@/player-control/keybindings'
import type { KeyAction } from '@/player-control/keybindings'
import { useGraphicsStore } from '@store/graphics-store'
import type { GraphicsQuality } from '@/game3d/quality'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export function GameSettingsScreen(): JSX.Element {
  const navigate = useNavigate()
  const language = usePreferencesStore((state) => state.language)
  const theme = usePreferencesStore((state) => state.theme)
  const setLanguage = usePreferencesStore((state) => state.setLanguage)
  const setTheme = usePreferencesStore((state) => state.setTheme)
  const [volume, setVolume] = useState(0.8)
  const [muted, setMuted] = useState(false)

  const difficulty = useGameplaySettingsStore((state) => state.difficulty)
  const setDifficulty = useGameplaySettingsStore((state) => state.setDifficulty)
  const gameSpeed = useGameplaySettingsStore((state) => state.gameSpeed)
  const setGameSpeed = useGameplaySettingsStore((state) => state.setGameSpeed)
  const startInPlanningMode = useGameplaySettingsStore((state) => state.startInPlanningMode)
  const setStartInPlanningMode = useGameplaySettingsStore((state) => state.setStartInPlanningMode)
  const keyBindings = useGameplaySettingsStore((state) => state.keyBindings)
  const rebindKey = useGameplaySettingsStore((state) => state.rebindKey)
  const resetKeyBindings = useGameplaySettingsStore((state) => state.resetKeyBindings)
  const graphicsQuality = useGraphicsStore((state) => state.quality)
  const setGraphicsQuality = useGraphicsStore((state) => state.setQuality)
  const { reducedMotion, toggleReducedMotion } = useReducedMotion()

  const [listeningFor, setListeningFor] = useState<KeyAction | null>(null)
  const [rebindError, setRebindError] = useState<string | null>(null)

  const isArabic = language === 'ar'
  const copy = isArabic
    ? { title: 'الإعدادات', subtitle: 'خصص تجربة الاستكشاف', appearance: 'المظهر', language: 'اللغة', theme: 'الوضع', light: 'فاتح', dark: 'داكن', audio: 'الصوت', volume: 'مستوى الصوت', mute: 'كتم كل الأصوات', back: 'رجوع', mouse: 'اسحب بالماوس للنظر · الأسهم للتحرك', gameplay: 'التحكم في اللعب', difficulty: 'الصعوبة', speed: 'سرعة اللعب', planning: 'ابدأ المهمة في وضع التخطيط (بدون مؤقت)', motion: 'تقليل الحركة', controls: 'لوحة المفاتيح', controlsHint: 'اضغط على زر ثم اضغط المفتاح الجديد', listening: 'اضغط مفتاحًا…', reset: 'استعادة الافتراضي' }
    : { title: 'Settings', subtitle: 'Customize your exploration experience', appearance: 'Appearance', language: 'Language', theme: 'Theme', light: 'Light', dark: 'Dark', audio: 'Audio', volume: 'Volume', mute: 'Mute all sounds', back: 'Back', mouse: 'Drag with the mouse to look · Arrow keys to move', gameplay: 'Gameplay', difficulty: 'Difficulty', speed: 'Game speed', planning: 'Start missions in planning mode (no timer)', motion: 'Reduce motion', controls: 'Keyboard controls', controlsHint: 'Click a key, then press the new key', listening: 'Press a key…', reset: 'Reset to defaults' }

  function handleVolumeChange(value: number): void { setVolume(value); getAudioManager().setVolume(value) }
  function handleMuteToggle(): void { const next = !muted; setMuted(next); getAudioManager().setMuted(next) }

  function handleCaptureKey(action: KeyAction, event: React.KeyboardEvent): void {
    event.preventDefault()
    event.stopPropagation()
    const key = event.key
    if (!isAssignableKey(key)) {
      setRebindError(`"${key}" cannot be used. Try a letter, number, Enter or Space.`)
      setListeningFor(null)
      return
    }
    const conflicts = findKeyConflicts(keyBindings, key, action)
    if (conflicts.length > 0) {
      const names = conflicts.map((c) => KEY_ACTIONS.find((a) => a.id === c)?.label ?? c).join(', ')
      setRebindError(`"${keyDisplayLabel(event.key.toLowerCase())}" is already used by ${names}.`)
      setListeningFor(null)
      return
    }
    const ok = rebindKey(action, key)
    setRebindError(ok ? null : 'That key could not be assigned.')
    setListeningFor(null)
  }

  return (
    <main className="sh-settings-page" dir={isArabic ? 'rtl' : 'ltr'}>
      <section className="sh-settings-card">
        <div className="sh-settings-header"><span className="sh-settings-icon">⚙</span><h1>{copy.title}</h1><p>{copy.subtitle}</p></div>
        <div className="sh-settings-section"><span className="sh-settings-label">{copy.appearance}</span>
          <div className="sh-settings-row"><div><strong>{copy.language}</strong><small>{isArabic ? 'العربية' : 'English'}</small></div><div className="sh-segmented"><button type="button" className={language === 'en' ? 'selected' : ''} onClick={() => setLanguage('en')}>EN</button><button type="button" className={language === 'ar' ? 'selected' : ''} onClick={() => setLanguage('ar')}>عربي</button></div></div>
          <div className="sh-settings-row"><div><strong>{copy.theme}</strong><small>{theme === 'light' ? copy.light : copy.dark}</small></div><div className="sh-segmented"><button type="button" className={theme === 'light' ? 'selected' : ''} onClick={() => setTheme('light')}>☀ {copy.light}</button><button type="button" className={theme === 'dark' ? 'selected' : ''} onClick={() => setTheme('dark')}>☾ {copy.dark}</button></div></div>
          <div className="sh-settings-row"><div><strong>{copy.motion}</strong><small>{reducedMotion ? 'On' : 'Off'}</small></div><button className={`sh-switch ${reducedMotion ? 'on' : ''}`} type="button" role="switch" aria-checked={reducedMotion} aria-label={copy.motion} onClick={toggleReducedMotion}><span /></button></div>
          <div className="sh-settings-row"><div><strong>{isArabic ? 'جودة الرسومات' : 'Graphics quality'}</strong><small>{isArabic ? 'منخفض للأجهزة الضعيفة، عالي للأجهزة القوية' : 'Low for older laptops, High for shadows and effects'}</small></div><div className="sh-segmented">{(['low', 'medium', 'high'] as readonly GraphicsQuality[]).map((q) => <button key={q} type="button" className={graphicsQuality === q ? 'selected' : ''} onClick={() => setGraphicsQuality(q)}>{q === 'low' ? (isArabic ? 'منخفض' : 'Low') : q === 'medium' ? (isArabic ? 'متوسط' : 'Medium') : (isArabic ? 'عالي' : 'High')}</button>)}</div></div>
          <p className="sh-control-tip">🖱 {copy.mouse}</p>
        </div>

        <div className="sh-settings-section"><span className="sh-settings-label">{copy.gameplay}</span>
          <div className="sh-settings-row"><div><strong>{copy.difficulty}</strong><small>{DIFFICULTY_INFO[difficulty].description}</small></div><div className="sh-segmented">{DIFFICULTIES.map((d) => <button key={d} type="button" className={difficulty === d ? 'selected' : ''} onClick={() => setDifficulty(d)}>{DIFFICULTY_INFO[d].label}</button>)}</div></div>
          <div className="sh-settings-row"><div><strong>{copy.speed}</strong><small>{gameSpeed === 1 ? 'Normal' : 'Fast'}</small></div><div className="sh-segmented">{GAME_SPEEDS.map((s) => <button key={s} type="button" className={gameSpeed === s ? 'selected' : ''} onClick={() => setGameSpeed(s)}>{s}x</button>)}</div></div>
          <div className="sh-settings-row"><div><strong>{copy.planning}</strong><small>{startInPlanningMode ? 'On' : 'Off'}</small></div><button className={`sh-switch ${startInPlanningMode ? 'on' : ''}`} type="button" role="switch" aria-checked={startInPlanningMode} aria-label={copy.planning} onClick={() => setStartInPlanningMode(!startInPlanningMode)}><span /></button></div>
        </div>

        <div className="sh-settings-section"><span className="sh-settings-label">{copy.controls}</span>
          <p className="sh-control-tip">⌨ {copy.controlsHint}</p>
          {KEY_ACTIONS.map((action) => (
            <div className="sh-settings-row" key={action.id}>
              <div><strong>{action.label}</strong><small>{action.description}</small></div>
              <button
                type="button"
                className="sh-keybinding-btn"
                aria-label={`${action.label} key`}
                onClick={() => { setListeningFor(action.id); setRebindError(null) }}
                onKeyDown={(e) => { if (listeningFor === action.id) handleCaptureKey(action.id, e) }}
                onBlur={() => { if (listeningFor === action.id) setListeningFor(null) }}
              >
                {listeningFor === action.id ? copy.listening : keyDisplayLabel(keyBindings[action.id])}
              </button>
            </div>
          ))}
          {rebindError !== null && <p className="sh-control-tip" role="alert" style={{ color: '#EF4444' }}>{rebindError}</p>}
          <button type="button" className="sh-settings-back" style={{ marginTop: 4 }} onClick={() => { resetKeyBindings(); setRebindError(null) }}>{copy.reset}</button>
        </div>

        <div className="sh-settings-section"><span className="sh-settings-label">{copy.audio}</span><label className="sh-volume-label" htmlFor="settings-volume">{copy.volume}: {Math.round(volume * 100)}%</label><input id="settings-volume" type="range" min={0} max={1} step={0.05} value={volume} onChange={(event) => handleVolumeChange(Number(event.target.value))} /><div className="sh-settings-row"><strong>{copy.mute}</strong><button className={`sh-switch ${muted ? 'on' : ''}`} type="button" role="switch" aria-checked={muted} onClick={handleMuteToggle}><span /></button></div></div>
        <button className="sh-settings-back" type="button" onClick={() => navigate(-1)}>← {copy.back}</button>
      </section>
    </main>
  )
}
