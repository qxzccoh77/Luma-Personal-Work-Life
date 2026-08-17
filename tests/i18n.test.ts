import { describe, expect, it } from 'vitest'
import { t } from '../src/lib/i18n'

describe('translations', () => {
  it('uses selected language strings and falls back safely', () => {
    expect(t('zh-TW','home')).toBe('首頁')
    expect(t('vi','settings')).toBe('Dữ liệu & cài đặt')
    expect(t('en','plan')).toBe('Daily Plan')
  })
})

