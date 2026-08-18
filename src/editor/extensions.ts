import type { AnyExtension } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import { Code } from '@tiptap/extension-code'
import Image from '@tiptap/extension-image'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import Placeholder from '@tiptap/extension-placeholder'
import TaskItem from '@tiptap/extension-task-item'
import { Table } from '@tiptap/extension-table'
import { TableCell } from '@tiptap/extension-table-cell'
import { TableHeader } from '@tiptap/extension-table-header'
import { TableRow } from '@tiptap/extension-table-row'
import { BlockMath, InlineMath } from '@tiptap/extension-mathematics'
import { Markdown } from '@tiptap/markdown'
import { createLowlight, common } from 'lowlight'
import {
  createRawMarkdownHtmlBlock,
  createRawMarkdownHtmlInline,
  createRichMarkdownLiteral
} from '../markdown/raw-markdown-html'
import { createOrcaDetailsExtensions, getRichMarkdownPlaceholder } from './details-extension'
import { CodeBlock } from './CodeBlock'
import { safeReactNodeViewRenderer } from './safe-react-node-view-renderer'
import { DragSelectionGuard } from './drag-selection-guard'
import { RichMarkdownTaskList } from './task-list'
import type { RichMarkdownEditorCodec } from '../markdown/source-transport'

const lowlight = createLowlight(common)

const RichMarkdownLink = Link.extend({
  // Why: link의 priority가 code의 기본값(100)보다 낮아야 코드 스타일 라벨이
  // [`label`](href)로 직렬화된다.
  priority: 90
})

const RichMarkdownCode = Code.extend({
  excludes: 'code bold italic strike underline'
})

export function createRichMarkdownExtensions({
  codec,
  includePlaceholder = false
}: {
  codec: RichMarkdownEditorCodec
  includePlaceholder?: boolean
}): AnyExtension[] {
  const extensions: AnyExtension[] = [
    StarterKit.configure({
      link: false,
      code: false,
      codeBlock: false
    }),
    RichMarkdownCode,
    CodeBlockLowlight.extend({
      addNodeView() {
        return safeReactNodeViewRenderer(CodeBlock)
      }
    }).configure({
      lowlight,
      defaultLanguage: null
    }),
    RichMarkdownLink.configure({
      openOnClick: false,
      autolink: true,
      linkOnPaste: true
    }),
    Image.configure({
      allowBase64: true
    }),
    RichMarkdownTaskList,
    TaskItem.configure({
      nested: true
    }),
    ...createOrcaDetailsExtensions(),
    Table.configure({
      resizable: false
    }),
    TableRow,
    TableHeader,
    TableCell,
    InlineMath.configure({
      katexOptions: {
        throwOnError: false
      }
    }),
    BlockMath.configure({
      katexOptions: {
        displayMode: true,
        throwOnError: false
      }
    }),
    createRichMarkdownLiteral(codec.transport),
    createRawMarkdownHtmlInline(codec.transport),
    createRawMarkdownHtmlBlock(codec.transport),
    DragSelectionGuard,
    Markdown.configure({
      marked: codec.marked,
      markedOptions: {
        gfm: true
      }
    })
  ]

  if (includePlaceholder) {
    extensions.push(
      Placeholder.configure({
        includeChildren: true,
        placeholder: getRichMarkdownPlaceholder
      })
    )
  }

  return extensions
}
