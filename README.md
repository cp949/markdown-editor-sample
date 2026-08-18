# Orca Markdown Editor

Orca 프로젝트의 리치(WYSIWYG) + 미리보기 마크다운 에디터를 독립 실행 웹앱으로 떼어낸 데모/도구입니다.

## 실행

```bash
pnpm install
pnpm dev
```

## 범위와 제약

- **저장 없음**: 브라우저 메모리에만 문서가 존재합니다. 새로고침하면 초기화됩니다.
- **이미지는 세션 전용**: 이미지 버튼으로 삽입한 파일은 `URL.createObjectURL()`로 만든 blob URL을 참조합니다. 새로고침하거나 마크다운을 복사해 다른 곳에 붙여넣으면 이미지 참조가 깨집니다.
- **제외된 기능**: 문서 내부 링크(`[[...]]`), 리뷰 주석 오버레이, 슬래시 커맨드 메뉴, 슈퍼스크립트 링크, Monaco 기반 소스 모드, GitHub/Linear 연동, 저장/불러오기.

## 구조

- `src/markdown/` — 마크다운 ↔ Tiptap 왕복 보존 코덱(순수 로직, Orca `rich-markdown-source-transport.ts` 등에서 이식).
- `src/editor/` — Tiptap 기반 리치 에디터(확장, 코드블록 노드뷰, 툴바, 이미지 업로드).
- `src/preview/` — react-markdown 기반 읽기전용 미리보기.

## 테스트

```bash
pnpm test
```
