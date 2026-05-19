// TinyMCE editor configuration centralized for reuse
const editorConfig = {
  height: 300,
  menubar: false,
  plugins: ['link', 'lists', 'code'],
  toolbar: 'undo redo | bold italic underline | alignleft aligncenter alignright | bullist numlist | link | code',
  automatic_uploads: false,
  paste_data_images: false,
  branding: false,
  statusbar: true,
  // Use GPL key to avoid cloud-api validation prompts in local builds
  license_key: 'gpl',
}

export default editorConfig;
