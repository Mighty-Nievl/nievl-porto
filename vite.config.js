export default {
  base: './',
  // root: 'src', // Logic error: index.html is in root, not src
  build: {
    outDir: 'dist', // Logic error: was ../dist relative to src
    emptyOutDir: true
  }
}
