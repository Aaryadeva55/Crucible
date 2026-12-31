import Editor from '@monaco-editor/react'
import { Spinner } from '../ui'

const THEME_NAME = 'crucible-dark'

function defineCrucibleTheme(monaco) {
  monaco.editor.defineTheme(THEME_NAME, {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '667085', fontStyle: 'italic' },
      { token: 'keyword', foreground: 'fbbf24' },
      { token: 'string', foreground: '6ee7b7' },
      { token: 'number', foreground: '93c5fd' },
      { token: 'type', foreground: 'c4b5fd' },
    ],
    colors: {
      'editor.background': '#0e1116',
      'editor.foreground': '#e6ebf2',
      'editor.lineHighlightBackground': '#181c23',
      'editor.selectionBackground': '#f59e0b33',
      'editor.inactiveSelectionBackground': '#f59e0b1a',
      'editorCursor.foreground': '#f59e0b',
      'editorLineNumber.foreground': '#475467',
      'editorLineNumber.activeForeground': '#98a2b3',
      'editorIndentGuide.background1': '#1e2430',
      'editorIndentGuide.activeBackground1': '#323b4a',
      'editorWidget.background': '#181c23',
      'editorWidget.border': '#323b4a',
    },
  })
}

export default function CodeEditor({
  language,
  value,
  onChange,
  readOnly = false,
  height = '100%',
}) {
  return (
    <Editor
      height={height}
      language={language}
      value={value}
      theme={THEME_NAME}
      beforeMount={defineCrucibleTheme}
      onChange={(nextValue) => onChange?.(nextValue ?? '')}
      loading={
        <div className="flex h-full w-full items-center justify-center bg-surface-inset gap-2.5 text-sm text-text-muted">
          <Spinner size="sm" label="Loading editor" />
          <span>Loading editor...</span>
        </div>
      }
      options={{
        fontFamily:
          '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
        fontSize: 13,
        lineHeight: 22,
        tabSize: language === 'javascript' ? 2 : 4,
        insertSpaces: true,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        automaticLayout: true,
        readOnly,
        padding: { top: 14, bottom: 14 },
        renderLineHighlight: 'line',
        smoothScrolling: true,
        cursorBlinking: 'smooth',
        wordWrap: 'off',
        bracketPairColorization: { enabled: true },
        scrollbar: {
          verticalScrollbarSize: 8,
          horizontalScrollbarSize: 8,
        },
      }}
    />
  )
}
