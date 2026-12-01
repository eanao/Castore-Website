// Renders every page of a PDF to slide-01.jpg, slide-02.jpg, ... using macOS PDFKit (no installs needed).
// Usage (on a Mac):  osascript -l JavaScript tools/render-report.js path/to/report.pdf OUT_DIR WIDTH [JPEG_QUALITY 0-1]
// The site uses three sizes: assets/report/hd 2880, assets/report 1440, assets/report/thumbs 400 (see README).
ObjC.import('Foundation'); ObjC.import('AppKit'); ObjC.import('PDFKit');
function run(argv) {
  const doc = $.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(argv[0]));
  const outDir = argv[1], W = parseFloat(argv[2]), Q = parseFloat(argv[3] || '0.82');
  const n = doc.pageCount; const log = [];
  for (let i = 0; i < n; i++) {
    const page = doc.pageAtIndex(i);
    const box = page.boundsForBox($.kPDFDisplayBoxMediaBox);
    const h = Math.round(box.size.height * W / box.size.width);
    const img = page.thumbnailOfSizeForBox($.NSMakeSize(W, h), $.kPDFDisplayBoxMediaBox);
    const rep = $.NSBitmapImageRep.imageRepWithData(img.TIFFRepresentation);
    const props = $.NSDictionary.dictionaryWithObjectForKey($.NSNumber.numberWithDouble(Q), $.NSImageCompressionFactor);
    const data = rep.representationUsingTypeProperties($.NSBitmapImageFileTypeJPEG, props);
    const name = outDir + '/slide-' + String(i + 1).padStart(2, '0') + '.jpg';
    data.writeToFileAtomically($(name), true);
    if (i === 0) log.push('pt ' + box.size.width + 'x' + box.size.height + ' px ' + rep.pixelsWide + 'x' + rep.pixelsHigh);
  }
  return 'pages ' + n + ' ' + log.join(' ');
}
