(function () {
    var root = document.getElementById('freeDepositLog');
    if (!root) return;

    var lp = document.body.getAttribute('data-lp') || 'unknown';
    var STORE = 'sn_free_deposit_log_v1';
    var defaultTitle = root.getAttribute('data-title') || 'Bank Deposit Record';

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
            '<form class="fr-form" id="dlForm" autocomplete="off" novalidate>' +
                '<div class="fr-row">' +
                    '<div class="fr-field"><label for="dl-title">Sheet title</label><input id="dl-title" name="title" maxlength="40"></div>' +
                    '<div class="fr-field"><label for="dl-date">Date</label><input id="dl-date" name="date" type="date"></div>' +
                '</div>' +
                '<div class="fr-row">' +
                    '<div class="fr-field"><label for="dl-loc">Business / location</label><input id="dl-loc" name="loc" maxlength="60" placeholder="e.g. Main Street Café"></div>' +
                    '<div class="fr-field"><label for="dl-period">Sales covered</label><input id="dl-period" name="period" maxlength="40" placeholder="e.g. Friday, Oct 16"></div>' +
                '</div>' +
                '<div class="fr-row">' +
                    '<div class="fr-field"><label for="dl-cash">Cash in the bag</label><div class="fr-amount">' +
                        '<select id="dl-cur" name="cur" aria-label="Currency">' + CURRENCIES + '</select>' +
                        '<input id="dl-cash" name="cash" type="text" inputmode="decimal" placeholder="0.00" maxlength="14">' +
                    '</div></div>' +
                    '<div class="fr-field"><label for="dl-checks">Checks in the bag</label><input id="dl-checks" name="checks" type="text" inputmode="decimal" placeholder="0.00 (optional)" maxlength="14"></div>' +
                '</div>' +
                '<div class="fr-row">' +
                    '<div class="fr-field"><label for="dl-bag">Bag or slip number</label><input id="dl-bag" name="bag" maxlength="30" placeholder="e.g. 004417"></div>' +
                    '<div class="fr-field"><label for="dl-time">Taken to the bank at</label><input id="dl-time" name="time" maxlength="30" placeholder="e.g. Sat 9:40 am"></div>' +
                '</div>' +
                '<div class="fr-row">' +
                    '<div class="fr-field"><label for="dl-prep">Counted by</label><input id="dl-prep" name="prep" maxlength="50" placeholder="e.g. Jasmine, closing manager"></div>' +
                    '<div class="fr-field"><label for="dl-ver">Checked by</label><input id="dl-ver" name="ver" maxlength="50" placeholder="e.g. Theo, shift lead"></div>' +
                '</div>' +
                '<div class="fr-row">' +
                    '<div class="fr-field"><label for="dl-taken">Taken to the bank by</label><input id="dl-taken" name="taken" maxlength="50" placeholder="e.g. Theo"></div>' +
                    '<div class="fr-field"><label for="dl-bank">Amount the bank confirmed</label><input id="dl-bank" name="bank" type="text" inputmode="decimal" placeholder="Fill in when the bank slip comes back" maxlength="14"></div>' +
                '</div>' +
                '<div class="fr-field"><label for="dl-notes">Notes</label><input id="dl-notes" name="notes" maxlength="120" placeholder="e.g. Night drop, bank slip checked Monday"></div>' +
                '<div class="fr-actions">' +
                    '<button type="submit" class="btn btn-go btn-big"><i class="fas fa-print"></i> Print or save as PDF</button>' +
                    '<button type="button" class="fr-clear" id="dlClear">Clear</button>' +
                '</div>' +
                '<p class="fr-hint"><i class="fas fa-circle-info"></i> To download a PDF, choose <b>&ldquo;Save as PDF&rdquo;</b> in the print window. Print it when the bag is sealed, and write the bank&rsquo;s amount on it when the slip comes back.</p>' +
            '</form>' +
            '<div class="fr-preview-wrap">' +
                '<div class="fr-preview-label"><i class="fas fa-eye"></i> Live preview</div>' +
                '<div id="frPreview"></div>' +
                '<div class="fr-upsell" id="frUpsell">' +
                    '<div><h3 id="frUpsellTitle">Making a deposit every day?</h3>' +
                    '<p>In SpendNote the deposit is logged as it leaves the cash box, signed on screen by the person counting and the person taking it. Every location&rsquo;s deposits are in one list.</p></div>' +
                    '<a href="/spendnote-signup" class="btn btn-white" data-cta="maker-upsell">Try it free for 14 days <i class="fas fa-arrow-right"></i></a>' +
                '</div>' +
            '</div>' +
        '</div>';

    var form = document.getElementById('dlForm');
    var preview = document.getElementById('frPreview');
    var f = form.elements;
    var FIELDS = ['title', 'date', 'loc', 'period', 'cur', 'cash', 'checks', 'bag', 'time', 'prep', 'ver', 'taken', 'bank', 'notes'];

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

    function data() {
        var d = {};
        FIELDS.forEach(function (k) { d[k] = String(f[k].value || '').trim(); });
        d.cur = f.cur.value;
        d.nCash = parseAmount(d.cash);
        d.nChecks = parseAmount(d.checks);
        d.total = (d.nCash == null && d.nChecks == null) ? null : (d.nCash || 0) + (d.nChecks || 0);
        d.nBank = parseAmount(d.bank);
        d.diff = (d.total == null || d.nBank == null) ? null : d.nBank - d.total;
        return d;
    }

    function sumLine(label, value, cls) {
        var row = el('div', 'cr-r-sum-row' + (cls ? ' ' + cls : ''));
        row.appendChild(el('span', null, label));
        row.appendChild(value ? el('b', null, value) : el('span', 'fr-blank cr-blank cr-blank-num'));
        return row;
    }

    function infoRow(t, label, value) {
        var tr = el('tr');
        tr.appendChild(el('td', null, label));
        var td = el('td', 'cr-r-num');
        if (value) td.textContent = value;
        tr.appendChild(td);
        if (!value) tr.className = 'cr-r-empty';
        t.appendChild(tr);
    }

    function buildSheet(d) {
        var r = el('div', 'fr-receipt cr-report');

        var top = el('div', 'fr-r-top');
        var titleBox = el('div');
        titleBox.appendChild(el('div', 'fr-r-title', d.title || defaultTitle));
        if (d.loc) titleBox.appendChild(el('div', 'cr-r-sub', d.loc));
        top.appendChild(titleBox);
        var meta = el('div', 'fr-r-meta');
        meta.appendChild(document.createTextNode('Date: '));
        meta.appendChild(el('b', null, fmtDate(d.date) || '____________'));
        meta.appendChild(el('br'));
        meta.appendChild(document.createTextNode('Bag / slip no.: '));
        meta.appendChild(el('b', null, d.bag || '________'));
        top.appendChild(meta);
        r.appendChild(top);

        var wrap = el('div', 'cr-r-block');
        var t = el('table', 'cr-r-table');
        var head = el('tr');
        head.appendChild(el('th', null, 'The deposit'));
        head.appendChild(el('th', 'cr-r-num', ''));
        t.appendChild(head);
        infoRow(t, 'Sales covered', d.period);
        infoRow(t, 'Counted by', d.prep);
        infoRow(t, 'Checked by', d.ver);
        infoRow(t, 'Taken to the bank by', d.taken);
        infoRow(t, 'Taken at', d.time);
        wrap.appendChild(t);
        r.appendChild(wrap);

        var s = el('div', 'cr-r-summary');
        s.appendChild(sumLine('Cash', d.nCash == null ? '' : money(d.nCash, d.cur)));
        s.appendChild(sumLine('+ Checks', d.nChecks == null ? '' : money(d.nChecks, d.cur)));
        s.appendChild(sumLine('= Total in the bag', d.total == null ? '' : money(d.total, d.cur), 'cr-r-key'));
        s.appendChild(sumLine('Amount the bank confirmed', d.nBank == null ? '' : money(d.nBank, d.cur)));
        var resText = '';
        var resCls = '';
        if (d.diff != null) {
            if (Math.abs(d.diff) < 0.005) { resText = 'Matches'; resCls = 'cr-ok'; }
            else if (d.diff < 0) { resText = 'Bank shows ' + money(-d.diff, d.cur) + ' less'; resCls = 'cr-bad'; }
            else { resText = 'Bank shows ' + money(d.diff, d.cur) + ' more'; resCls = 'cr-warn'; }
        }
        s.appendChild(sumLine('Difference', resText, 'cr-r-key ' + resCls));
        r.appendChild(s);

        r.appendChild(el('div', 'fr-r-k cr-r-notes-k', 'Notes'));
        var notes = el('div', 'cr-r-notes');
        if (d.notes) notes.textContent = d.notes;
        else { notes.appendChild(el('span', 'fr-blank')); notes.appendChild(el('span', 'fr-blank')); }
        r.appendChild(notes);

        var sigs = el('div', 'fr-r-sigs dl-r-sigs');
        sigs.appendChild(el('div', 'fr-r-sig', 'Counted by (signature)'));
        sigs.appendChild(el('div', 'fr-r-sig', 'Checked by (signature)'));
        sigs.appendChild(el('div', 'fr-r-sig', 'Taken to the bank by (signature)'));
        r.appendChild(sigs);

        var ft = el('div', 'fr-r-foot');
        ft.appendChild(document.createTextNode('Made with '));
        ft.appendChild(el('b', null, 'SpendNote'));
        ft.appendChild(document.createTextNode(' \u00b7 free bank deposit record at spendnote.app'));
        r.appendChild(ft);
        return r;
    }

    function render() {
        preview.innerHTML = '';
        preview.appendChild(buildSheet(data()));
    }

    function save() {
        var s = {};
        FIELDS.forEach(function (k) { s[k] = f[k].value; });
        try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (_) {}
    }

    function load() {
        var s = null;
        try { s = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (_) {}
        s = s || {};
        FIELDS.forEach(function (k) { if (s[k] != null) f[k].value = s[k]; else if (k !== 'cur') f[k].value = ''; });
        if (!f.title.value) f.title.value = defaultTitle;
        if (!f.date.value) f.date.value = today();
    }

    var started = false;
    form.addEventListener('input', function () {
        if (!started) { started = true; track('free_deposit_start'); }
        render();
        save();
    });
    form.addEventListener('change', function () { render(); save(); });

    document.getElementById('dlClear').addEventListener('click', function () {
        try { localStorage.removeItem(STORE); } catch (_) {}
        FIELDS.forEach(function (k) { if (k !== 'cur') f[k].value = ''; });
        f.title.value = defaultTitle;
        f.date.value = today();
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
        track('free_deposit_print', { filled: d.total == null ? 'blank' : 'yes', matched: d.diff == null ? 'unknown' : (Math.abs(d.diff) < 0.005 ? 'yes' : 'no') });
        window.print();
        save();

        var up = document.getElementById('frUpsell');
        document.getElementById('frUpsellTitle').textContent = 'Done! Want every deposit logged and signed on the spot?';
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
