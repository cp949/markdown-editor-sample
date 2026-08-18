import { defaultUrlTransform } from 'react-markdown'

export function previewUrlTransform(value: string, key: string): string {
  // Why: 업로드한 이미지는 blob: URL로 삽입되는데, react-markdown의 기본
  // urlTransform은 blob:을 허용 목록에 포함하지 않아 렌더 직전에 제거해버린다.
  if ((key === 'href' || key === 'src') && value.toLowerCase().startsWith('blob:')) {
    return value
  }
  return defaultUrlTransform(value)
}
