import { useEffect, useRef, useState } from 'react'
import './RichTextEditor.css'

function RichTextEditor({ value, onChange, placeholder = 'Enter text...' }) {
  const editorRef = useRef(null)
  const [linkUrl, setLinkUrl] = useState('')

  useEffect(() => {
    if (!editorRef.current) return
    if (document.activeElement !== editorRef.current && editorRef.current.innerHTML !== (value || '')) {
      editorRef.current.innerHTML = value || ''
    }
  }, [value])

  const applyFormat = (command, commandValue = null) => {
    editorRef.current?.focus()
    document.execCommand(command, false, commandValue)
    onChange(editorRef.current?.innerHTML || '')
  }

  const handleLink = () => {
    const url = window.prompt('Enter hyperlink URL', linkUrl || 'https://')
    if (!url) return
    setLinkUrl(url)
    applyFormat('createLink', url)
  }

  const handleInput = () => {
    onChange(editorRef.current?.innerHTML || '')
  }

  return (
    <div className="rich-text-editor-wrapper">
      <div className="rich-text-toolbar">
        <button type="button" onClick={() => applyFormat('bold')}><strong>B</strong></button>
        <button type="button" onClick={() => applyFormat('italic')}><em>I</em></button>
        <button type="button" onClick={() => applyFormat('underline')}><u>U</u></button>
        <button type="button" onClick={() => applyFormat('strikeThrough')}><s>S</s></button>
        <button type="button" onClick={() => applyFormat('formatBlock', 'H1')}>H1</button>
        <button type="button" onClick={() => applyFormat('formatBlock', 'H2')}>H2</button>
        <button type="button" onClick={() => applyFormat('insertUnorderedList')}>• List</button>
        <button type="button" onClick={() => applyFormat('insertOrderedList')}>1. List</button>
        <button type="button" onClick={handleLink}>Link</button>
        <button type="button" onClick={() => applyFormat('removeFormat')}>Clear</button>
      </div>

      <div
        ref={editorRef}
        className="rich-text-editor"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        data-placeholder={placeholder}
        onInput={handleInput}
        onBlur={handleInput}
      />
    </div>
  )
}

export default RichTextEditor

