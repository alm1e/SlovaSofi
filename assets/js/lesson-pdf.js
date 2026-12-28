// Reads a PDF in the browser: text by lines with their places, page pictures and cut-outs. Nothing is sent anywhere.
// pdf.js (assets/vendor/pdfjs) is loaded only when a teacher chooses a file.
(function (root) {
    'use strict';
    const base = typeof document !== 'undefined' && document.currentScript ? new URL('../vendor/pdfjs/', document.currentScript.src).href : '';
    let library;
    async function load() {
        library ||= import(base + 'pdf.js').then(pdfjs => { pdfjs.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.js'; return pdfjs; });
        try { return await library; } catch (error) { library = null; throw error; }
    }
    // Pieces of text -> lines. A wide empty space splits a line, so columns and table cells stay apart.
    function lines(items) {
        const pieces = items.filter(item => item.str.trim() && item.height > 0).sort((a, b) => a.y - b.y || a.x - b.x), result = [];
        for (const piece of pieces) {
            const row = result.findLast(item => Math.abs(item.y - piece.y) < Math.min(item.height, piece.height) * 0.5);
            if (row) row.pieces.push(piece); else result.push({ y: piece.y, height: piece.height, pieces: [piece] });
        }
        return result.flatMap(row => {
            const parts = [];
            row.pieces.sort((a, b) => a.x - b.x).forEach(piece => {
                const last = parts.at(-1), space = last ? piece.x - last.right : 0;
                if (last && space < piece.height * 2) {
                    last.text += (space > piece.height * 0.15 && !/\s$/.test(last.text) ? ' ' : '') + piece.str;
                    last.right = Math.max(last.right, piece.x + piece.width); last.y = Math.min(last.y, piece.y); last.height = Math.max(last.height, piece.height);
                } else parts.push({ text: piece.str, x: piece.x, y: piece.y, right: piece.x + piece.width, height: piece.height });
            });
            return parts.map(part => ({ text: part.text.replace(/\s+/g, ' ').trim(), x: part.x, y: part.y, width: part.right - part.x, height: part.height }));
        });
    }
    async function open(file) {
        const pdfjs = await load();
        const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), wasmUrl: base + 'wasm/', standardFontDataUrl: base + 'fonts/', isEvalSupported: false });
        const pdf = await task.promise, pages = [];
        for (let number = 1; number <= Math.min(pdf.numPages, 200); number++) {
            const page = await pdf.getPage(number), view = page.getViewport({ scale: 1 }), content = await page.getTextContent();
            pages.push({ page: number, width: view.width, height: view.height, lines: lines(content.items.filter(item => 'str' in item).map(item => {
                const [, , c, d, x, y] = pdfjs.Util.transform(view.transform, item.transform), height = Math.hypot(c, d);
                return { str: item.str, x, y: y - height, width: item.width, height };
            })) });
        }
        const draw = async (number, scale, area) => {
            const page = await pdf.getPage(number), box = area || { x: 0, y: 0, width: pages[number - 1].width, height: pages[number - 1].height };
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(box.width * scale)); canvas.height = Math.max(1, Math.round(box.height * scale));
            await page.render({ canvas, viewport: page.getViewport({ scale, offsetX: -box.x * scale, offsetY: -box.y * scale }), background: '#ffffff' }).promise;
            return canvas;
        };
        return {
            name: file.name, pages, draw, close: () => task.destroy(),
            // The cut-out is drawn anew, sharper than the page on the screen.
            async cut(number, area) {
                const canvas = await draw(number, Math.min(5, Math.max(2, 1200 / Math.max(area.width, area.height))), area);
                const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
                return new File([blob], `pdf-${number}.png`, { type: 'image/png' });
            }
        };
    }
    root.SlovaLessonPdf = { open, lines };
    if (typeof module !== 'undefined') module.exports = root.SlovaLessonPdf;
})(typeof window !== 'undefined' ? window : globalThis);
