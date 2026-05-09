import { Editor } from '@tinymce/tinymce-react'
import { useRef } from 'react'

function RichTextEditor({ value, onChange, placeholder = 'Enter text...' }) {
  const editorRef = useRef(null)

  return (
    <Editor
      apiKey="no-key" // TinyMCE community version
      ref={editorRef}
      value={value}
      onEditorChange={onChange}
      init={{
        height: 300,
        menubar: false,
        plugins: [
          'advlist', 'autolink', 'lists', 'link', 'image', 'charmap',
          'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
          'insertdatetime', 'media', 'table', 'paste', 'help', 'wordcount'
        ],
        toolbar: 'undo redo | formatselect | bold italic underline strikethrough | link image media | alignleft aligncenter alignright | bullist numlist | fullscreen | code help',
        content_style: `
          body {
            font-family: Arial, sans-serif;
            font-size: 14px;
            background-color: #fff;
            color: #333;
          }
          a { color: #0066cc; }
          code { background-color: #f5f5f5; padding: 2px 4px; border-radius: 3px; }
        `,
        placeholder: placeholder,
        relative_urls: false,
        remove_script_host: false,
        convert_urls: false,
        branding: false,
        statusbar: true,
        elementpath: false,
      }}
      onInit={(evt, editor) => (editorRef.current = editor)}
    />
  )
}

export default RichTextEditor
