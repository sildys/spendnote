(function () {
    var root = document.getElementById('freeCashTurnIn');
    if (!root) return;

    var lp = document.body.getAttribute('data-lp') || 'unknown';
    var STORE = 'sn_free_cash_turn_in_v1';
    var defaultTitle = root.getAttribute('data-title') || 'Cash Turn-In Sheet';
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

    var CURRENCIES = '<option value="$">$</option><option value="€">€</option><option value="£">£</option><option value="CA$">CA$</option><option value="A$">A$</option><option value="₹">₹</option><option value="">Other</option>';

    root.innerHTML =
        '<div class="fr-grid">' +
            '<form class="fr-form" id="tiForm" autocomplete="off" novalidate>' +
                '<div class="fr-row">' +
                    '<div class="fr-field"><label for="ti-title">Sheet title</label><input id="ti-title" name="title" maxlength="40"></div>' +
                    '<div class="fr-field"><label for="ti-date">Date</label><input id="ti-date" name="date" type="date"></div>' +
                '</div>' +
                '<div class="fr-row">' +
                    '<div class="fr-field"><label for="ti-who">Tech / driver</label><input id="ti-who" name="who" maxlength="60" placeholder="e.g. Luis Ortega"></div>' +
                    '<div class="fr-field"><label for="ti-truck">Truck / route</label><input id="ti-truck" name="truck" maxlength="40" placeholder="e.g. Truck 3, north route"></div>' +
                '</div>' +
                '<div class="fr-row">' +
                    '<div class="fr-field"><label for="ti-to">Handed in to</label><input id="ti-to" name="to" maxlength="60" placeholder="e.g. Karen Wu, office"></div>' +
                    '<div class="fr-field"><label for="ti-float">Change float taken out</label><div class="fr-amount">' +
                        '<select id="ti-cur" name="cur" aria-label="Currency">' + CURRENCIES + '</select>' +
                        '<input id="ti-float" name="float" type="text" inputmode="decimal" placeholder="0.00 (optional)" maxlength="14">' +
                    '</div></div>' +
                '</div>' +
                '<div class="cr-group">' +
                    '<div class="cr-group-head"><span><i class="fas fa-arrow-down"></i> Cash collected from customers</span><span class="cr-sum" id="tiInSum"></span></div>' +
                    '<div id="tiIn"></div>' +
                    '<button type="button" class="cr-add" data-add="in"><i class="fas fa-plus"></i> Add a job</button>' +
                '</div>' +
                '<div class="cr-group">' +
                    '<div class="cr-group-head"><span><i class="fas fa-arrow-up"></i> Paid out of it</span><span class="cr-sum" id="tiOutSum"></span></div>' +
                    '<div id="tiOut"></div>' +
                    '<button type="button" class="cr-add" data-add="out"><i class="fas fa-plus"></i> Add a payment</button>' +
                '</div>' +
                '<div class="fr-row">' +
                    '<div class="fr-field"><label for="ti-count">Cash handed in</label><input id="ti-count" name="count" type="text" inputmode="decimal" placeholder="Leave empty to count by hand" maxlength="14"></div>' +
                    '<div class="fr-field"><label for="ti-notes">Notes</label><input id="ti-notes" name="notes" maxlength="120" placeholder="e.g. Job 1047 paid by card, not cash"></div>' +
                '</div>' +
                '<div class="fr-actions">' +
                    '<button type="submit" class="btn btn-go btn-big"><i class="fas fa-print"></i> Print or save as PDF</button>' +
                    '<button type="button" class="fr-clear" id="tiClear">Clear</button>' +
                '</div>' +
                '<p class="fr-hint"><i class="fas fa-circle-info"></i> To download a PDF, choose <b>&ldquo;Save as PDF&rdquo;</b> in the print window. Leave fields empty to print a blank sheet for the truck.</p>' +
            '</form>' +
            '<div class="fr-preview-wrap">' +
                '<div class="fr-preview-label"><i class="fas fa-eye"></i> Live preview</div>' +
                '<div id="frPreview"></div>' +
                '<div class="fr-upsell" id="frUpsell">' +
                    '<div><h3 id="frUpsellTitle">Techs collecting cash every day?</h3>' +
                    '<p>In SpendNote the tech writes each receipt on a phone and the customer signs on screen. At the end of the day the hand-in is signed too, and you see every tech&rsquo;s cash from wherever you are.</p></div>' +
                    '<a href="/spendnote-signup" class="btn btn-white" data-cta="maker-upsell">Try it free for 14 days <i class="fas fa-arrow-right"></i></a>' +
                '</div>' +
            '</div>' +
        '</div>';

    var form = document.getElementById('tiForm');
    var preview = document.getElementById('frPreview');
    var f = form.elements;
    var lists = { in: document.getElementById('tiIn'), out: document.getElementById('tiOut') };
    var PH = { in: 'e.g. Job 1042, Smith: pest treatment', out: 'e.g. Dump fee' };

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
        return d.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
    }

    function el(tag, cls, text) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }

    function addLine(kind, desc, amount) {
        var row = el('div', 'cr-line');
        var d = el('input');
        d.type = 'text';
        d.maxLength = 60;
        d.className = 'cr-desc';
        d.placeholder = PH[kind];
        d.setAttribute('aria-label', kind === 'in' ? 'Job or customer' : 'Payment description');
        d.value = desc || '';
        var a = el('input');
        a.type = 'text';
        a.maxLength = 14;
        a.inputMode = 'decimal';
        a.className = 'cr-amt';
        a.placeholder = '0.00';
        a.setAttribute('aria-label', 'Amount');
        a.value = amount || '';
        var x = el('button', 'cr-del');
        x.type = 'button';
        x.setAttribute('aria-label', 'Remove line');
        x.innerHTML = '<i class="fas fa-xmark"></i>';
        row.appendChild(d);
        row.appendChild(a);
        row.appendChild(x);
        lists[kind].appendChild(row);
        return row;
    }

    function readLines(kind) {
        var out = [];
        lists[kind].querySelectorAll('.cr-line').forEach(function (r) {
            out.push({ desc: r.querySelector('.cr-desc').value.trim(), amount: r.querySelector('.cr-amt').value.trim() });
        });
        return out;
    }

    function sum(lines) {
        var any = false;
        var total = lines.reduce(function (s, l) {
            var n = parseAmount(l.amount);
            if (n == null) return s;
            any = true;
            return s + n;
        }, 0);
        return any ? total : null;
    }

    function data() {
        var d = {
            title: f.title.value.trim(), date: f.date.value, who: f.who.value.trim(), truck: f.truck.value.trim(),
            to: f.to.value.trim(), cur: f.cur.value, float: f.float.value.trim(), count: f.count.value.trim(),
            notes: f.notes.value.trim(), ins: readLines('in'), outs: readLines('out')
        };
        d.nFloat = parseAmount(d.float);
        d.totalIn = sum(d.ins);
        d.totalOut = sum(d.outs);
        d.expected = (d.nFloat == null && d.totalIn == null && d.totalOut == null) ? null : (d.nFloat || 0) + (d.totalIn || 0) - (d.totalOut || 0);
        d.counted = parseAmount(d.count);
        d.diff = (d.counted == null || d.expected == null) ? null : d.counted - d.expected;
        return d;
    }

    function table(label, totalLabel, lines, total, cur) {
        var wrap = el('div', 'cr-r-block');
        var t = el('table', 'cr-r-table');
        var head = el('tr');
        head.appendChild(el('th', null, label));
        head.appendChild(el('th', 'cr-r-num', 'Amount'));
        t.appendChild(head);
        var rows = lines.filter(function (l) { return l.desc || l.amount; });
        rows.forEach(function (l) {
            var tr = el('tr');
            var n = parseAmount(l.amount);
            tr.appendChild(el('td', null, l.desc || ''));
            tr.appendChild(el('td', 'cr-r-num', n == null ? '' : money(n, cur)));
            t.appendChild(tr);
        });
        var min = label === 'Paid out of it' ? 2 : MIN_PRINT_ROWS;
        for (var i = 0; i < Math.max(0, min - rows.length); i++) {
            var empty = el('tr', 'cr-r-empty');
            empty.appendChild(el('td'));
            empty.appendChild(el('td', 'cr-r-num'));
            t.appendChild(empty);
        }
        var foot = el('tr', 'cr-r-total-row');
        foot.appendChild(el('td', null, totalLabel));
        foot.appendChild(el('td', 'cr-r-num', total == null ? '' : money(total, cur)));
        t.appendChild(foot);
        wrap.appendChild(t);
        return wrap;
    }

    function sumLine(label, value, cls) {
        var row = el('div', 'cr-r-sum-row' + (cls ? ' ' + cls : ''));
        row.appendChild(el('span', null, label));
        row.appendChild(value ? el('b', null, value) : el('span', 'fr-blank cr-blank cr-blank-num'));
        return row;
    }

    function buildSheet(d) {
        var r = el('div', 'fr-receipt cr-report');

        var top = el('div', 'fr-r-top');
        var titleBox = el('div');
        titleBox.appendChild(el('div', 'fr-r-title', d.title || defaultTitle));
        var sub = [d.who, d.truck].filter(Boolean).join(' \u00b7 ');
        if (sub) titleBox.appendChild(el('div', 'cr-r-sub', sub));
        top.appendChild(titleBox);
        var meta = el('div', 'fr-r-meta');
        meta.appendChild(document.createTextNode('Date: '));
        meta.appendChild(el('b', null, fmtDate(d.date) || '____________'));
        meta.appendChild(el('br'));
        meta.appendChild(document.createTextNode('Handed in to: '));
        meta.appendChild(el('b', null, d.to || '____________'));
        top.appendChild(meta);
        r.appendChild(top);

        r.appendChild(table('Cash collected from customers', 'Total collected', d.ins, d.totalIn, d.cur));
        r.appendChild(table('Paid out of it', 'Total paid out', d.outs, d.totalOut, d.cur));

        var s = el('div', 'cr-r-summary');
        s.appendChild(sumLine('Change float taken out', d.nFloat == null ? '' : money(d.nFloat, d.cur)));
        s.appendChild(sumLine('+ Total collected', d.totalIn == null ? '' : money(d.totalIn, d.cur)));
        s.appendChild(sumLine('\u2212 Total paid out', d.totalOut == null ? '' : money(d.totalOut, d.cur)));
        s.appendChild(sumLine('= Cash that should be handed in', d.expected == null ? '' : money(d.expected, d.cur), 'cr-r-key'));
        s.appendChild(sumLine('Cash handed in', d.counted == null ? '' : money(d.counted, d.cur)));
        var diffText = '';
        var diffCls = '';
        if (d.diff != null) {
            if (Math.abs(d.diff) < 0.005) { diffText = 'Matches'; diffCls = 'cr-ok'; }
            else if (d.diff > 0) { diffText = 'Over ' + money(d.diff, d.cur); diffCls = 'cr-warn'; }
            else { diffText = 'Short ' + money(-d.diff, d.cur); diffCls = 'cr-bad'; }
        }
        s.appendChild(sumLine('Over / (short)', diffText, 'cr-r-key ' + diffCls));
        r.appendChild(s);

        r.appendChild(el('div', 'fr-r-k cr-r-notes-k', 'Notes'));
        var notes = el('div', 'cr-r-notes');
        if (d.notes) notes.textContent = d.notes;
        else { notes.appendChild(el('span', 'fr-blank')); notes.appendChild(el('span', 'fr-blank')); }
        r.appendChild(notes);

        var sigs = el('div', 'fr-r-sigs');
        sigs.appendChild(el('div', 'fr-r-sig', 'Handed in by (signature)'));
        sigs.appendChild(el('div', 'fr-r-sig', 'Received by (signature)'));
        r.appendChild(sigs);

        var ft = el('div', 'fr-r-foot');
        ft.appendChild(document.createTextNode('Made with '));
        ft.appendChild(el('b', null, 'SpendNote'));
        ft.appendChild(document.createTextNode(' \u00b7 free cash turn-in sheet at spendnote.app'));
        r.appendChild(ft);
        return r;
    }

    function render() {
        var d = data();
        document.getElementById('tiInSum').textContent = d.totalIn == null ? '' : money(d.totalIn, d.cur);
        document.getElementById('tiOutSum').textContent = d.totalOut == null ? '' : money(d.totalOut, d.cur);
        preview.innerHTML = '';
        preview.appendChild(buildSheet(d));
    }

    function save() {
        var d = data();
        try {
            localStorage.setItem(STORE, JSON.stringify({
                title: d.title, date: d.date, who: d.who, truck: d.truck, to: d.to, cur: d.cur, float: d.float,
                count: d.count, notes: d.notes, ins: d.ins, outs: d.outs
            }));
        } catch (_) {}
    }

    function fillLines(kind, lines) {
        lists[kind].innerHTML = '';
        var dflt = kind === 'in' ? [{}, {}, {}] : [{}];
        (lines && lines.length ? lines : dflt).forEach(function (l) { addLine(kind, l.desc, l.amount); });
    }

    function load() {
        var s = null;
        try { s = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (_) {}
        var sameDay = s && s.date === today();
        f.title.value = (s && s.title) || defaultTitle;
        f.date.value = today();
        f.who.value = (s && s.who) || '';
        f.truck.value = (s && s.truck) || '';
        f.to.value = (s && s.to) || '';
        if (s && s.cur != null) f.cur.value = s.cur;
        f.float.value = (s && s.float) || '';
        if (sameDay) {
            f.count.value = s.count || '';
            f.notes.value = s.notes || '';
            fillLines('in', s.ins);
            fillLines('out', s.outs);
        } else {
            f.count.value = '';
            f.notes.value = '';
            fillLines('in');
            fillLines('out');
        }
    }

    var started = false;
    function changed() {
        if (!started) { started = true; track('free_turnin_start'); }
        render();
        save();
    }
    form.addEventListener('input', changed);
    form.addEventListener('change', function () { render(); save(); });

    form.addEventListener('click', function (e) {
        var add = e.target.closest('[data-add]');
        if (add) {
            addLine(add.getAttribute('data-add')).querySelector('.cr-desc').focus();
            render();
            return;
        }
        var del = e.target.closest('.cr-del');
        if (del) {
            var line = del.closest('.cr-line');
            var list = line.parentNode;
            line.remove();
            if (!list.children.length) addLine(list === lists.in ? 'in' : 'out');
            changed();
        }
    });

    document.getElementById('tiClear').addEventListener('click', function () {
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
        var lines = d.ins.filter(function (l) { return l.amount; }).length;
        track('free_turnin_print', { lines: lines, filled: lines ? 'yes' : 'blank', matched: d.diff == null ? 'unknown' : (Math.abs(d.diff) < 0.005 ? 'yes' : 'no') });
        window.print();
        save();

        var up = document.getElementById('frUpsell');
        document.getElementById('frUpsellTitle').textContent = 'Done! Want each tech\u2019s cash on your phone instead?';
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
