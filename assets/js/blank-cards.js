(function () {
    const copy = {
        ru:['Картинки с пропусками','Слова для перетаскивания','Дополнительные слова через /','Правильное слово','Ссылка на картинку','Добавить карточку','или загрузите изображение','Выберите слово и нажмите на поле или перетащите его. Слова можно вернуть в общий набор.','Введите слово и добавьте картинку.'],
        ua:['Малюнки з пропусками','Слова для перетягування','Додаткові слова через /','Правильне слово','Посилання на малюнок','Додати картку','або завантажте зображення','Виберіть слово та натисніть на поле або перетягніть його. Слова можна повернути до набору.','Введіть слово та додайте малюнок.'],
        en:['Picture gaps','Draggable word bank','Extra words separated by /','Correct word','Image URL','Add card','or upload an image','Select a word and a field, or drag it. Words can be returned to the bank.','Enter a word and add an image.'],
        sk:['Obrázky s medzerami','Slová na presúvanie','Ďalšie slová oddelené /','Správne slovo','Odkaz na obrázok','Pridať kartičku','alebo nahrajte obrázok','Vyberte slovo a pole alebo ho presuňte. Slová môžete vrátiť do ponuky.','Zadajte slovo a pridajte obrázok.'],
        kk:['Бос орындары бар суреттер','Сүйреуге арналған сөздер','Қосымша сөздер / арқылы','Дұрыс сөз','Сурет сілтемесі','Карточка қосу','немесе сурет жүктеңіз','Сөзді таңдап, өрісті басыңыз немесе сүйреңіз. Сөздерді жинаққа қайтаруға болады.','Сөзді енгізіп, сурет қосыңыз.']
    };
    const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
    function render(html,words,layout,language) {
        const labels=copy[language]||copy.ru,list=[...(words||[])];
        // A space after a picture would become an empty line in the card.
        if(layout==='cards')html=html.replace(/(<img\b[^>]*>)(?:&nbsp;|\s)+/gi,'$1');
        for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}
        return `<div data-blank-board class="gap-board ${layout==='cards'?'gap-card-grid':''}">${list.length?`<p class="gap-help">${labels[7]}</p><div class="gap-word-bank" data-gap-bank>${list.map(word=>`<button type="button" draggable="true" data-gap-word="${esc(word)}">${esc(word)}</button>`).join('')}</div>`:''}<div class="gap-content">${html}</div></div>`;
    }
    const gapSelector = '[data-blank-answer], [data-answer-index]';
    const refreshers = new WeakMap();

    function bindWordBank(board, bank) {
        const inputs = [...board.querySelectorAll(gapSelector)];
        const tokens = [...bank.querySelectorAll('[data-gap-word]')];
        let selected = null, drag = null, target = null;
        const reviewing = () => Boolean(board.closest('[data-preview-live]'));
        const writable = input => input && !input.readOnly && !input.disabled && !reviewing();

        function refresh() {
            const used = new Map();
            inputs.forEach(input => {
                const value = input.value.trim();
                if (value) used.set(value, (used.get(value) || 0) + 1);
                input.draggable = Boolean(value) && writable(input);
                input.style.setProperty('--gap-inline-width', `${Math.min(18, Math.max(7, Array.from(value).length + 2))}ch`);
            });
            tokens.forEach(token => {
                const word = token.dataset.gapWord;
                const remaining = used.get(word) || 0;
                if (remaining) used.set(word, remaining - 1);
                token.toggleAttribute('data-gap-used', remaining > 0);
                token.disabled = reviewing() || remaining > 0;
                token.draggable = !token.disabled;
                token.setAttribute('aria-pressed', String(selected === token && !token.disabled));
            });
            if (selected?.disabled) selected = null;
        }

        function highlight(input) {
            if (target === input) return;
            target?.classList.remove('gap-drop-target');
            target = input;
            target?.classList.add('gap-drop-target');
        }

        function cancelDrag() {
            drag = null;
            highlight(null);
        }

        function write(updates) {
            const changed = [];
            for (const [input, value] of updates) {
                if (input.value === value) continue;
                input.value = value;
                input.classList.remove('blank-correct', 'blank-incorrect');
                input.setAttribute('aria-invalid', 'false');
                changed.push(input);
            }
            selected = null;
            cancelDrag();
            refresh();
            changed.forEach(input => input.dispatchEvent(new Event('input', { bubbles: true })));
        }

        function place(input, word, from) {
            if (!writable(input) || (from && !writable(from))) return;
            const updates = [[input, word]];
            if (from && from !== input) updates.push([from, input.value]);
            write(updates);
        }

        function startDrag(event, word, from = null) {
            if (!event.dataTransfer || !word || reviewing()) {
                event.preventDefault();
                return;
            }
            selected = null;
            drag = { word, from };
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData('text/plain', word);
            refresh();
        }

        tokens.forEach(token => {
            let touch = null, ignoreClick = false;
            token.addEventListener('pointerdown', event => {
                ignoreClick = false;
                if (!['touch', 'pen'].includes(event.pointerType) || !event.isPrimary || token.disabled) return;
                touch = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
                token.setPointerCapture(event.pointerId);
            });
            const gapAtPointer = event => {
                const input = document.elementFromPoint(event.clientX, event.clientY)?.closest(gapSelector);
                return input && board.contains(input) && writable(input) ? input : null;
            };
            token.addEventListener('pointermove', event => {
                if (touch?.id !== event.pointerId || token.disabled) return;
                if (!touch.moved && Math.hypot(event.clientX - touch.x, event.clientY - touch.y) < 8) return;
                touch.moved = true;
                token.classList.add('gap-dragging');
                highlight(gapAtPointer(event));
            });
            function endTouch(event) {
                if (touch?.id !== event.pointerId) return;
                const moved = touch.moved;
                touch = null;
                token.classList.remove('gap-dragging');
                highlight(null);
                if (!moved) return;
                ignoreClick = true;
                selected = null;
                const input = event.type === 'pointerup' ? gapAtPointer(event) : null;
                if (input && !token.disabled) place(input, token.dataset.gapWord);
                else refresh();
            }
            ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => token.addEventListener(type, endTouch));
            token.addEventListener('click', event => {
                if (ignoreClick && event.detail > 0) return;
                if (token.disabled) return;
                selected = selected === token ? null : token;
                refresh();
            });
            token.addEventListener('dragstart', event => {
                if (touch) event.preventDefault();
                else startDrag(event, token.dataset.gapWord);
            });
            token.addEventListener('dragend', cancelDrag);
        });

        inputs.forEach(input => {
            const cardsOnly = input.hasAttribute('data-gap-card-only');
            input.addEventListener('input', refresh);
            if (cardsOnly) input.addEventListener('beforeinput', event => event.preventDefault());
            input.addEventListener('pointerdown', event => {
                if (cardsOnly || !selected || !writable(input) || !['touch', 'pen'].includes(event.pointerType)) return;
                event.preventDefault();
                place(input, selected.dataset.gapWord);
            });
            input.addEventListener('click', () => {
                if (selected) place(input, selected.dataset.gapWord);
                else if (cardsOnly && input.value && writable(input)) write([[input, '']]);
            });
            input.addEventListener('keydown', event => {
                if (event.isComposing || !writable(input)) return;
                if (cardsOnly && ['Backspace', 'Delete'].includes(event.key)) {
                    event.preventDefault();
                    if (input.value) write([[input, '']]);
                    return;
                }
                if (event.key !== 'Enter' || !selected) return;
                event.preventDefault();
                event.stopPropagation();
                place(input, selected.dataset.gapWord);
            });
            input.addEventListener('dragstart', event => startDrag(event, input.value, input));
            input.addEventListener('dragend', cancelDrag);
            input.addEventListener('dragover', event => {
                if (!drag || !writable(input)) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
                highlight(input);
            });
            input.addEventListener('dragleave', () => { if (target === input) highlight(null); });
            input.addEventListener('drop', event => {
                if (!drag || !writable(input)) return;
                event.preventDefault();
                place(input, drag.word, drag.from);
            });
        });
        bank.addEventListener('dragover', event => {
            if (drag?.from) {
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
            }
        });
        bank.addEventListener('drop', event => {
            if (!writable(drag?.from)) return;
            event.preventDefault();
            write([[drag.from, '']]);
        });
        board.addEventListener('keydown', event => {
            if (event.key !== 'Escape' || !selected) return;
            event.stopPropagation();
            selected = null;
            refresh();
        });
        refreshers.set(board, refresh);
        refresh();
    }

    // One frame for every picture of a task: square, or 3:2 when all of them are wide, like flags.
    function isWide(images) {
        return images.length > 0 && images.every(image => image.naturalWidth > image.naturalHeight * 1.25);
    }
    function fitPictures(board) {
        const images = [...board.querySelectorAll('.gap-content img')];
        const update = () => {
            const loaded = images.filter(image => image.complete);
            if (loaded.length === images.length) board.classList.toggle('gap-cards-wide', isWide(loaded.filter(image => image.naturalWidth)));
        };
        images.forEach(image => {
            image.loading = 'eager';
            if (!image.complete) ['load', 'error'].forEach(type => image.addEventListener(type, update, { once: true }));
        });
        update();
    }

    function bind(root) {
        root.querySelectorAll('.gap-card-grid').forEach(fitPictures);
        root.querySelectorAll('[data-blank-board]').forEach(board => {
            const bank = board.querySelector('[data-gap-bank]');
            if (bank && !refreshers.has(board)) bindWordBank(board, bank);
        });
    }

    function refresh(root) {
        root.querySelectorAll('[data-blank-board]').forEach(board => refreshers.get(board)?.());
    }

    window.SlovaBlankCards = { render, bind, refresh, isWide, copy };
})();
