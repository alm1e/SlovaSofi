// Photo strip in the lesson editor: crop, size and removal for every picture in a block.
(function (root) {
    'use strict';
    const copy = {
        ru: { crop: 'Обрезать', remove: 'Убрать фото', size: 'Размер фото', full: 'Во всю ширину', medium: 'Средний', small: 'Маленький', title: 'Обрезка фото', help: 'Потяните за углы рамки или передвиньте её. На клавиатуре: стрелки двигают рамку, Shift и стрелки меняют размер.', apply: 'Сохранить', cancel: 'Отмена', reset: 'Вся картинка', loading: 'Загружаю…', saving: 'Сохраняю…', error: 'Не удалось открыть фото для обрезки. Загрузите его файлом и попробуйте снова.', frame: 'Рамка обрезки', corner: 'Угол рамки' },
        ua: { crop: 'Обрізати', remove: 'Прибрати фото', size: 'Розмір фото', full: 'На всю ширину', medium: 'Середній', small: 'Малий', title: 'Обрізання фото', help: 'Потягніть за кути рамки або пересуньте її. На клавіатурі: стрілки рухають рамку, Shift і стрілки змінюють розмір.', apply: 'Зберегти', cancel: 'Скасувати', reset: 'Уся картинка', loading: 'Завантажую…', saving: 'Зберігаю…', error: 'Не вдалося відкрити фото для обрізання. Завантажте його файлом і спробуйте ще раз.', frame: 'Рамка обрізання', corner: 'Кут рамки' },
        en: { crop: 'Crop', remove: 'Remove photo', size: 'Photo size', full: 'Full width', medium: 'Medium', small: 'Small', title: 'Crop photo', help: 'Drag the corners or move the frame. On a keyboard, arrows move the frame and Shift with arrows resizes it.', apply: 'Save', cancel: 'Cancel', reset: 'Whole picture', loading: 'Loading…', saving: 'Saving…', error: 'This photo could not be opened for cropping. Upload it as a file and try again.', frame: 'Crop frame', corner: 'Frame corner' },
        sk: { crop: 'Orezať', remove: 'Odstrániť fotku', size: 'Veľkosť fotky', full: 'Na celú šírku', medium: 'Stredná', small: 'Malá', title: 'Orezanie fotky', help: 'Potiahnite rohy rámu alebo rám presuňte. Na klávesnici šípky rám posúvajú, Shift so šípkami mení veľkosť.', apply: 'Uložiť', cancel: 'Zrušiť', reset: 'Celý obrázok', loading: 'Načítavam…', saving: 'Ukladám…', error: 'Fotku sa nepodarilo otvoriť na orezanie. Nahrajte ju ako súbor a skúste znova.', frame: 'Orezávací rám', corner: 'Roh rámu' },
        kk: { crop: 'Қию', remove: 'Фотоны алып тастау', size: 'Фото өлшемі', full: 'Толық ені', medium: 'Орташа', small: 'Кішкентай', title: 'Фотоны қию', help: 'Жақтаудың бұрыштарын тартыңыз немесе оны жылжытыңыз. Пернетақтада көрсеткілер жылжытады, Shift пен көрсеткілер өлшемін өзгертеді.', apply: 'Сақтау', cancel: 'Болдырмау', reset: 'Бүкіл сурет', loading: 'Жүктелуде…', saving: 'Сақталуда…', error: 'Фотоны қию үшін ашу мүмкін болмады. Оны файл ретінде жүктеп, қайталап көріңіз.', frame: 'Қию жақтауы', corner: 'Жақтау бұрышы' }
    };
    const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
    const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

    // Picture addresses exactly as they are written in the block.
    function urls(content, plainLines = false) {
        const found = [...String(content || '').matchAll(/!\[[^\]\r\n]*\]\((https?:\/\/[^\s)]+)\)/gi)].map(match => match[1]);
        if (plainLines) String(content || '').split(/\r?\n/).forEach(line => { if (/^\s*https?:\/\/\S+\s*$/i.test(line)) found.push(line.trim()); });
        return [...new Set(found)];
    }
    function replaceUrl(content, from, to) { return String(content || '').split(from).join(to); }
    function removeUrl(content, url) {
        return String(content || '').split(/\r?\n/).flatMap(line => {
            if (line.trim() === url) return [];
            let next = line, start;
            while ((start = next.indexOf(`](${url})`)) >= 0) {
                const open = next.lastIndexOf('![', start);
                if (open < 0) break;
                next = next.slice(0, open) + next.slice(start + url.length + 3);
            }
            return next === line || next.trim() ? [next] : [];
        }).join('\n');
    }

    // Marks are stored per mille of the picture, so a crop moves and scales them; marks outside are dropped.
    function cropMarks(operations, area) {
        const x = value => (value - area.x * 1000) / area.w, y = value => (value - area.y * 1000) / area.h;
        const inside = (px, py) => px >= 0 && px <= 1000 && py >= 0 && py <= 1000;
        const box = item => {
            const left = x(item.x), top = y(item.y);
            if (left < -5 || top < -5 || left + item.w / area.w > 1005 || top + item.h / area.h > 1005) return null;
            // The same limits as in photo-annotations.js.
            const w = clamp(item.w / area.w, 20, 500), h = clamp(item.h / area.h, 10, 200);
            return { ...item, x: clamp(left, 0, 1000 - w), y: clamp(top, 0, 1000 - h), w, h };
        };
        const kept = new Set();
        const result = (operations || []).flatMap(item => {
            if (item.type === 'field-answer') return [item];
            if (item.points) {
                const points = item.points.map(point => [x(point[0]), y(point[1])]).filter(point => inside(...point));
                return points.length ? [{ ...item, points }] : [];
            }
            if (Number.isFinite(item.w)) {
                const next = box(item);
                if (!next) return [];
                if (item.mask) { const mask = box(item.mask); if (mask) next.mask = mask; else delete next.mask; }
                if (item.font) next.font = clamp(item.font / area.w, 6, 100);
                kept.add(item.id);
                return [next];
            }
            const next = { ...item, x: x(item.x), y: y(item.y) };
            return inside(next.x, next.y) ? [next] : [];
        });
        return result.filter(item => item.type !== 'field-answer' || kept.has(item.id));
    }

    async function loadBlob(url) {
        const response = await fetch(url, { cache: 'no-cache' });
        const blob = await response.blob();
        if (!response.ok || !blob.type.startsWith('image/')) throw Error('image');
        return blob;
    }

    // The largest centred frame of the wanted shape. slope turns a width share into a height share.
    function fitArea(width, height, ratio) {
        const slope = width / (height * ratio), w = Math.min(1, 1 / slope), h = Math.min(1, w * slope);
        return { x: (1 - w) / 2, y: (1 - h) / 2, w, h };
    }
    function resizeLocked(from, corner, dx, dy, slope, minimum) {
        const right = from.x + from.w, bottom = from.y + from.h, west = corner.includes('w'), north = corner.includes('n');
        const byWidth = west ? -dx : dx, byHeight = (north ? -dy : dy) / slope;
        const most = Math.min(west ? right : 1 - from.x, (north ? bottom : 1 - from.y) / slope);
        const w = clamp(from.w + (Math.abs(byWidth) > Math.abs(byHeight) ? byWidth : byHeight), Math.min(minimum, most), most), h = w * slope;
        return { x: west ? right - w : from.x, y: north ? bottom - h : from.y, w, h };
    }

    // Resolves with { file, area } or null when the teacher cancels. With a ratio the frame keeps that shape,
    // and "whole picture" adds empty margins instead of cutting.
    function openCrop(url, language, ratio = 0) {
        const t = copy[language] || copy.en, dialog = document.createElement('dialog');
        dialog.className = 'image-crop';
        dialog.setAttribute('aria-label', t.title);
        dialog.innerHTML = `<h3>${escape(t.title)}</h3><p class="hint">${escape(t.help)}</p>
            <div class="image-crop-stage" hidden><img alt="" draggable="false"><div class="image-crop-frame" tabindex="0" role="group" aria-label="${escape(t.frame)}">${['nw', 'ne', 'sw', 'se'].map(corner => `<span data-crop-corner="${corner}"></span>`).join('')}</div></div>
            <p data-crop-message role="status">${escape(t.loading)}</p>
            <div class="modal-actions"><button type="button" class="button secondary" data-crop-reset disabled>${escape(t.reset)}</button><button type="button" class="button secondary" data-crop-cancel>${escape(t.cancel)}</button><button type="button" class="button" data-crop-apply disabled>${escape(t.apply)}</button></div>`;
        document.body.append(dialog);
        const stage = dialog.querySelector('.image-crop-stage'), image = dialog.querySelector('img'), frame = dialog.querySelector('.image-crop-frame');
        const message = dialog.querySelector('[data-crop-message]'), apply = dialog.querySelector('[data-crop-apply]'), reset = dialog.querySelector('[data-crop-reset]');
        const minimum = .05;
        const all = { x: 0, y: 0, w: 1, h: 1 };
        let area = { ...all }, objectUrl = '', drag = null, whole = false;
        const fit = () => ratio ? fitArea(image.naturalWidth, image.naturalHeight, ratio) : { ...all };
        const unlockWhole = () => { if (whole) { whole = false; area = fit(); paint(); } };
        const paint = () => { for (const [name, value] of [['left', area.x], ['top', area.y], ['width', area.w], ['height', area.h]]) frame.style[name] = `${value * 100}%`; };
        const move = (from, dx, dy) => { area = { ...from, x: clamp(from.x + dx, 0, 1 - from.w), y: clamp(from.y + dy, 0, 1 - from.h) }; paint(); };
        const resize = (from, corner, dx, dy) => {
            if (ratio) { area = resizeLocked(from, corner, dx, dy, image.naturalWidth / (image.naturalHeight * ratio), minimum); paint(); return; }
            const right = from.x + from.w, bottom = from.y + from.h;
            const x = corner.includes('w') ? clamp(from.x + dx, 0, right - minimum) : from.x, y = corner.includes('n') ? clamp(from.y + dy, 0, bottom - minimum) : from.y;
            area = { x, y, w: corner.includes('e') ? clamp(from.w + dx, minimum, 1 - x) : right - x, h: corner.includes('s') ? clamp(from.h + dy, minimum, 1 - y) : bottom - y };
            paint();
        };
        frame.addEventListener('pointerdown', event => {
            if (event.button !== 0) return;
            event.preventDefault(); frame.focus(); unlockWhole();
            drag = { id: event.pointerId, x: event.clientX, y: event.clientY, area: { ...area }, corner: event.target.dataset.cropCorner || '' };
            frame.setPointerCapture(event.pointerId);
        });
        frame.addEventListener('pointermove', event => {
            if (drag?.id !== event.pointerId) return;
            const bounds = stage.getBoundingClientRect(), dx = (event.clientX - drag.x) / bounds.width, dy = (event.clientY - drag.y) / bounds.height;
            if (drag.corner) resize(drag.area, drag.corner, dx, dy); else move(drag.area, dx, dy);
        });
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(name => frame.addEventListener(name, () => { drag = null; }));
        frame.addEventListener('keydown', event => {
            const step = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, -.02], ArrowDown: [0, .02] }[event.key];
            if (!step) return;
            event.preventDefault(); unlockWhole();
            if (event.shiftKey) resize(area, 'se', ...step); else move(area, ...step);
        });
        reset.addEventListener('click', () => { area = { ...all }; whole = Boolean(ratio); paint(); });
        return new Promise(resolve => {
            let result = null;
            dialog.addEventListener('close', () => { if (objectUrl) URL.revokeObjectURL(objectUrl); dialog.remove(); resolve(result); });
            dialog.querySelector('[data-crop-cancel]').addEventListener('click', () => dialog.close());
            apply.addEventListener('click', async () => {
                const shape = image.naturalWidth / image.naturalHeight, pad = whole && Math.abs(shape / ratio - 1) > .01;
                if (area.w > .995 && area.h > .995 && !pad) { dialog.close(); return; }
                apply.disabled = true; message.textContent = t.saving;
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = Math.max(1, Math.round(area.w * image.naturalWidth)); canvas.height = Math.max(1, Math.round(area.h * image.naturalHeight));
                    if (pad) {
                        const { width, height } = canvas;
                        canvas.width = Math.round(Math.max(width, height * ratio)); canvas.height = Math.round(canvas.width / ratio);
                        canvas.getContext('2d').drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
                    } else canvas.getContext('2d').drawImage(image, area.x * image.naturalWidth, area.y * image.naturalHeight, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
                    const file = await new Promise((done, fail) => canvas.toBlob(blob => blob ? done(blob) : fail(Error('blob')), 'image/webp', .92));
                    result = { file, area }; dialog.close();
                } catch { message.textContent = t.error; apply.disabled = false; }
            });
            dialog.showModal();
            loadBlob(url).then(blob => {
                objectUrl = URL.createObjectURL(blob); image.src = objectUrl;
                return image.decode();
            }).then(() => { if (!dialog.isConnected) return; stage.hidden = false; message.textContent = ''; apply.disabled = reset.disabled = false; area = fit(); paint(); frame.focus(); })
                .catch(() => { message.textContent = t.error; });
        });
    }

    // hooks: language, content(), change(content, marks), upload(file), marks(), size(), resize(value), error(error), plainLines, sizes
    function mount(anchor, hooks) {
        const pictureLanguageField = (url, index) => {
            const tongues = root.SlovaLessonLanguages, words = tongues.text(hooks.language), own = tongues.pictureLanguage(url);
            return `<label class="image-strip-language">${escape(words.picture)} <select data-strip-language="${index}"><option value="">${escape(words.any)}</option>${tongues.languages.map(language => `<option value="${language}" ${language === own ? 'selected' : ''}>${tongues.names[language]}</option>`).join('')}</select></label>`;
        };
        const t = copy[hooks.language] || copy.en, strip = document.createElement('div');
        strip.className = 'image-strip'; anchor.after(strip);
        let shown = null, busy = false;
        function refresh() {
            const list = urls(hooks.content(), hooks.plainLines), signature = JSON.stringify(list);
            if (signature === shown) return;
            shown = signature; strip.hidden = !list.length;
            strip.innerHTML = `<div class="image-strip-items">${list.map((url, index) => `<figure><img src="${escape(url)}" alt="" loading="lazy"><figcaption><button type="button" class="button secondary small" data-strip-crop="${index}">${escape(t.crop)}</button><button type="button" class="mini-action" data-strip-remove="${index}" aria-label="${escape(t.remove)} ${index + 1}" title="${escape(t.remove)}">×</button>${hooks.plainLines && root.SlovaLessonLanguages ? pictureLanguageField(url, index) : ''}</figcaption></figure>`).join('')}</div>${hooks.sizes ? `<label class="image-strip-size">${escape(t.size)}<select data-strip-size>${['full', 'medium', 'small'].map(size => `<option value="${size}" ${hooks.size() === size ? 'selected' : ''}>${escape(t[size])}</option>`).join('')}</select></label>` : ''}`;
        }
        strip.addEventListener('change', event => {
            const field = event.target.closest('[data-strip-language]');
            if (!field) return;
            event.stopPropagation();
            const url = urls(hooks.content(), hooks.plainLines)[Number(field.dataset.stripLanguage)];
            hooks.change(replaceUrl(hooks.content(), url, root.SlovaLessonLanguages.setPictureLanguage(url, field.value))); refresh();
        });
        strip.addEventListener('change', event => { if (event.target.matches('[data-strip-size]')) { event.stopPropagation(); hooks.resize(event.target.value); } });
        strip.addEventListener('click', async event => {
            const list = urls(hooks.content(), hooks.plainLines);
            const remove = event.target.closest('[data-strip-remove]'), crop = event.target.closest('[data-strip-crop]');
            if (busy) return;
            if (remove) { hooks.change(removeUrl(hooks.content(), list[Number(remove.dataset.stripRemove)])); refresh(); return; }
            if (!crop) return;
            const url = list[Number(crop.dataset.stripCrop)];
            busy = true;
            try {
                const result = await openCrop(url, hooks.language);
                if (!result) return;
                strip.setAttribute('aria-busy', 'true');
                const next = await hooks.upload(result.file);
                if (!strip.isConnected || !urls(hooks.content(), hooks.plainLines).includes(url)) return;
                const marks = hooks.marks?.() || {}, own = Object.keys(marks).find(key => key === url || key === new URL(url).href);
                let nextMarks;
                if (own) { const { [own]: old, ...others } = marks; nextMarks = { ...others, [new URL(next).href]: cropMarks(old, result.area) }; }
                hooks.change(replaceUrl(hooks.content(), url, root.SlovaLessonLanguages ? root.SlovaLessonLanguages.setPictureLanguage(next, root.SlovaLessonLanguages.pictureLanguage(url)) : next), nextMarks); refresh();
            } catch (error) { hooks.error?.(error); }
            finally { busy = false; strip.removeAttribute('aria-busy'); }
        });
        refresh();
        return { refresh };
    }
    root.SlovaImageTools = { urls, replaceUrl, removeUrl, cropMarks, fitArea, resizeLocked, openCrop, mount };
    if (typeof module !== 'undefined') module.exports = root.SlovaImageTools;
})(typeof window !== 'undefined' ? window : globalThis);
