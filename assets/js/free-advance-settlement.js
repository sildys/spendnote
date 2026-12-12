(function () {
    var root = document.getElementById('freeAdvanceSettlement');
    if (!root) return;

    var lp = document.body.getAttribute('data-lp') || 'unknown';
    var STORE = 'sn_free_advance_settlement_v1';
    var defaultTitle = root.getAttribute('data-title') || 'Cash Advance Settlement';
    var MIN_PRINT_ROWS = 6;

    function track(name, params) {
        if (typeof gtag === 'function') {
            var p = params || {};
            p.lp = lp;
            gtag('event', name, p);
        }
    }

    function today() {
        var d = new Date();
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    var CURRENCIES = '<option value="$">$</option><option value="€">€</option><option value="£">£</option><option value="CA$">CA$</option><option value="A$">A$</option><option value="AED ">AED</option><option value="₹">₹</option><option value="">Other</option>';

    root.innerHTML =
        '<div class="fr-grid">' +
            '<form class="fr-form" id="asForm" autocomplete="off" novalidate>' +
                '<div class="fr-row">' +
                    '<div class="fr-field"><label for="as-title">Sheet title</label><input id="as-title" name="title" maxlength="40"></div>' +
                    '<div class="fr-field"><label for="as-date">Settled on</label><input id="as-date" name="date" type="date"></div>' +
                '</div>' +
                '<div class="fr-row">' +
                    '<div class="fr-field"><label for="as-to">Advance given to</label><input id="as-to" name="to" maxlength="60" placeholder="e.g. Maria Lopez, production assistant"></div>' +
                    '<div class="fr-field"><label for="as-by">Given by</label><input id="as-by" name="by" maxlength="60" placeholder="e.g. Dan Ruiz, line producer"></div>' +
                '</div>' +
                '<div class="fr-row">' +
                    '<div class="fr-field"><label for="as-for">What it was for</label><input id="as-for" name="purpose" maxlength="70" placeholder="e.g. Shoot day, Oct 14: props and lunch"></div>' +
                    '<div class="fr-field"><label for="as-given">Date given</label><input id="as-given" name="given" type="date"></div>' +
                '</div>' +
                '<div class="fr-row">' +
                    '<div class="fr-field"><label for="as-adv">Advance amount</label><div class="fr-amount">' +
                        '<select id="as-cur" name="cur" aria-label="Currency">' + CURRENCIES + '</select>' +
                        '<input id="as-adv" name="adv" type="text" inputmode="decimal" placeholder="0.00" maxlength="14">' +
                    '</div></div>' +
                    '<div class="fr-field"><label for="as-back">Cash handed back</label><input id="as-back" name="back" type="text" inputmode="decimal" placeholder="Leave empty to fill in by hand" maxlength="14"></div>' +
                '</div>' +
                '<div class="cr-group">' +
                    '<div class="cr-group-head"><span><i class="fas fa-plus-circle"></i> Extra cash given later</span><span class="cr-sum" id="asExtraSum"></span></div>' +
                    '<div id="asExtra"></div>' +
                    '<button type="button" class="cr-add" id="asAddExtra"><i class="fas fa-plus"></i> Add cash given later</button>' +
                '</div>' +
                '<div class="cr-group">' +
                    '<div class="cr-group-head"><span><i class="fas fa-receipt"></i> What was spent</span><span class="cr-sum" id="asSpentSum"></span></div>' +
                    '<div id="asLines"></div>' +
                    '<button type="button" class="cr-add" id="asAdd"><i class="fas fa-plus"></i> Add a purchase</button>' +
                '</div>' +
                '<div class="fr-field"><label for="as-notes">Notes</label><input id="as-notes" name="notes" maxlength="120" placeholder="e.g. Taxi receipt lost, $12 confirmed by Dan"></div>' +
                '<div class="fr-actions">' +
                    '<button type="submit" class="btn btn-go btn-big"><i class="fas fa-print"></i> Print or save as PDF</button>' +
                    '<button type="button" class="fr-clear" id="asClear">Clear</button>' +
                '</div>' +
                '<p class="fr-hint"><i class="fas fa-circle-info"></i> To download a PDF, choose <b>&ldquo;Save as PDF&rdquo;</b> in the print window. Leave fields empty to print a blank sheet and fill it in by hand.</p>' +
            '</form>' +
            '<div class="fr-preview-wrap">' +
                '<div class="fr-preview-label"><i class="fas fa-eye"></i> Live preview</div>' +
                '<div id="frPreview"></div>' +
                '<div class="fr-upsell" id="frUpsell">' +
                    '<div><h3 id="frUpsellTitle">Handing out cash like this often?</h3>' +
                    '<p>In SpendNote the advance, every purchase and the cash that comes back are logged as they happen, with signatures on screen. The balance shows what should still be in hand at any moment.</p></div>' +
                    '<a href="/spendnote-signup" class="btn btn-white" data-cta="maker-upsell">Try it free for 14 days <i class="fas fa-arrow-right"></i></a>' +
                '</div>' +
            '</div>' +
        '</div>';

    var form = document.getElementById('asForm');
    var preview = document.getElementById('frPreview');
    var f = form.elements;
    var list = document.getElementById('asLines');
    var extraList = document.getElementById('asExtra');

    function parseAmount(v) {
        var s = String(v || '').replace(/[^0-9.,-]/g, '');
        if (!s || s === '-') return null;
        if (s.indexOf(',') > -1 && s.indexOf('.') === -1 && /,\d{1,2}$/.test(s)) s = s.replace(',', '.');
        s = s.replace(/,/g, '');
        var n = parseFloat(s);
        return isFinite(n) ? n : null;
    }

    function money(n, cur) {
        if (n == null) return '';
        var abs = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        return (n < -0.004 ? '\u2212' : '') + (cur || '') + abs;
    }

    function fmtDate(iso) {
        if (!iso) return '';
        var p = iso.split('-');
        var d = new Date(+p[0], +p[1] - 1, +p[2]);
        return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }

    function el(tag, cls, text) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }

    function addLine(desc, amount, target) {
        var into = target || list;
        var row = el('div', 'cr-line');
        var d = el('input');
        d.type = 'text';
        d.maxLength = 60;
        d.className = 'cr-desc';
        d.placeholder = into === extraList ? 'e.g. Wed, Oct 16: more for parking' : 'e.g. Props, hardware store';
        d.setAttribute('aria-label', into === extraList ? 'Extra cash description' : 'Purchase description');
        d.value = desc || '';
        var a = el('input');
        a.type = 'text';
        a.maxLength = 14;
        a.inputMode = 'decimal';
        a.className = 'cr-amt';
        a.placeholder = '0.00';
        a.setAttribute('aria-label', into === extraList ? 'Extra cash amount' : 'Amount');
        a.value = amount || '';
        var x = el('button', 'cr-del');
        x.type = 'button';
        x.setAttribute('aria-label', 'Remove line');
        x.innerHTML = '<i class="fas fa-xmark"></i>';
        row.appendChild(d);
        row.appendChild(a);
        row.appendChild(x);
        into.appendChild(row);
        return row;
    }

    function readLines(target) {
        var out = [];
        (target || list).querySelectorAll('.cr-line').forEach(function (r) {
            out.push({ desc: r.querySelector('.cr-desc').value.trim(), amount: r.querySelector('.cr-amt').value.trim() });
        });
        return out;
    }

    function data() {
        var d = {
            title: f.title.value.trim(), date: f.date.value, to: f.to.value.trim(), by: f.by.value.trim(),
            purpose: f.purpose.value.trim(), given: f.given.value, cur: f.cur.value, adv: f.adv.value.trim(),
            back: f.back.value.trim(), notes: f.notes.value.trim(), lines: readLines(), extra: readLines(extraList)
        };
        d.advance = parseAmount(d.adv);
        function total(lines) {
            var any = false;
            var t = lines.reduce(function (s, l) {
                var n = parseAmount(l.amount);
                if (n == null) return s;
                any = true;
                return s + n;
            }, 0);
            return any ? t : null;
        }
        d.spent = total(d.lines);
        d.extraTotal = total(d.extra);
        d.handed = d.advance == null ? null : d.advance + (d.extraTotal || 0);
        d.returned = parseAmount(d.back);
        d.due = d.handed == null ? null : d.handed - (d.spent || 0);
        d.open = (d.due == null || d.returned == null) ? null : d.due - d.returned;
        return d;
    }

    function blankOr(text, cls) {
        if (text) return el('span', cls, text);
        return el('span', 'fr-blank cr-blank');
    }

    function sumLine(label, value, cls) {
        var row = el('div', 'cr-r-sum-row' + (cls ? ' ' + cls : ''));
        row.appendChild(el('span', null, label));
        row.appendChild(value ? el('b', null, value) : el('span', 'fr-blank cr-blank cr-blank-num'));
        return row;
    }

    function metaLine(parent, label, value) {
        parent.appendChild(document.createTextNode(label + ': '));
        parent.appendChild(el('b', null, value || '____________'));
        parent.appendChild(el('br'));
    }

    function buildSheet(d) {
        var r = el('div', 'fr-receipt cr-report');

        var top = el('div', 'fr-r-top');
        var titleBox = el('div');
        titleBox.appendChild(el('div', 'fr-r-title', d.title || defaultTitle));
        if (d.purpose) titleBox.appendChild(el('div', 'cr-r-sub', d.purpose));
        top.appendChild(titleBox);
        var meta = el('div', 'fr-r-meta');
        metaLine(meta, 'Given', fmtDate(d.given));
        metaLine(meta, 'Settled', fmtDate(d.date));
        top.appendChild(meta);
        r.appendChild(top);

        var who = el('div', 'cr-r-sub as-r-who');
        who.appendChild(document.createTextNode('Given to: '));
        who.appendChild(el('b', null, d.to || '______________________'));
        who.appendChild(document.createTextNode('   \u00b7   Given by: '));
        who.appendChild(el('b', null, d.by || '______________________'));
        r.appendChild(who);

        var advRow = el('div', 'cr-r-open');
        advRow.appendChild(el('span', null, 'Advance given'));
        advRow.appendChild(blankOr(d.advance == null ? '' : money(d.advance, d.cur), 'cr-r-strong'));
        r.appendChild(advRow);

        var extraRows = d.extra.filter(function (l) { return l.desc || l.amount; });
        if (extraRows.length) {
            var ew = el('div', 'cr-r-block');
            var et = el('table', 'cr-r-table');
            var eh = el('tr');
            eh.appendChild(el('th', null, 'Extra cash given later'));
            eh.appendChild(el('th', 'cr-r-num', 'Amount'));
            et.appendChild(eh);
            extraRows.forEach(function (l) {
                var tr = el('tr');
                var n = parseAmount(l.amount);
                tr.appendChild(el('td', null, l.desc || ''));
                tr.appendChild(el('td', 'cr-r-num', n == null ? '' : money(n, d.cur)));
                et.appendChild(tr);
            });
            var ef = el('tr', 'cr-r-total-row');
            ef.appendChild(el('td', null, 'Total extra cash'));
            ef.appendChild(el('td', 'cr-r-num', d.extraTotal == null ? '' : money(d.extraTotal, d.cur)));
            et.appendChild(ef);
            ew.appendChild(et);
            r.appendChild(ew);
        }

        var wrap = el('div', 'cr-r-block');
        var t = el('table', 'cr-r-table');
        var head = el('tr');
        head.appendChild(el('th', null, 'What was spent'));
        head.appendChild(el('th', 'cr-r-num', 'Amount'));
        t.appendChild(head);
        var rows = d.lines.filter(function (l) { return l.desc || l.amount; });
        rows.forEach(function (l) {
            var tr = el('tr');
            var n = parseAmount(l.amount);
            tr.appendChild(el('td', null, l.desc || ''));
            tr.appendChild(el('td', 'cr-r-num', n == null ? '' : money(n, d.cur)));
            t.appendChild(tr);
        });
        for (var i = 0; i < Math.max(0, MIN_PRINT_ROWS - rows.length); i++) {
            var empty = el('tr', 'cr-r-empty');
            empty.appendChild(el('td'));
            empty.appendChild(el('td', 'cr-r-num'));
            t.appendChild(empty);
        }
        var foot = el('tr', 'cr-r-total-row');
        foot.appendChild(el('td', null, 'Total spent'));
        foot.appendChild(el('td', 'cr-r-num', d.spent == null ? '' : money(d.spent, d.cur)));
        t.appendChild(foot);
        wrap.appendChild(t);
        r.appendChild(wrap);

        var s = el('div', 'cr-r-summary');
        s.appendChild(sumLine('Advance given', d.advance == null ? '' : money(d.advance, d.cur)));
        if (extraRows.length || d.advance == null) {
            s.appendChild(sumLine('+ Extra cash given later', d.extraTotal == null ? '' : money(d.extraTotal, d.cur)));
            s.appendChild(sumLine('= Total handed over', d.handed == null || d.extraTotal == null ? '' : money(d.handed, d.cur)));
        }
        s.appendChild(sumLine('\u2212 Total spent', d.spent == null ? '' : money(d.spent, d.cur)));
        var dueLabel = d.due != null && d.due < -0.004 ? '= More than was handed over' : '= Cash that should come back';
        s.appendChild(sumLine(dueLabel, d.due == null ? '' : money(Math.abs(d.due), d.cur), 'cr-r-key'));
        s.appendChild(sumLine('Cash handed back', d.returned == null ? '' : money(d.returned, d.cur)));
        var resText = '';
        var resCls = '';
        if (d.open != null) {
            if (Math.abs(d.open) < 0.005) { resText = 'Settled'; resCls = 'cr-ok'; }
            else if (d.open > 0) { resText = 'Not accounted for ' + money(d.open, d.cur); resCls = 'cr-bad'; }
            else { resText = 'Check the amounts: ' + money(-d.open, d.cur) + ' more than was handed over'; resCls = 'cr-warn'; }
        }
        s.appendChild(sumLine('Result', resText, 'cr-r-key ' + resCls));
        r.appendChild(s);

        r.appendChild(el('div', 'fr-r-k cr-r-notes-k', 'Notes'));
        var notes = el('div', 'cr-r-notes');
        if (d.notes) notes.textContent = d.notes;
        else { notes.appendChild(el('span', 'fr-blank')); notes.appendChild(el('span', 'fr-blank')); }
        r.appendChild(notes);

        var sigs = el('div', 'fr-r-sigs');
        sigs.appendChild(el('div', 'fr-r-sig', 'Handed back by (signature)'));
        sigs.appendChild(el('div', 'fr-r-sig', 'Received by (signature)'));
        r.appendChild(sigs);

        var ft = el('div', 'fr-r-foot');
        ft.appendChild(document.createTextNode('Made with '));
        ft.appendChild(el('b', null, 'SpendNote'));
        ft.appendChild(document.createTextNode(' \u00b7 free cash advance settlement sheet at spendnote.app'));
        r.appendChild(ft);
        return r;
    }

    function render() {
        var d = data();
        document.getElementById('asSpentSum').textContent = d.spent == null ? '' : money(d.spent, d.cur);
        document.getElementById('asExtraSum').textContent = d.extraTotal == null ? '' : money(d.extraTotal, d.cur);
        preview.innerHTML = '';
        preview.appendChild(buildSheet(d));
    }

    function save() {
        var d = data();
        try {
            localStorage.setItem(STORE, JSON.stringify({
                title: d.title, date: d.date, to: d.to, by: d.by, purpose: d.purpose, given: d.given,
                cur: d.cur, adv: d.adv, back: d.back, notes: d.notes, lines: d.lines, extra: d.extra
            }));
        } catch (_) {}
    }

    function load() {
        var s = null;
        try { s = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (_) {}
        s = s || {};
        f.title.value = s.title || defaultTitle;
        f.date.value = s.date || today();
        f.to.value = s.to || '';
        f.by.value = s.by || '';
        f.purpose.value = s.purpose || '';
        f.given.value = s.given || '';
        if (s.cur != null) f.cur.value = s.cur;
        f.adv.value = s.adv || '';
        f.back.value = s.back || '';
        f.notes.value = s.notes || '';
        list.innerHTML = '';
        (s.lines && s.lines.length ? s.lines : [{}, {}, {}]).forEach(function (l) { addLine(l.desc, l.amount); });
        extraList.innerHTML = '';
        (s.extra || []).forEach(function (l) { addLine(l.desc, l.amount, extraList); });
    }

    var started = false;
    function changed() {
        if (!started) { started = true; track('free_settlement_start'); }
        render();
        save();
    }
    form.addEventListener('input', changed);
    form.addEventListener('change', function () { render(); save(); });

    document.getElementById('asAdd').addEventListener('click', function () {
        addLine().querySelector('.cr-desc').focus();
        render();
    });

    document.getElementById('asAddExtra').addEventListener('click', function () {
        addLine('', '', extraList).querySelector('.cr-desc').focus();
        render();
    });

    list.addEventListener('click', function (e) {
        var del = e.target.closest('.cr-del');
        if (!del) return;
        del.closest('.cr-line').remove();
        if (!list.children.length) addLine();
        changed();
    });

    extraList.addEventListener('click', function (e) {
        var del = e.target.closest('.cr-del');
        if (!del) return;
        del.closest('.cr-line').remove();
        changed();
    });

    document.getElementById('asClear').addEventListener('click', function () {
        try { localStorage.removeItem(STORE); } catch (_) {}
        load();
        render();
    });

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var d = data();
        var holder = document.getElementById('frPrint');
        if (!holder) {
            holder = document.createElement('div');
            holder.id = 'frPrint';
            document.body.appendChild(holder);
        }
        holder.innerHTML = '';
        holder.appendChild(buildSheet(d));
        var lines = d.lines.filter(function (l) { return l.amount; }).length;
        track('free_settlement_print', { lines: lines, filled: lines ? 'yes' : 'blank', settled: d.open == null ? 'unknown' : (Math.abs(d.open) < 0.005 ? 'yes' : 'no') });
        window.print();
        save();

        var up = document.getElementById('frUpsell');
        document.getElementById('frUpsellTitle').textContent = 'Done! Want the next advance to add itself up?';
        up.classList.remove('fr-pop');
        void up.offsetWidth;
        up.classList.add('fr-pop');
    });

    var section = document.getElementById('maker') || root;
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
            document.body.classList.toggle('fr-in-view', entries[0].isIntersecting);
        }).observe(section);
    }

    load();
    render();
})();
