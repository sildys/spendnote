# Builds the cold email landing pages in /for/ (noindex, reached only from our emails).
# Edit the segment texts below, then run: py -3 tools/build_for_pages.py
import html
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'for')

LOGO = ('<svg width="{s}" height="{s}" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#059669"/>'
        '<path d="M32 12c-2.2 0-4 1.8-4 4v2h-6c-2.2 0-4 1.8-4 4v24c0 2.2 1.8 4 4 4h20c2.2 0 4-1.8 4-4V22c0-2.2-1.8-4-4-4h-6v-2c0-2.2-1.8-4-4-4zm0 3c.6 0 1 .4 1 1v3h-2v-3c0-.6.4-1 1-1zm-10 6h20c.6 0 1 .4 1 1v24c0 .6-.4 1-1 1H22c-.6 0-1-.4-1-1V22c0-.6.4-1 1-1z" fill="#fff"/>'
        '<rect x="25" y="27" width="14" height="2" rx="1" fill="#fff"/><rect x="25" y="32" width="10" height="2" rx="1" fill="#fff"/><rect x="25" y="37" width="12" height="2" rx="1" fill="#fff"/></svg>')

PHONES = {
    'new': ('/assets/images/for/phone-new-transaction.webp', 'SpendNote on a phone: the new transaction screen with cash in or out, cash box and contact name'),
    'sign': ('/assets/images/for/phone-sign-on-screen.webp', 'SpendNote on a phone: the person receiving the cash signs with a finger on screen'),
    'pdf': ('/assets/images/for/phone-signed-pdf.webp', 'SpendNote on a phone: signed PDF cash receipt showing who handed over the cash, who received it and when each person signed'),
    'print': ('/assets/images/for/phone-signed-print.webp', 'SpendNote on a phone: print view with two copies of the signed receipt on one page'),
    'report': ('/assets/images/for/phone-daily-cash-report.webp', 'SpendNote on a phone: daily cash report with opening balance, cash in, cash out and expected closing balance'),
}

COMMON_FAQ_TAIL = [
    ('Does it work on an iPhone?', 'Yes. SpendNote runs in the browser on any phone, tablet or computer. There is also an Android app.'),
    ('What happens after the 14 days?', 'Nothing automatic. We never asked for your card. If SpendNote is useful, pick a plan from $19/month. If not, just walk away.'),
]

STANDARD_BASE = ['Unlimited receipts', 'On-screen signing, both sides', 'Print two copies or download the signed PDF', 'Daily cash report and CSV export', 'Your logo on every receipt']
PRO_BASE = ['3 users included, each with their own login', 'Unlimited cash boxes', 'Email receipts directly, signed PDF attached', 'Role-based permissions', 'Everything in Standard']

SEGMENTS = [
    {
        'slug': 'property-managers', 'utm': 'property',
        'title': 'SpendNote for Property Managers: Cash Deposits & Rent, Signed on Screen',
        'desc': 'The free deposit receipt maker from our email, plus SpendNote: record cash deposits and rent on your phone and both sides sign on screen. 14 days free, no credit card.',
        'pill': 'Property managers', 'eyebrow': 'Deposits and rent paid in cash',
        'kw': 'For landlords &amp; property managers',
        'h1': 'Cash deposit today. <span class="mark">No argument</span> at move-out.',
        'lead': 'When a tenant pays a deposit or rent in cash, write the receipt on your phone and <strong>both of you sign on screen</strong>. It&rsquo;s saved with the date, the amount and both signatures, so the day the deposit goes back, nobody has to remember anything.',
        'tool': {'type': 'receipt', 'btn': 'Open the free deposit receipt', 'h2': 'Write a deposit receipt right now',
                 'p': 'The free receipt maker from my email: fill it in, print two copies on one page (one for the tenant, one for your file) or save it as a PDF. No account, nothing to install.',
                 'attrs': {'data-kind': 'deposit', 'data-title': 'Deposit Receipt', 'data-ph-from': 'e.g. Jordan Blake (Unit 4B)', 'data-ph-to': 'e.g. Oakview Rentals',
                           'data-ph-for': 'e.g. Security deposit, Unit 4B, lease from June 1',
                           'data-upsell-title': 'Taking deposits for more than one unit?',
                           'data-upsell-text': 'SpendNote saves every receipt with both signatures, keeps a cash box per property and records the deposit return too. Find any tenant\u2019s receipt in seconds.'}},
        'chips': [('fa-signature', 'Tenant signs on your phone', 'no paper, no pen'), ('fa-rotate-left', 'Deposit back, on record', 'with its own receipt'), ('fa-building', 'A cash box per property', 'each with its own balance')],
        'talk': {'them': ('Tenant, a year later', '&ldquo;I paid you a $1,500 deposit when I moved in.&rdquo;'),
                 'you': ('You', '&ldquo;Our notes say $1,200&hellip;&rdquo;'),
                 'q': 'Whose notebook wins?',
                 'h3': 'Open the receipt. Both signatures are on it.',
                 'p': 'Search the tenant&rsquo;s name and the deposit receipt is there: amount, date, unit, and both signatures with the time each was signed.',
                 'rows': [('Received from', 'Jordan Blake'), ('For', 'Security deposit, Unit 4B'), ('Amount', '$1,200.00'), ('Date', 'Jun 1, 2026')],
                 'sig': 'Signed on screen by both sides'},
        'trail': {'h2': 'Move-in to move-out, every dollar signed for.', 'p': 'Every dollar a tenant hands you, from the day they move in to the day the deposit goes back.',
                  'steps': [('fa-key', 'Move-in', 'The tenant pays the deposit in cash. You both sign on your phone.', 'Signed'),
                            ('fa-calendar-check', 'Monthly rent', 'Cash rent goes into the same property&rsquo;s cash box, one receipt per payment.', 'Signed'),
                            ('fa-box-archive', 'You hold it', 'The property&rsquo;s cash box shows what you&rsquo;re holding at any moment.', 'Live balance'),
                            ('fa-door-open', 'Move-out', 'The deposit goes back as cash out, with a receipt the tenant signs too.', 'Signed')]},
        'gallery': [('new', 'Record the payment', 'Tenant, amount and what it&rsquo;s for, in a few taps.'),
                    ('sign', 'The tenant signs', 'With a finger, on your phone. A saved signature can&rsquo;t be changed.'),
                    ('pdf', 'Their copy', 'A PDF that shows who paid, who received, and when each one signed.')],
        'tiles': [('fa-building', 't-green', 'A cash box per property', 'Keep each building&rsquo;s deposits and rent apart, each with its own running balance.'),
                  ('fa-magnifying-glass', 't-blue', 'Find any tenant in seconds', 'Search by name, amount or date. The deposit and its return show up together.'),
                  ('fa-print', 't-orange', 'Prefer paper?', 'Print two copies on one page. On-screen signatures print too, or sign by hand.'),
                  ('fa-file-csv', 't-violet', 'Export when you need it', 'Download the history as CSV for your bookkeeper or your own records.'),
                  ('fa-calendar-day', 't-pink', 'Daily cash report', 'Opening balance, cash in, cash out and the expected closing balance for any day.'),
                  ('fa-image', 't-green', 'Your logo on every receipt', 'Add your logo and every receipt carries your company name.')],
        'fit': {'pick': 'standard',
                'standard': ('One or two properties, and you take the cash yourself', ['2 cash boxes, for example one per property', '1 user']),
                'pro': ('More properties, or office staff who also take cash', [])},
        'faq': [('Is this a lease or a deposit agreement?', 'No. A SpendNote receipt is proof that cash changed hands: who paid, how much, when and what for. It is not a lease, a deposit contract or legal advice. Your local rules on holding and returning deposits still apply.'),
                ('Does the tenant need an account to sign?', 'No. They sign with a finger on your phone or tablet, right when they hand you the cash. Only you need a SpendNote account.'),
                ('Can I record the deposit return?', 'Yes. Log it as cash out from the same property&rsquo;s cash box, with its own receipt the tenant signs. The deposit and the return sit in the same history.'),
                ('What about rent paid by check or bank transfer?', 'SpendNote is built for cash. Checks and transfers already leave a record at the bank; cash is the one that needs a receipt.')],
        'founder': 'I wrote to you because a lot of rent and deposits are still paid in cash, and the receipt book is often the only record when a deposit comes back months later.',
        'final': ('Never argue about a deposit again.', 'Set up in two minutes. Your first signed receipt in thirty seconds.'),
    },
    {
        'slug': 'daycares', 'utm': 'daycare',
        'title': 'SpendNote for Daycares & Preschools: Cash Tuition Receipts, Signed by Parents',
        'desc': 'The free tuition receipt maker from our email, plus SpendNote: record cash tuition on your phone and the parent signs on screen. 14 days free, no credit card.',
        'pill': 'Daycares &amp; preschools', 'eyebrow': 'Tuition paid in cash',
        'kw': 'For daycares &amp; preschools',
        'h1': 'Cash tuition, signed <span class="mark">at pickup.</span>',
        'lead': 'When a parent pays in cash, write the receipt on your phone and <strong>the parent signs on screen</strong> before they leave. Every payment is saved by family and month, so &ldquo;did we already pay for March?&rdquo; takes one search to answer.',
        'tool': {'type': 'receipt', 'btn': 'Open the free tuition receipt', 'h2': 'Write a tuition receipt right now',
                 'p': 'The free receipt maker from my email: it prints two copies on one page, one for the parent and one for your files, with &ldquo;Paid by&rdquo; and &ldquo;Received by&rdquo; lines. Or save it as a PDF. No sign-up.',
                 'attrs': {'data-title': 'Tuition Payment Receipt', 'data-ph-from': 'e.g. Sarah Kim (parent of Mia)', 'data-ph-to': 'e.g. Little Oaks Preschool',
                           'data-ph-for': 'e.g. Tuition, March 2026',
                           'data-upsell-title': 'Taking tuition from many families?',
                           'data-upsell-text': 'SpendNote saves every receipt with the parent\u2019s signature, searchable by family or month, and closes each day with a cash report.'}},
        'chips': [('fa-signature', 'Parent signs on screen', 'at drop-off or pickup'), ('fa-magnifying-glass', 'Paid for March?', 'one search away'), ('fa-calendar-day', 'Daily cash report', 'close the day in a minute')],
        'talk': {'them': ('Parent', '&ldquo;We already paid for March, in cash.&rdquo;'),
                 'you': ('Front desk', '&ldquo;I can&rsquo;t find it in the book&hellip;&rdquo;'),
                 'q': 'Who&rsquo;s right? Nobody can tell.',
                 'h3': 'Search the family. March is right there.',
                 'p': 'Amount, date, what it was for, who took it, and the parent&rsquo;s signature with the time they signed.',
                 'rows': [('Received from', 'Sarah Kim'), ('For', 'Tuition, March 2026'), ('Amount', '$640.00'), ('Date', 'Mar 2, 2026')],
                 'sig': 'Parent signed on screen'},
        'trail': {'h2': 'From the parent&rsquo;s hand to the office, on record.', 'p': 'Every cash payment leaves a trail you can follow later.',
                  'steps': [('fa-hand-holding-dollar', 'Parent pays', 'Cash tuition or a registration fee at drop-off or pickup.', 'Signed'),
                            ('fa-mobile-screen', 'Receipt on your phone', 'Family, month and amount in a few taps; the parent signs.', 'Signed'),
                            ('fa-box-archive', 'Into the cash box', 'The balance updates the moment you save.', 'Live balance'),
                            ('fa-file-lines', 'Close the day', 'The daily cash report shows what came in and what should be in the drawer.', 'Report')]},
        'gallery': [('new', 'Record the payment', 'Family, month and amount in a few taps.'),
                    ('sign', 'The parent signs', 'With a finger, before they head out. A saved signature can&rsquo;t be changed.'),
                    ('print', 'Their copy', 'Print two copies on one page, or download the signed PDF.')],
        'tiles': [('fa-users', 't-green', 'Every family in one place', 'Save parents as contacts and see all of a family&rsquo;s payments together.'),
                  ('fa-magnifying-glass', 't-blue', 'Answer &ldquo;did we pay?&rdquo; fast', 'Search by name, amount or date across the whole year.'),
                  ('fa-calendar-day', 't-orange', 'Daily cash report', 'Opening balance, cash in, cash out and the expected closing balance.'),
                  ('fa-box-archive', 't-violet', 'Separate cash boxes', 'Keep tuition apart from, say, the field-trip or snack fund.'),
                  ('fa-file-csv', 't-pink', 'CSV export', 'Hand the year&rsquo;s cash payments to your bookkeeper in one file.'),
                  ('fa-image', 't-green', 'Your logo on receipts', 'Parents get a receipt with your center&rsquo;s name and logo.')],
        'fit': {'pick': 'standard',
                'standard': ('One person takes the cash', ['2 cash boxes, for example tuition and a field-trip fund', '1 user']),
                'pro': ('Several staff take payments at the front desk', [])},
        'faq': [('Is this a tax statement for parents?', 'No. SpendNote receipts are proof that cash changed hands. They are not tax documents. You can search every payment by family and export them to CSV if you need a summary.'),
                ('Do parents need an account?', 'No. They sign with a finger on your phone or tablet. Only you need a SpendNote account.'),
                ('Can our front desk staff use it too?', 'Yes, on the Pro plan: 3 users are included, each with their own login, and more can be added on monthly billing. On Standard, one person uses the account.'),
                ('We still like paper. Is that OK?', 'Yes. Print two copies on one page and both sides sign by hand, or sign on screen and print. On-screen signatures print too.')],
        'founder': 'I wrote to you because many centers still take some tuition in cash, and a missing receipt turns into an awkward conversation with a parent.',
        'final': ('Every cash payment, signed and easy to find.', 'Set up in two minutes. Your first signed receipt in thirty seconds.'),
    },
    {
        'slug': 'churches', 'utm': 'church',
        'title': 'SpendNote for Churches: Offering Count Sheet and Signed Cash Handoffs',
        'desc': 'The free offering count sheet from our email, plus SpendNote: record every handoff from the counters to the treasurer to the bank, signed on screen by both people. 14 days free.',
        'pill': 'Churches', 'eyebrow': 'Sunday offering and cash funds',
        'kw': 'For churches',
        'h1': 'Count the offering. <span class="mark">Sign every handoff.</span>',
        'lead': 'Two counters, one sheet, two signatures. Then the cash moves on, to the treasurer and to the bank. SpendNote <strong>records each handoff on a phone, and both people sign on screen</strong>, so the trail from the plate to the deposit is always clear.',
        'tool': {'type': 'count', 'btn': 'Open the free count sheet', 'h2': 'Count the offering right now',
                 'p': 'The free count sheet from my email: count by bill and coin, it adds everything up, compares it with the expected amount, and prints with &ldquo;Counted by&rdquo; and &ldquo;Verified by&rdquo; lines. No sign-up.',
                 'attrs': {'data-title': 'Offering Count Sheet', 'data-ph-biz': 'e.g. Grace Community Church', 'data-ph-box': 'e.g. Sunday offering',
                           'data-ph-by': 'e.g. Linda Park', 'data-ph-notes': 'e.g. Counted twice, matches the envelopes',
                           'data-upsell-title': 'Where does the cash go after the count?',
                           'data-upsell-text': 'SpendNote records the handoff from the counters to the treasurer and to the bank run, each one signed on screen by both people.'}},
        'chips': [('fa-signature', 'Both people sign', 'on one phone'), ('fa-route', 'Plate to bank', 'every handoff on record'), ('fa-calculator', 'Counted &amp; verified', 'two names, two signatures')],
        'talk': {'them': ('Finance committee', '&ldquo;The count sheet says $1,340. The deposit slip says $1,312.&rdquo;'),
                 'you': ('Treasurer', '&ldquo;I think the counters gave me $1,312&hellip;&rdquo;'),
                 'q': 'Where did the $28 go, and who had it?',
                 'h3': 'Every handoff has its own signed receipt.',
                 'p': 'Counters to treasurer, treasurer to the bank: each step shows the amount, the time and both signatures, so a difference points to one step, not to people.',
                 'rows': [('From', 'Counting team (L. Park, J. Ortiz)'), ('To', 'Treasurer, D. Reyes'), ('Amount', '$1,340.00'), ('For', 'Sunday offering, Mar 8')],
                 'sig': 'Both signed on screen'},
        'trail': {'h2': 'From the plate to the bank, signed at every step.', 'p': 'Two people at every step, and a signature for every handoff.',
                  'steps': [('fa-hand-holding-heart', 'Offering collected', 'The plates go to the counting room.', 'Two counters'),
                            ('fa-calculator', 'Counted', 'By bill and coin, verified by a second person.', 'Signed'),
                            ('fa-user-tie', 'To the treasurer', 'The counters hand over the cash; both sign on screen.', 'Signed'),
                            ('fa-building-columns', 'To the bank', 'The bank run is logged as cash out from the offering cash box.', 'Signed')]},
        'gallery': [('new', 'Record the handoff', 'Amount, from whom and to whom, in a few taps.'),
                    ('sign', 'Both people sign', 'Counter and treasurer sign with a finger. A saved signature can&rsquo;t be changed.'),
                    ('pdf', 'The record', 'A PDF showing who handed over the cash, who received it, and when.')],
        'tiles': [('fa-box-archive', 't-green', 'A cash box per fund', 'Offering, youth group, building fund: each with its own running balance.'),
                  ('fa-calendar-day', 't-blue', 'Daily cash report', 'Opening balance, cash in, cash out and the expected closing balance for each Sunday.'),
                  ('fa-magnifying-glass', 't-orange', 'Find any Sunday', 'Search by date, amount or name when the committee asks.'),
                  ('fa-file-csv', 't-violet', 'Export for the books', 'Download the history as CSV for whoever keeps your accounts.'),
                  ('fa-print', 't-pink', 'Paper still welcome', 'Print the count sheet and the receipts. On-screen signatures print too.'),
                  ('fa-user-shield', 't-green', 'Roles for your team', 'On Pro, counters and the treasurer get their own logins and permissions.')],
        'fit': {'pick': 'standard',
                'standard': ('The treasurer records everything', ['2 cash boxes, for example the offering and one more fund', '1 user; counters sign on the treasurer&rsquo;s phone']),
                'pro': ('Counters and the treasurer each use their own login', [])},
        'faq': [('Is this a donation receipt for tax purposes?', 'No. SpendNote records cash counts and handoffs. It doesn&rsquo;t create contribution statements or tax receipts for donors, and it isn&rsquo;t accounting software.'),
                ('Do the counters need an account?', 'No. They sign with a finger on the treasurer&rsquo;s phone or tablet. Only the person recording needs a SpendNote account, or each counter gets one on Pro.'),
                ('Can we keep separate funds?', 'Yes. Each cash box has its own balance, for example the Sunday offering and the youth fund. Standard includes 2 cash boxes, Pro unlimited.'),
                ('We count on paper. Can we keep doing that?', 'Yes. Use the free count sheet, print it and sign by hand. SpendNote adds the signed handoff record after the count.')],
        'founder': 'I wrote to you because counting the offering is one of the few jobs where two honest people can still end up with awkward questions when the paperwork is thin.',
        'final': ('A clear trail for every Sunday&rsquo;s offering.', 'Set up in two minutes. Your first signed handoff in thirty seconds.'),
    },
    {
        'slug': 'clubs', 'utm': 'club',
        'title': 'SpendNote for Studios, Gyms & Clubs: Cash Dues Receipts, Signed at the Desk',
        'desc': 'The free dues receipt maker from our email, plus SpendNote: record cash dues and class fees on a phone or tablet and the member signs on screen. 14 days free, no credit card.',
        'pill': 'Studios &amp; clubs', 'eyebrow': 'Dues and class fees paid in cash',
        'kw': 'For studios, gyms &amp; clubs',
        'h1': 'Cash dues at the desk. <span class="mark">Signed for.</span>',
        'lead': 'When a member pays dues or a class fee in cash, write the receipt on your phone or tablet and <strong>the member signs on screen</strong>. Every payment is saved by name and date, so &ldquo;I already paid&rdquo; is settled in one search.',
        'tool': {'type': 'receipt', 'btn': 'Open the free dues receipt', 'h2': 'Write a dues receipt right now',
                 'p': 'The free receipt maker from my email: it prints two copies on one page, one for the member and one for you, with &ldquo;Paid by&rdquo; and &ldquo;Received by&rdquo; lines. Or save it as a PDF. No sign-up.',
                 'attrs': {'data-title': 'Dues Payment Receipt', 'data-ph-from': 'e.g. Alex Rivera', 'data-ph-to': 'e.g. Summit Martial Arts',
                           'data-ph-for': 'e.g. Monthly dues, April',
                           'data-upsell-title': 'Front desk taking cash every day?',
                           'data-upsell-text': 'SpendNote saves each receipt with the member\u2019s signature and closes the day with a cash report, so the drawer and the record match.'}},
        'chips': [('fa-signature', 'Member signs on screen', 'at the front desk'), ('fa-cash-register', 'The drawer matches', 'daily cash report'), ('fa-magnifying-glass', '&ldquo;I already paid&rdquo;', 'settled in one search')],
        'talk': {'them': ('Member', '&ldquo;I paid April in cash, at the desk.&rdquo;'),
                 'you': ('Owner', '&ldquo;There&rsquo;s nothing in the book for April&hellip;&rdquo;'),
                 'q': 'Never paid, or never written down?',
                 'h3': 'The receipt shows who took it, and when.',
                 'p': 'Search the member&rsquo;s name: April&rsquo;s payment, the amount, who was at the desk, and the member&rsquo;s signature.',
                 'rows': [('Received from', 'Alex Rivera'), ('For', 'Monthly dues, April'), ('Amount', '$120.00'), ('Date', 'Apr 3, 2026')],
                 'sig': 'Member signed on screen'},
        'trail': {'h2': 'From the member to the bank, nothing goes missing.', 'p': 'Every cash payment at the desk leaves a signed trail.',
                  'steps': [('fa-id-card', 'Member pays', 'Dues, a class pack or a drop-in fee, in cash.', 'Signed'),
                            ('fa-tablet-screen-button', 'Receipt at the desk', 'Name, amount and what it&rsquo;s for; the member signs.', 'Signed'),
                            ('fa-cash-register', 'Into the drawer', 'The cash box balance updates when you save.', 'Live balance'),
                            ('fa-file-lines', 'Close the day', 'The daily cash report shows what should be in the drawer.', 'Report')]},
        'gallery': [('new', 'Record the payment', 'Member, amount and what it&rsquo;s for, in a few taps.'),
                    ('sign', 'The member signs', 'With a finger, at the desk. A saved signature can&rsquo;t be changed.'),
                    ('print', 'Their copy', 'Print two copies on one page, or download the signed PDF.')],
        'tiles': [('fa-users', 't-green', 'Every member in one place', 'Save members as contacts and see all their payments together.'),
                  ('fa-calendar-day', 't-blue', 'Daily cash report', 'Opening balance, cash in, cash out and the expected closing balance.'),
                  ('fa-box-archive', 't-orange', 'Separate cash boxes', 'Keep the front desk apart from events, gear or a tournament fund.'),
                  ('fa-magnifying-glass', 't-violet', 'Find any payment', 'Search by name, amount or date across the whole year.'),
                  ('fa-file-csv', 't-pink', 'CSV export', 'Hand every cash payment to your bookkeeper in one file.'),
                  ('fa-user-shield', 't-green', 'Desk staff, their own login', 'On Pro, each staff member records their own payments, with permissions.')],
        'fit': {'pick': 'standard',
                'standard': ('You run the desk yourself', ['2 cash boxes, for example the desk and an events fund', '1 user']),
                'pro': ('Several staff take cash at the desk', [])},
        'faq': [('Can my front desk staff use it?', 'Yes, on Pro: 3 users are included, each with their own login and permissions, and more can be added on monthly billing.'),
                ('Do members need an account?', 'No. They sign with a finger on your phone or tablet. Only you need a SpendNote account.'),
                ('Is this a membership or billing system?', 'No. SpendNote documents cash that changes hands. It doesn&rsquo;t manage memberships, class schedules or card billing.'),
                ('We still like paper. Is that OK?', 'Yes. Print two copies on one page and both sides sign by hand, or sign on screen and print. On-screen signatures print too.')],
        'founder': 'I wrote to you because a lot of dues and class fees are still paid in cash at the desk, and &ldquo;I already paid&rdquo; is hard to answer without a signed record.',
        'final': ('Every cash payment at the desk, signed for.', 'Set up in two minutes. Your first signed receipt in thirty seconds.'),
    },
    {
        'slug': 'handyman', 'utm': 'handyman',
        'title': 'SpendNote for Handyman & Repair Pros: Cash Job Receipts, Signed on Your Phone',
        'desc': 'The free job receipt maker from our email, plus SpendNote: write the receipt on your phone and the customer signs on screen. 14 days free, no credit card.',
        'pill': 'Handyman &amp; repair', 'eyebrow': 'Jobs paid in cash',
        'kw': 'For handyman &amp; repair pros',
        'h1': 'Paid in cash? <span class="mark">Signed on the spot.</span>',
        'lead': 'Finish the job, take the cash, and write the receipt on your phone. <strong>The customer signs on your screen</strong>, gets their copy, and you keep a record in case a payment is ever questioned.',
        'tool': {'type': 'receipt', 'btn': 'Open the free job receipt', 'h2': 'Write a job receipt right now',
                 'p': 'The free receipt maker from my email: fill it in on your phone or computer, print two copies on one page so both of you sign, or save it as a PDF. No sign-up.',
                 'attrs': {'data-title': 'Cash Payment Receipt', 'data-ph-from': 'e.g. Pat Morgan', 'data-ph-to': 'e.g. Reliable Home Repair',
                           'data-ph-for': 'e.g. Deck repair, 12 Oak St., final payment',
                           'data-upsell-title': 'Taking cash on most jobs?',
                           'data-upsell-text': 'SpendNote saves every receipt with the customer\u2019s signature, keeps a running cash balance and shows every job a customer has paid for.'}},
        'chips': [('fa-signature', 'Customer signs', 'on your phone'), ('fa-hammer', 'Deposit &amp; final payment', 'each with a receipt'), ('fa-clock-rotate-left', 'Every job on record', 'find it in seconds')],
        'talk': {'them': ('Customer, two months later', '&ldquo;I paid you the full $850 in cash.&rdquo;'),
                 'you': ('You', '&ldquo;You paid $500 up front. The rest is still open&hellip;&rdquo;'),
                 'q': 'Your word against theirs.',
                 'h3': 'Two payments, two signed receipts.',
                 'p': 'The deposit and the final payment each have their own receipt, signed by the customer, with the date and the job.',
                 'rows': [('Received from', 'Pat Morgan'), ('For', 'Deck repair, deposit'), ('Amount', '$500.00'), ('Date', 'May 12, 2026')],
                 'sig': 'Customer signed on screen'},
        'trail': {'h2': 'From the first payment to the last, on record.', 'p': 'Every cash payment on a job gets its own signed receipt.',
                  'steps': [('fa-handshake', 'Deposit', 'Materials money up front, on a signed receipt.', 'Signed'),
                            ('fa-screwdriver-wrench', 'Job done', 'The final payment in cash, at the door.', 'Signed'),
                            ('fa-file-pdf', 'Their copy', 'Print it, or download the signed PDF and send it to them.', 'PDF'),
                            ('fa-wallet', 'Your record', 'Your cash on hand and every customer&rsquo;s payments in one place.', 'Live balance')]},
        'gallery': [('new', 'Record the payment', 'Customer, amount and the job, in a few taps.'),
                    ('sign', 'The customer signs', 'With a finger, on your phone. A saved signature can&rsquo;t be changed.'),
                    ('pdf', 'Their copy', 'A PDF that shows who paid, who received, and when each one signed.')],
        'tiles': [('fa-address-book', 't-green', 'Every customer in one place', 'Save customers as contacts and see every job they&rsquo;ve paid for.'),
                  ('fa-magnifying-glass', 't-blue', 'Find any payment', 'Search by name, amount or date when a question comes up.'),
                  ('fa-box-archive', 't-orange', 'Job cash, kept apart', 'Use a separate cash box for job cash, with its own running balance.'),
                  ('fa-file-csv', 't-violet', 'CSV export', 'Hand every cash payment to your bookkeeper in one file.'),
                  ('fa-print', 't-pink', 'No printer needed', 'The customer signs on screen; print only if they want paper.'),
                  ('fa-image', 't-green', 'Your logo on receipts', 'Customers get a receipt with your business name and logo.')],
        'fit': {'pick': 'standard',
                'standard': ('You take the cash yourself', ['2 cash boxes', '1 user']),
                'pro': ('Your crew also takes cash on jobs', [])},
        'faq': [('Is this an invoice?', 'No. A SpendNote receipt is proof that cash was paid. It isn&rsquo;t an invoice or a tax document.'),
                ('Can I send the customer their copy?', 'Yes. Print two copies, or download the signed PDF and send it to them. Emailing the receipt straight from SpendNote is on the Pro plan.'),
                ('Does the customer need an account?', 'No. They sign with a finger on your phone. Only you need a SpendNote account.'),
                ('Does it work without a printer?', 'Yes. The customer signs on your screen and you download the signed PDF. Printing is optional.')],
        'founder': 'I wrote to you because customers who pay cash often want a receipt on the spot, and a signed copy on your side helps if a payment is ever questioned.',
        'final': ('Get paid in cash. Keep the proof.', 'Set up in two minutes. Your first signed receipt in thirty seconds.'),
    },
    {
        'slug': 'cleaning-and-lawn', 'utm': 'cleaning-lawn',
        'title': 'SpendNote for Cleaning & Lawn Care: Cash Receipts Your Customers Sign on Site',
        'desc': 'The free receipt maker from our email, plus SpendNote: write the receipt on your phone on site and the customer signs on screen. 14 days free, no credit card.',
        'pill': 'Cleaning &amp; lawn care', 'eyebrow': 'Customers who pay in cash',
        'kw': 'For cleaning &amp; lawn care businesses',
        'h1': 'Cash on site. <span class="mark">Proof in your pocket.</span>',
        'lead': 'When a customer pays cash for a cleaning or a yard job, write the receipt on your phone and <strong>the customer signs on screen</strong>. They get proof of payment, you get a record, and if your crews collect cash, you see every payment they take.',
        'tool': {'type': 'receipt', 'btn': 'Open the free receipt maker', 'h2': 'Write a receipt right now',
                 'p': 'The free receipt maker from my email: fill it in on your phone or computer, print two copies on one page so both sides sign, or save it as a PDF. No sign-up.',
                 'attrs': {'data-title': 'Cash Payment Receipt', 'data-ph-from': 'e.g. Dana Lewis', 'data-ph-to': 'e.g. Fresh Start Cleaning',
                           'data-ph-for': 'e.g. Lawn mowing, May 14 and 21',
                           'data-upsell-title': 'Crews collecting cash on site?',
                           'data-upsell-text': 'SpendNote saves every receipt with the customer\u2019s signature and keeps a running balance, so you always know how much cash came in and who has it.'}},
        'chips': [('fa-signature', 'Customer signs', 'on your phone'), ('fa-people-group', 'Crew payments', 'show up in your account'), ('fa-magnifying-glass', 'Paid or not?', 'one search away')],
        'talk': {'them': ('Customer', '&ldquo;I paid for both mowings in cash.&rdquo;'),
                 'you': ('You', '&ldquo;We only have one written down&hellip;&rdquo;'),
                 'q': 'Did the crew forget to write it down, or forget to hand it in?',
                 'h3': 'Every payment gets a signed receipt on site.',
                 'p': 'The crew writes the receipt when they take the cash, the customer signs, and it shows up in your account right away. Crew logins are on the Pro plan.',
                 'rows': [('Received from', 'Dana Lewis'), ('For', 'Lawn mowing, May 14 &amp; 21'), ('Amount', '$90.00'), ('Received by', 'Crew 2, Luis')],
                 'sig': 'Customer signed on screen'},
        'trail': {'h2': 'From the customer to your pocket, on record.', 'p': 'Cash on a job never travels without a receipt.',
                  'steps': [('fa-house', 'On site', 'The customer pays the crew in cash.', 'Signed'),
                            ('fa-mobile-screen', 'Receipt on the phone', 'The crew writes it; the customer signs.', 'Signed'),
                            ('fa-people-group', 'You see it', 'The payment shows up in your account (Pro).', 'Live balance'),
                            ('fa-hand-holding-dollar', 'Cash handed in', 'The crew hands the cash to you, logged and signed too.', 'Signed')]},
        'gallery': [('new', 'Record the payment', 'Customer, amount and the job, in a few taps.'),
                    ('sign', 'The customer signs', 'With a finger, on site. A saved signature can&rsquo;t be changed.'),
                    ('pdf', 'Their copy', 'A PDF that shows who paid, who received, and when each one signed.')],
        'tiles': [('fa-truck-pickup', 't-green', 'A cash box per crew', 'Each crew&rsquo;s cash has its own running balance, so you know who&rsquo;s holding what.'),
                  ('fa-people-group', 't-blue', 'Crew logins', 'On Pro, crew leads record payments on their own phones; you see them all.'),
                  ('fa-magnifying-glass', 't-orange', 'Paid or not?', 'Search by customer, amount or date across every crew.'),
                  ('fa-calendar-day', 't-violet', 'Daily cash report', 'Opening balance, cash in, cash out and the expected closing balance.'),
                  ('fa-file-csv', 't-pink', 'CSV export', 'Hand every cash payment to your bookkeeper in one file.'),
                  ('fa-image', 't-green', 'Your logo on receipts', 'Customers get a receipt with your business name and logo.')],
        'fit': {'pick': 'pro',
                'standard': ('You collect the cash yourself', ['2 cash boxes', '1 user']),
                'pro': ('Crews collect cash on site', [])},
        'faq': [('Can my crews use it on their own phones?', 'Yes, on Pro: 3 users are included (for example you and two crew leads), each with their own login. More users are $5/month each on monthly billing.'),
                ('Does the customer need an account?', 'No. They sign with a finger on the crew&rsquo;s phone. Only your team needs SpendNote accounts.'),
                ('What if the customer isn&rsquo;t home?', 'Write the receipt when you pick up the cash. The customer&rsquo;s signature can be skipped, and the crew member is on record as the one who received it.'),
                ('Is this invoicing software?', 'No. SpendNote documents cash that changes hands. It doesn&rsquo;t send invoices or take card payments.')],
        'founder': 'I wrote to you because a lot of cleaning and yard work is still paid in cash, and once crews are involved it gets hard to tell what was paid and where the cash went.',
        'final': ('Know every cash payment your business takes.', 'Set up in two minutes. Your first signed receipt in thirty seconds.'),
    },
    {
        'slug': 'tutors', 'utm': 'tutoring',
        'title': 'SpendNote for Tutors: Cash Payment Receipts Parents Sign on Your Phone',
        'desc': 'The free tutoring receipt maker from our email, plus SpendNote: record cash payments for sessions and the parent signs on screen. 14 days free, no credit card.',
        'pill': 'Tutors', 'eyebrow': 'Sessions paid in cash',
        'kw': 'For tutors &amp; tutoring centers',
        'h1': 'Which sessions are paid? <span class="mark">Both sides know.</span>',
        'lead': 'When a parent pays cash for tutoring, write the receipt on your phone and <strong>the parent signs on screen</strong>. Every payment is saved with the sessions it covers, so neither of you has to keep count.',
        'tool': {'type': 'receipt', 'btn': 'Open the free tutoring receipt', 'h2': 'Write a tutoring receipt right now',
                 'p': 'The free receipt maker from my email: it prints two copies on one page, one for the parent and one for you, with &ldquo;Paid by&rdquo; and &ldquo;Received by&rdquo; lines. Or save it as a PDF. No sign-up.',
                 'attrs': {'data-title': 'Tutoring Payment Receipt', 'data-ph-from': 'e.g. Maria Gomez (parent of Leo)', 'data-ph-to': 'e.g. Bright Minds Tutoring',
                           'data-ph-for': 'e.g. Math, 4 sessions, March 3\u201324',
                           'data-upsell-title': 'Tutoring several families?',
                           'data-upsell-text': 'SpendNote saves every receipt with the parent\u2019s signature, so each family\u2019s payments are one search away.'}},
        'chips': [('fa-signature', 'Parent signs', 'on your phone'), ('fa-list-check', 'Sessions covered', 'written on every receipt'), ('fa-magnifying-glass', 'Every family', 'one search away')],
        'talk': {'them': ('Parent', '&ldquo;We paid for four sessions last month.&rdquo;'),
                 'you': ('You', '&ldquo;I count three&hellip;&rdquo;'),
                 'q': 'Neither of you is lying. Nobody wrote it down.',
                 'h3': 'The receipt lists the sessions it covers.',
                 'p': 'Amount, date, which sessions, and the parent&rsquo;s signature with the time they signed. One search, no argument.',
                 'rows': [('Received from', 'Maria Gomez'), ('For', 'Math, 4 sessions, Mar 3&ndash;24'), ('Amount', '$200.00'), ('Date', 'Mar 3, 2026')],
                 'sig': 'Parent signed on screen'},
        'trail': {'h2': 'Paid, signed, and easy to check.', 'p': 'Every cash payment leaves a record both of you can trust.',
                  'steps': [('fa-hand-holding-dollar', 'Parent pays', 'For one session or a pack of sessions.', 'Signed'),
                            ('fa-mobile-screen', 'Receipt on your phone', 'Write which sessions it covers; the parent signs.', 'Signed'),
                            ('fa-file-pdf', 'Their copy', 'Print it, or download the signed PDF for them.', 'PDF'),
                            ('fa-chart-line', 'Your record', 'Every family&rsquo;s payments and your cash on hand.', 'Live balance')]},
        'gallery': [('new', 'Record the payment', 'Family, sessions and amount, in a few taps.'),
                    ('sign', 'The parent signs', 'With a finger, after the session. A saved signature can&rsquo;t be changed.'),
                    ('pdf', 'Their copy', 'A PDF that shows who paid, who received, and when each one signed.')],
        'tiles': [('fa-users', 't-green', 'Every family in one place', 'Save parents as contacts and see all their payments together.'),
                  ('fa-magnifying-glass', 't-blue', 'Check in seconds', 'Search by name, amount or date when a parent asks.'),
                  ('fa-box-archive', 't-orange', 'Separate cash boxes', 'Keep, say, each subject or location apart, with its own balance.'),
                  ('fa-file-csv', 't-violet', 'CSV export', 'Every cash payment of the year in one file for your taxes or bookkeeper.'),
                  ('fa-print', 't-pink', 'Paper if they want it', 'Print two copies on one page; on-screen signatures print too.'),
                  ('fa-image', 't-green', 'Your logo on receipts', 'Parents get a receipt with your name or business logo.')],
        'fit': {'pick': 'standard',
                'standard': ('You tutor on your own', ['2 cash boxes', '1 user']),
                'pro': ('A tutoring center with several tutors taking cash', [])},
        'faq': [('Is this a tax receipt?', 'No. SpendNote receipts are proof that cash changed hands. They are not tax documents, and SpendNote isn&rsquo;t accounting software.'),
                ('Do parents need an account?', 'No. They sign with a finger on your phone or tablet. Only you need a SpendNote account.'),
                ('Does it book sessions or send invoices?', 'No. SpendNote documents cash payments. It doesn&rsquo;t schedule sessions or send invoices.'),
                ('Can I send the parent their copy?', 'Yes. Print it, or download the signed PDF and send it to them. Emailing the receipt straight from SpendNote is on the Pro plan.')],
        'founder': 'I wrote to you because a lot of families still pay tutors in cash, and keeping count of paid sessions shouldn&rsquo;t be anyone&rsquo;s job.',
        'final': ('Paid sessions, on record. Always.', 'Set up in two minutes. Your first signed receipt in thirty seconds.'),
    },
    {
        'slug': 'music-teachers', 'utm': 'music',
        'title': 'SpendNote for Music Teachers & Studios: Cash Lesson Receipts, Signed on Screen',
        'desc': 'The free lesson receipt maker from our email, plus SpendNote: record cash payments for lessons and the family signs on screen. 14 days free, no credit card.',
        'pill': 'Music lessons', 'eyebrow': 'Lessons paid in cash',
        'kw': 'For music teachers &amp; studios',
        'h1': 'Cash for lessons. <span class="mark">Signed and saved.</span>',
        'lead': 'When a student or parent pays cash for lessons, write the receipt on your phone and <strong>they sign on screen</strong>. Every payment is saved with the lessons it covers, and in a studio you see what each teacher collected.',
        'tool': {'type': 'receipt', 'btn': 'Open the free lesson receipt', 'h2': 'Write a lesson receipt right now',
                 'p': 'The free receipt maker from my email: it prints two copies on one page, one for the family and one for you, with &ldquo;Paid by&rdquo; and &ldquo;Received by&rdquo; lines. Or save it as a PDF. No sign-up.',
                 'attrs': {'data-title': 'Lesson Payment Receipt', 'data-ph-from': 'e.g. The Chen family', 'data-ph-to': 'e.g. Harmony Music Studio',
                           'data-ph-for': 'e.g. Piano, 4 lessons, April',
                           'data-upsell-title': 'Teaching many students?',
                           'data-upsell-text': 'SpendNote saves every receipt with the family\u2019s signature, and on Pro each teacher records their own payments in the studio\u2019s account.'}},
        'chips': [('fa-signature', 'Family signs', 'on your phone'), ('fa-music', 'Lessons covered', 'on every receipt'), ('fa-people-group', 'Every teacher', 'in one account (Pro)')],
        'talk': {'them': ('Parent', '&ldquo;We paid for April&rsquo;s lessons, in cash, to the teacher.&rdquo;'),
                 'you': ('Studio owner', '&ldquo;I don&rsquo;t see April anywhere&hellip;&rdquo;'),
                 'q': 'Did the teacher get it? Did it reach the studio?',
                 'h3': 'Each teacher writes the receipt on their phone.',
                 'p': 'The family signs, and the payment shows up in the studio&rsquo;s account as soon as it&rsquo;s saved. Teacher logins are on the Pro plan.',
                 'rows': [('Received from', 'The Chen family'), ('For', 'Piano, 4 lessons, April'), ('Amount', '$180.00'), ('Received by', 'Ms. Novak')],
                 'sig': 'Parent signed on screen'},
        'trail': {'h2': 'From the family to the studio, on record.', 'p': 'Every lesson payment leaves a signed trail.',
                  'steps': [('fa-hand-holding-dollar', 'Family pays', 'For one lesson or a month of lessons.', 'Signed'),
                            ('fa-mobile-screen', 'Receipt on the phone', 'The teacher writes it; the family signs.', 'Signed'),
                            ('fa-people-group', 'The studio sees it', 'Every teacher&rsquo;s payments in one place (Pro).', 'Live balance'),
                            ('fa-right-left', 'Cash handed in', 'The teacher hands the cash to the studio, signed too.', 'Signed')]},
        'gallery': [('new', 'Record the payment', 'Family, lessons and amount, in a few taps.'),
                    ('sign', 'The family signs', 'With a finger, after the lesson. A saved signature can&rsquo;t be changed.'),
                    ('pdf', 'Their copy', 'A PDF that shows who paid, who received, and when each one signed.')],
        'tiles': [('fa-users', 't-green', 'Every family in one place', 'Save families as contacts and see all their lesson payments together.'),
                  ('fa-people-group', 't-blue', 'Teachers, their own login', 'On Pro, each teacher records their own payments; you see them all.'),
                  ('fa-box-archive', 't-orange', 'A cash box per teacher', 'Each teacher&rsquo;s cash has its own running balance until it&rsquo;s handed in.'),
                  ('fa-magnifying-glass', 't-violet', 'Paid for April?', 'Search by name, amount or date across every teacher.'),
                  ('fa-file-csv', 't-pink', 'CSV export', 'Every cash payment in one file for your bookkeeper.'),
                  ('fa-image', 't-green', 'Your logo on receipts', 'Families get a receipt with your studio&rsquo;s name and logo.')],
        'fit': {'pick': 'standard',
                'standard': ('You teach on your own', ['2 cash boxes', '1 user']),
                'pro': ('A studio with several teachers taking cash', [])},
        'faq': [('Can each teacher use it on their own phone?', 'Yes, on Pro: 3 users are included, each with their own login and permissions, and more can be added on monthly billing.'),
                ('Do families need an account?', 'No. They sign with a finger on the teacher&rsquo;s phone or tablet. Only your team needs SpendNote accounts.'),
                ('Is this a tax receipt or an invoice?', 'No. SpendNote receipts are proof that cash changed hands. They are not invoices or tax documents.'),
                ('Does it schedule lessons?', 'No. SpendNote documents cash payments. It doesn&rsquo;t book lessons or send invoices.')],
        'founder': 'I wrote to you because many families still pay for lessons in cash, and once there&rsquo;s more than one teacher, it&rsquo;s easy to lose track of who collected what.',
        'final': ('Every lesson payment, signed and easy to find.', 'Set up in two minutes. Your first signed receipt in thirty seconds.'),
    },
    {
        'slug': 'fireworks-stands', 'utm': 'fireworks', 'hero_back': 'report',
        'title': 'SpendNote for Fireworks Stands: End-of-Day Cash Sheet and Signed Night Pickups',
        'desc': 'The free end-of-day cash sheet from our email, plus SpendNote: the starting cash, shift changes and the night pickup from every stand, signed on screen by both people. 14 days free.',
        'pill': 'Fireworks stands', 'eyebrow': 'New Year&rsquo;s week, cash all day',
        'kw': 'For fireworks stands &amp; tents',
        'h1': 'Cash all day at the stand. <span class="mark">Signed at night.</span>',
        'lead': 'You don&rsquo;t have to record every sale. Record the moments the cash moves between people: the starting cash, the shift change, the night pickup. <strong>Both people sign on a phone</strong>, so on the busiest week of the year you always know who has the cash, at every stand.',
        'tool': {'type': 'report', 'btn': 'Open the free cash sheet', 'h2': 'Close the night at each stand',
                 'p': 'The free end-of-day cash sheet from my email: the opening cash, what came in and what went out, and the count at close. It works out the difference and prints with &ldquo;Prepared by&rdquo; and &ldquo;Verified by&rdquo; lines. One sheet per stand, no sign-up.',
                 'attrs': {'data-title': 'Stand Cash Report', 'data-ph-biz': 'e.g. Boomtown Fireworks', 'data-ph-box': 'e.g. Stand 2, Route 9',
                           'data-ph-by': 'e.g. Jake (evening shift)', 'data-ph-in': 'e.g. Cash sales', 'data-ph-out': 'e.g. Ice and bags',
                           'data-ph-notes': 'e.g. Counted twice, pickup at 11 pm',
                           'data-upsell-title': 'Running more than one stand?',
                           'data-upsell-text': 'SpendNote gives every stand its own cash box with a running balance, and records the starting cash, shift changes and the night pickup, each signed on screen by both people.'}},
        'chips': [('fa-signature', 'Night pickup, signed', 'by the stand and by you'), ('fa-store', 'A cash box per stand', 'each with its own balance'), ('fa-right-left', 'Shift change', 'counted and signed over')],
        'talk': {'them': ('Stand lead, at 11 pm', '&ldquo;Here&rsquo;s tonight&rsquo;s cash: $3,860.&rdquo;'),
                 'you': ('You, the next morning', '&ldquo;The afternoon shift counted $3,940&hellip;&rdquo;'),
                 'q': 'Who had the $80, and when?',
                 'h3': 'Every handoff has the amount and two signatures.',
                 'p': 'The afternoon shift hands over to the evening shift, the evening shift hands over to you. Each handoff is one receipt with the amount and the time, so a difference points to one step, not to everyone.',
                 'rows': [('From', 'Stand 2, evening shift (Jake)'), ('To', 'Owner pickup'), ('Amount', '$3,860.00'), ('Date', 'Dec 30, 11:05 pm')],
                 'sig': 'Both signed on screen'},
        'trail': {'h2': 'From the cash box to your pocket, every handoff signed.', 'p': 'You don&rsquo;t log every sale. You log the moments the cash changes hands.',
                  'steps': [('fa-box-open', 'Starting cash', 'You hand each stand its float in the morning. The stand lead signs.', 'Signed'),
                            ('fa-fire', 'Selling all day', 'Sales go in the box as usual. SpendNote doesn&rsquo;t replace your register.', 'No extra work'),
                            ('fa-right-left', 'Shift change', 'Counted and handed to the next shift, both sign.', 'Signed'),
                            ('fa-moon', 'Night pickup', 'The stand hands the day&rsquo;s cash to you. Both sign on screen.', 'Signed')]},
        'gallery': [('new', 'Record the handoff', 'Stand, amount and who hands it to whom, in a few taps.'),
                    ('sign', 'Both people sign', 'With a finger, at the stand. A saved signature can&rsquo;t be changed.'),
                    ('report', 'Close each stand', 'Opening, cash in, cash out and the expected closing balance for the day.')],
        'tiles': [('fa-store', 't-green', 'A cash box per stand', 'Each stand or tent has its own running balance, so you know what each one should be holding.'),
                  ('fa-calendar-day', 't-blue', 'Daily cash report', 'Opening balance, cash in, cash out and the expected closing balance, stand by stand.'),
                  ('fa-users', 't-orange', 'Stand leads, their own login', 'On Pro, each stand lead records handoffs on their own phone; you see them all.'),
                  ('fa-magnifying-glass', 't-violet', 'Find any night', 'Search by stand, amount, date or name when the numbers don&rsquo;t add up.'),
                  ('fa-file-csv', 't-pink', 'CSV export', 'The whole season in one file for whoever does your books.'),
                  ('fa-mobile-screen', 't-green', 'Works on any phone', 'In the browser, nothing to install for your seasonal staff. There&rsquo;s an Android app too.')],
        'fit': {'pick': 'pro',
                'standard': ('One or two stands, and you do the pickups yourself', ['2 cash boxes, one per stand', '1 user; stand leads sign on your phone']),
                'pro': ('Three or more stands, or stand leads who record their own handoffs', [])},
        'faq': [('Do I have to record every sale?', 'No. SpendNote isn&rsquo;t a register. You record the cash that moves between people: the starting cash, shift changes, the night pickup and anything paid out of the box.'),
                ('Do my seasonal workers need an account?', 'No. They sign with a finger on your phone when the cash changes hands. On Pro, stand leads can also get their own login to record handoffs themselves.'),
                ('Is this for sales tax or permits?', 'No. SpendNote documents cash handoffs. It isn&rsquo;t accounting software and doesn&rsquo;t keep tax or permit records.'),
                ('Can I start right before the season?', 'Yes. Setup takes a few minutes: add a cash box per stand and you&rsquo;re ready. If you start a few days before you open, the 14 free days cover the whole New Year week.')],
        'founder': 'I wrote to you because New Year&rsquo;s week is when a stand takes in the most cash in the fewest days, often with seasonal help, and the night count is where questions start.',
        'final': ('Know who has the cash, every night of the season.', 'Start a few days before you open, and the 14 free days cover the whole New Year week.'),
    },
    {
        'slug': 'multi-location', 'utm': 'multi', 'hero_back': 'report',
        'title': 'SpendNote for Businesses with More Than One Location: Every Cash Handoff, Signed',
        'desc': 'The free end-of-day cash sheet from our email, plus SpendNote: a cash box per location, every handoff from the drawer to the bank run signed on screen, every balance on one screen. 14 days free.',
        'pill': 'More than one location', 'eyebrow': 'For owners who can&rsquo;t be everywhere',
        'kw': 'For owners with two or more locations',
        'h1': 'You can&rsquo;t be at every location. <span class="mark">The record is.</span>',
        'lead': 'Your register knows the sales. It doesn&rsquo;t know who took the deposit bag to the bank, what went out of the drawer for change and supplies, or what the manager handed over at close. SpendNote gives <strong>each location its own cash box</strong>: every handoff is recorded on a phone, both people sign on screen, and you see every balance from wherever you are.',
        'tool': {'type': 'report', 'btn': 'Open the free cash sheet', 'h2': 'Close the day at each location',
                 'p': 'The free end-of-day cash sheet from my email: the opening cash, what came in and what went out, and the count at close. It works out the difference and prints with &ldquo;Prepared by&rdquo; and &ldquo;Verified by&rdquo; lines. One sheet per location, no sign-up.',
                 'attrs': {'data-title': 'Daily Cash Report', 'data-ph-biz': 'e.g. Bean & Leaf, Elm St.', 'data-ph-box': 'e.g. Front register',
                           'data-ph-by': 'e.g. Ana (store manager)', 'data-ph-in': 'e.g. Cash sales', 'data-ph-out': 'e.g. Change run, cleaning supplies',
                           'data-ph-notes': 'e.g. Deposit bag #214 to the bank',
                           'data-upsell-title': 'Doing this at every location?',
                           'data-upsell-text': 'SpendNote gives every location its own cash box, records each handoff with both signatures, and shows you every balance on one screen.'}},
        'chips': [('fa-store', 'A cash box per location', 'each with its own balance'), ('fa-building-columns', 'Drawer to bank', 'every handoff signed'), ('fa-eye', 'Every balance', 'on one screen, anywhere')],
        'talk': {'them': ('Store manager', '&ldquo;I put $1,200 in the deposit bag Friday night.&rdquo;'),
                 'you': ('You, on Monday', '&ldquo;The bank shows $1,150&hellip;&rdquo;'),
                 'q': 'Was it the count, the bag, or the bank run?',
                 'h3': 'Every step from the drawer to the bank, signed.',
                 'p': 'The count at close, the handoff to whoever makes the bank run, and the deposit itself: each one a receipt with the amount, the time and both signatures.',
                 'rows': [('From', 'Elm St. store (Ana R.)'), ('To', 'Bank run (Marco D.)'), ('Amount', '$1,200.00'), ('For', 'Deposit bag #214, Fri close')],
                 'sig': 'Both signed on screen'},
        'trail': {'h2': 'Every dollar that leaves the drawer, on record.', 'p': 'Your register keeps the sales. SpendNote keeps the cash that moves between people.',
                  'steps': [('fa-cart-shopping', 'Paid out', 'Change runs, supplies, a staff payout: each one a receipt from that location&rsquo;s cash box.', 'Signed'),
                            ('fa-calculator', 'Close the day', 'The daily cash report shows what the drawer should hold.', 'Report'),
                            ('fa-building-columns', 'Bank run or pickup', 'The manager hands the cash over; both sign on screen.', 'Signed'),
                            ('fa-eye', 'You see it all', 'Every location&rsquo;s balance on one screen, wherever you are.', 'Live balance')]},
        'gallery': [('new', 'Record the handoff', 'Location, amount and who hands it to whom, in a few taps.'),
                    ('sign', 'Both people sign', 'With a finger, at the handoff. A saved signature can&rsquo;t be changed.'),
                    ('report', 'Close each location', 'Opening, cash in, cash out and the expected closing balance for the day.')],
        'tiles': [('fa-store', 't-green', 'A cash box per location', 'Each location has its own running balance. Pro has unlimited cash boxes.'),
                  ('fa-users', 't-blue', 'Managers, their own login', 'On Pro, each manager records handoffs on their own phone, with role-based permissions.'),
                  ('fa-calendar-day', 't-orange', 'Daily cash report', 'Opening balance, cash in, cash out and the expected closing balance for every location.'),
                  ('fa-magnifying-glass', 't-violet', 'Find any handoff', 'Search by location, amount, date or name when a number looks wrong.'),
                  ('fa-cash-register', 't-pink', 'Works next to your register', 'SpendNote doesn&rsquo;t replace your POS. It records the cash that leaves the drawer.'),
                  ('fa-file-csv', 't-green', 'CSV export', 'Every location&rsquo;s cash in one file for your bookkeeper.')],
        'fit': {'pick': 'pro',
                'standard': ('Two locations, and you do the pickups yourself', ['2 cash boxes, one per location', '1 user']),
                'pro': ('Three or more locations, or managers who record their own handoffs', [])},
        'faq': [('Does it replace our POS or register?', 'No. Your register keeps the sales. SpendNote records the cash that moves between people: paid-outs, the count at close, bank runs and pickups.'),
                ('Do my managers need an account?', 'On Pro, yes: 3 users are included, each with their own login, and more are $5/month each on monthly billing. On Standard, one person uses the account and others sign on that phone.'),
                ('Our techs collect cash in the field. Does it fit?', 'Yes. The tech records the payment on a phone and the customer signs on screen; the cash handed in at the office is a signed handoff too. On Pro, each tech can have their own login.'),
                ('Is this accounting software?', 'No. SpendNote documents cash handoffs. It doesn&rsquo;t do bookkeeping, payroll or taxes, but you can export everything to CSV for whoever does.')],
        'founder': 'I wrote to you because when a business has more than one location, the owner is rarely the one counting the cash, and the gap between the register and the bank is where questions start.',
        'final': ('See every location&rsquo;s cash, without driving there.', 'Set up in a few minutes: one cash box per location, and your managers are ready.'),
    },
    {
        'slug': 'junk-removal-and-pest-control', 'utm': 'field',
        'title': 'SpendNote for Junk Removal & Pest Control: Cash Your Techs Collect, Signed on Site',
        'desc': 'The free receipt maker from our email, plus SpendNote: the tech writes the receipt on a phone, the customer signs on screen, and the cash handed in at the office is signed for too. 14 days free.',
        'pill': 'Junk removal &amp; pest control', 'eyebrow': 'Techs who collect cash on site',
        'kw': 'For junk removal &amp; pest control companies',
        'h1': 'Your techs take the cash. <span class="mark">You see it.</span>',
        'lead': 'When a customer pays the crew in cash, the tech writes the receipt on their phone and <strong>the customer signs on screen</strong>. The payment shows up in your account right away, and the cash handed in at the end of the day is signed for too. Tech logins are on the Pro plan.',
        'tool': {'type': 'receipt', 'btn': 'Open the free receipt maker', 'h2': 'Write a job receipt right now',
                 'p': 'The free receipt maker from my email: fill it in on a phone or computer, print two copies on one page so the customer and the tech both sign (&ldquo;Paid by&rdquo; and &ldquo;Received by&rdquo;), or save it as a PDF. No sign-up.',
                 'attrs': {'data-title': 'Cash Payment Receipt', 'data-ph-from': 'e.g. Linda Harris', 'data-ph-to': 'e.g. Haul Pros, North branch',
                           'data-ph-for': 'e.g. Garage cleanout, 2 loads',
                           'data-upsell-title': 'Crews collecting cash every day?',
                           'data-upsell-text': 'SpendNote saves every receipt with the customer\u2019s signature, keeps a cash box per truck or branch, and records the cash each tech hands in.'}},
        'chips': [('fa-signature', 'Customer signs', 'on the tech&rsquo;s phone'), ('fa-truck', 'A cash box per truck', 'or per branch'), ('fa-right-left', 'Cash handed in', 'signed at the office')],
        'talk': {'them': ('Customer', '&ldquo;I paid your guy $400 in cash for the cleanout.&rdquo;'),
                 'you': ('Office', '&ldquo;The crew handed in $350&hellip;&rdquo;'),
                 'q': 'A different price on site, or cash that never made it back?',
                 'h3': 'The receipt was signed on site.',
                 'p': 'The tech writes the receipt when the customer pays, the customer signs, and the payment shows up in your account right away. What the tech hands in at night is a signed handoff too.',
                 'rows': [('Received from', 'Linda Harris'), ('For', 'Garage cleanout, 2 loads'), ('Amount', '$400.00'), ('Received by', 'Truck 3, Dave')],
                 'sig': 'Customer signed on screen'},
        'trail': {'h2': 'From the customer to the office, on record.', 'p': 'Cash on a job never travels without a receipt.',
                  'steps': [('fa-house', 'On site', 'The customer pays the tech in cash.', 'Signed'),
                            ('fa-mobile-screen', 'Receipt on the phone', 'The tech writes it; the customer signs on screen.', 'Signed'),
                            ('fa-eye', 'You see it', 'The payment shows up in your account right away (Pro).', 'Live balance'),
                            ('fa-building', 'Cash handed in', 'At the end of the day the tech hands the cash to the office; both sign.', 'Signed')]},
        'gallery': [('new', 'Record the payment', 'Customer, amount and the job, in a few taps.'),
                    ('sign', 'The customer signs', 'With a finger, on site. A saved signature can&rsquo;t be changed.'),
                    ('pdf', 'Their copy', 'A PDF that shows who paid, who received, and when each one signed.')],
        'tiles': [('fa-truck', 't-green', 'A cash box per truck', 'Or per branch. Each has its own running balance, so you know who&rsquo;s holding what.'),
                  ('fa-users', 't-blue', 'Tech logins', 'On Pro, techs record payments on their own phones, with role-based permissions; you see them all.'),
                  ('fa-magnifying-glass', 't-orange', 'Paid or not?', 'Search by customer, amount or date across every truck.'),
                  ('fa-calendar-day', 't-violet', 'Daily cash report', 'Opening balance, cash in, cash out and the expected closing balance.'),
                  ('fa-file-csv', 't-pink', 'CSV export', 'Every cash payment in one file for your bookkeeper.'),
                  ('fa-image', 't-green', 'Your logo on receipts', 'Customers get a receipt with your company name and logo.')],
        'fit': {'pick': 'pro',
                'standard': ('One crew, and you collect the cash yourself', ['2 cash boxes', '1 user']),
                'pro': ('Several trucks or branches with techs who take cash', [])},
        'faq': [('Can my techs use it on their own phones?', 'Yes, on Pro: 3 users are included, each with their own login, and more users are $5/month each on monthly billing.'),
                ('Does the customer need an account?', 'No. They sign with a finger on the tech&rsquo;s phone. Only your team needs SpendNote accounts.'),
                ('What if the customer isn&rsquo;t there to sign?', 'Write the receipt when the cash is picked up. The customer&rsquo;s signature can be skipped, and the tech is on record as the one who received it.'),
                ('Is this invoicing or dispatch software?', 'No. SpendNote documents cash that changes hands. It doesn&rsquo;t send invoices, schedule jobs or take card payments.')],
        'founder': 'I wrote to you because when techs collect cash on site, the office only sees what comes back at night, and the gap between the two is where questions start.',
        'final': ('Know every cash payment your crews take.', 'Set up in a few minutes: one cash box per truck or branch, and your techs are ready.'),
    },
]


def attrs(d):
    return ' '.join('%s="%s"' % (k, html.escape(v, quote=True)) for k, v in d.items())


TOOLS = {
    'receipt': {'id': 'freeReceipt', 'js': '/assets/js/free-receipt.js?v=4', 'css': [], 'name': 'receipt maker'},
    'count': {'id': 'freeCashCount', 'js': '/assets/js/free-cash-count.js?v=2',
              'css': ['/assets/css/free-cash-report.css?v=1', '/assets/css/free-cash-count.css?v=1'], 'name': 'count sheet'},
    'report': {'id': 'freeCashReport', 'js': '/assets/js/free-cash-report.js?v=2',
               'css': ['/assets/css/free-cash-report.css?v=1'], 'name': 'end-of-day cash sheet', 'nav': 'cash sheet'},
}


def page(s):
    tool = s['tool']
    t_def = TOOLS[tool['type']]
    tool_css = '<link rel="stylesheet" href="/assets/css/free-receipt.css?v=2">\n' + ''.join(
        '    <link rel="stylesheet" href="%s">\n' % c for c in t_def['css'])
    tool_js = t_def['js']
    tool_div = '<div id="%s" %s></div>' % (t_def['id'], attrs(tool['attrs']))
    tool_name = t_def['name']
    noscript = 'the free ' + tool_name
    lp = 'for-' + s['utm']

    chips = '\n'.join(
        '            <div class="chip chip-%d"><span class="ic"><i class="fas %s"></i></span><span>%s<small>%s</small></span></div>' % (i + 1, c[0], c[1], c[2])
        for i, c in enumerate(s['chips']))

    t = s['talk']
    rows = '\n'.join('                        <div class="rcpt-row"><span>%s</span><b>%s</b></div>' % r for r in t['rows'])

    trail = '\n'.join(
        '            <div class="trail-step rv"><div class="trail-ic"><i class="fas %s"></i></div><h3>%s</h3><p>%s</p><span class="trail-badge"><i class="fas fa-check"></i> %s</span></div>' % st
        for st in s['trail']['steps'])

    gallery = '\n'.join(
        '            <figure class="pg rv"><div class="ph"><img src="%s" alt="%s" width="560" height="1091" loading="lazy" decoding="async"></div>'
        '<figcaption><strong>%s</strong><span>%s</span></figcaption></figure>' % (PHONES[g[0]][0], PHONES[g[0]][1], g[1], g[2])
        for g in s['gallery'])

    tiles = '\n'.join(
        '            <div class="tile rv"><div class="ti %s"><i class="fas %s"></i></div><h3>%s</h3><p>%s</p></div>' % (c, ic, h, p)
        for ic, c, h, p in s['tiles'])

    fit = s['fit']
    std_items = fit['standard'][1] + STANDARD_BASE
    pro_items = fit['pro'][1] + PRO_BASE

    def fit_card(name, price, who, items, pick):
        lis = ''.join('<li><i class="fas fa-check"></i> %s</li>' % x for x in items)
        return ('<div class="fit-card%s rv"><h3>%s <span>%s</span></h3><p class="fit-who">%s</p><ul>%s</ul></div>'
                % (' fit-pick' if pick else '', name, price, who, lis))

    fit_html = (fit_card('Standard', '$19/month, or $15.83/month billed yearly', fit['standard'][0], std_items, fit['pick'] == 'standard') + '\n            '
                + fit_card('Pro', '$29/month, or $24.17/month billed yearly', fit['pro'][0], pro_items, fit['pick'] == 'pro'))

    faq = '\n'.join(
        '            <details>\n                <summary>%s</summary>\n                <p>%s</p>\n            </details>' % q
        for q in s['faq'] + COMMON_FAQ_TAIL)

    return f'''<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <script src="/assets/js/twa-guard.js?v=20261201-twa"></script>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex, follow">
    <title>{s['title']}</title>
    <meta name="description" content="{s['desc']}">
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <link rel="alternate icon" type="image/x-icon" href="/favicon.ico">

    <script src="/assets/js/consent.js?v=20261201-twa"></script>
    <script>document.documentElement.classList.add('js');</script>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="preconnect" href="https://cdnjs.cloudflare.com" crossorigin>
    <link rel="preload" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap" as="style" onload="this.onload=null;this.rel='stylesheet'">
    <noscript><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap" rel="stylesheet"></noscript>
    <link rel="preload" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
    <noscript><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"></noscript>
    <link rel="stylesheet" href="/assets/css/main.css?v=20261107-footer">
    <link rel="stylesheet" href="/assets/css/lp.css?v=19">
    {tool_css}    <link rel="stylesheet" href="/assets/css/for.css?v=1">
</head>
<body data-lp="{lp}">

<nav class="site-nav">
    <div class="nav-container">
        <a href="/" class="logo">
            {LOGO.format(s=32)}
            <span>SpendNote</span>
        </a>
        <button class="nav-hamburger" id="landingNavHamburger" aria-label="Open menu" aria-expanded="false">
            <span></span><span></span><span></span>
        </button>
        <ul class="nav-links" id="landingNavLinks">
            <li><a href="#tool">Free {t_def.get('nav', tool_name)}</a></li>
            <li><a href="#how">How it works</a></li>
            <li><a href="#pricing">Pricing</a></li>
            <li><a href="/spendnote-login" class="btn btn-secondary">Log in</a></li>
            <li><a href="/spendnote-signup" class="btn btn-primary" data-cta="nav">Start free trial</a></li>
        </ul>
    </div>
</nav>
<script>
(function() {{
    var btn = document.getElementById('landingNavHamburger');
    var links = document.getElementById('landingNavLinks');
    if (!btn || !links) return;
    function close() {{
        links.classList.remove('nav-open');
        btn.classList.remove('nav-hamburger--open');
        btn.setAttribute('aria-expanded', 'false');
    }}
    btn.addEventListener('click', function(e) {{
        e.stopPropagation();
        var isOpen = links.classList.toggle('nav-open');
        btn.classList.toggle('nav-hamburger--open', isOpen);
        btn.setAttribute('aria-expanded', String(isOpen));
    }});
    document.addEventListener('click', function(e) {{
        if (!e.target.closest('.site-nav') && links.classList.contains('nav-open')) close();
    }});
    links.querySelectorAll('a').forEach(function(a) {{ a.addEventListener('click', close); }});
}})();
</script>

<main>
<section class="hero for-hero">
    <div class="wrap">
        <div>
            <div class="eyebrow"><span class="pill">{s['pill']}</span> {s['eyebrow']}</div>
            <h1>
                <span class="kw">{s['kw']}</span>
                {s['h1']}
            </h1>
            <p class="hero-lead">{s['lead']}</p>
            <div class="hero-cta">
                <a href="#tool" class="btn btn-go btn-big" data-cta="hero-tool">{tool['btn']} <i class="fas fa-arrow-down"></i></a>
                <a href="/spendnote-signup" class="btn btn-ghost btn-big" data-cta="hero">Start the 14-day free trial</a>
            </div>
            <div class="micro">
                <span><i class="fas fa-check-circle"></i> Free tool, no sign-up</span>
                <span><i class="fas fa-check-circle"></i> 14 days free</span>
                <span><i class="fas fa-check-circle"></i> No credit card</span>
            </div>
        </div>

        <div class="for-stage">
            <div class="ph ph-back"><img src="{PHONES[s.get('hero_back', 'pdf')][0]}" alt="{PHONES[s.get('hero_back', 'pdf')][1]}" width="560" height="1091" decoding="async"></div>
            <div class="ph ph-front"><img src="{PHONES['sign'][0]}" alt="{PHONES['sign'][1]}" width="560" height="1091" fetchpriority="high" decoding="async"></div>
{chips}
        </div>
    </div>
</section>

<section class="fr-sec for-tool" id="tool">
    <div class="wrap">
        <div class="fr-head">
            <span class="kicker"><i class="fas fa-envelope-open-text"></i> From my email &middot; free, no sign-up</span>
            <h2>{tool['h2']}</h2>
            <p>{tool['p']}</p>
        </div>
        {tool_div}
        <noscript><p style="text-align:center">Turn on JavaScript to use {noscript}.</p></noscript>
    </div>
</section>

<section class="sec">
    <div class="wrap">
        <div class="sec-head rv">
            <span class="kicker">Sound familiar?</span>
            <h2>Cash is quick. Proving it later isn&rsquo;t.</h2>
        </div>
        <div class="talk">
            <div class="talk-thread rv">
                <div class="bubble bubble-them"><small>{t['them'][0]}</small>{t['them'][1]}</div>
                <div class="bubble bubble-you"><small>{t['you'][0]}</small>{t['you'][1]}</div>
                <div class="bubble bubble-q">{t['q']}</div>
            </div>
            <div class="talk-fix rv">
                <span class="kicker">With SpendNote</span>
                <h3>{t['h3']}</h3>
                <p>{t['p']}</p>
                <div class="rcpt">
{rows}
                    <div class="rcpt-sig"><i class="fas fa-signature"></i> {t['sig']}</div>
                </div>
            </div>
        </div>
    </div>
</section>

<section class="sec sec-alt" id="how">
    <div class="wrap">
        <div class="sec-head rv">
            <span class="kicker">How it works</span>
            <h2>{s['trail']['h2']}</h2>
            <p>{s['trail']['p']}</p>
        </div>
        <div class="trail">
{trail}
        </div>
    </div>
</section>

<section class="sec">
    <div class="wrap">
        <div class="sec-head rv">
            <span class="kicker">On your phone</span>
            <h2>Record it, sign it, done.</h2>
            <p>Real SpendNote screens. It works in the browser on any phone, tablet or computer, and there&rsquo;s an Android app.</p>
        </div>
        <div class="phones">
{gallery}
        </div>
    </div>
</section>

<section class="sec sec-alt">
    <div class="wrap show">
        <div class="rv">
            <span class="kicker">17-second demo</span>
            <h2>See the whole thing once.</h2>
            <p>From the cash box to a new entry, signing on screen, and the signed receipt with your logo.</p>
            <ul class="ticks">
                <li><i class="fas fa-check-circle"></i> Sign on screen at the handoff, or print and sign on paper</li>
                <li><i class="fas fa-check-circle"></i> Every receipt numbered and saved</li>
                <li><i class="fas fa-check-circle"></i> A running balance for every cash box</li>
            </ul>
            <a href="/spendnote-signup" class="btn btn-go" data-cta="demo">Try it free for 14 days <i class="fas fa-arrow-right"></i></a>
        </div>
        <div class="lp-clip rv"><video class="lp-video" muted loop playsinline preload="none" width="1152" height="720" poster="/assets/video/spendnote-hero-poster.jpg" data-src="/assets/video/spendnote-hero.mp4" aria-label="SpendNote in 17 seconds: a shared cash box, a new transaction, signing on screen and a signed cash receipt with your logo"></video></div>
    </div>
</section>

<section class="sec">
    <div class="wrap">
        <div class="sec-head rv">
            <span class="kicker">What you get</span>
            <h2>Made for the cash you actually handle.</h2>
        </div>
        <div class="bento">
{tiles}
        </div>
    </div>
</section>

<section class="sec sec-alt" id="pricing">
    <div class="wrap">
        <div class="sec-head rv">
            <span class="kicker">Pricing</span>
            <h2>Try everything. Pay nothing for 14 days.</h2>
            <p>No credit card to start. After the trial, pick the plan that fits, or just walk away.</p>
        </div>
        <div class="price-card rv">
            <div class="price-free">
                <div>Free trial</div>
                <div class="big">$0</div>
                <p>14 days, every feature.<br>No credit card needed.</p>
                <a href="/spendnote-signup" class="btn btn-white" data-cta="pricing">Start free <i class="fas fa-arrow-right"></i></a>
            </div>
            <div class="price-after">
                <h3>Then, if it helps</h3>
                <div class="big">$19 <small>/ month</small></div>
                <ul>
                    <li><i class="fas fa-check"></i> Unlimited receipts</li>
                    <li><i class="fas fa-check"></i> On-screen signing, both sides</li>
                    <li><i class="fas fa-check"></i> Print, PDF &amp; CSV export</li>
                    <li><i class="fas fa-check"></i> Daily cash report</li>
                </ul>
                <div class="note">Or $15.83/month billed yearly. Cancel anytime. <a href="/spendnote-pricing">All plans</a></div>
            </div>
        </div>
        <div class="fit">
            {fit_html}
        </div>
    </div>
</section>

<section class="sec">
    <div class="wrap">
        <div class="sec-head rv">
            <span class="kicker">Questions</span>
            <h2>Quick answers.</h2>
        </div>
        <div class="faq">
{faq}
        </div>
    </div>
</section>

<section class="sec sec-alt">
    <div class="wrap">
        <div class="founder rv">
            <div class="founder-av" aria-hidden="true">S</div>
            <div>
                <p>Hi, I&rsquo;m Sild. I build SpendNote at Sildsys, a small software company. {s['founder']}</p>
                <p>Use the free {tool_name} as often as you like. If you&rsquo;d rather have every handoff signed on a phone and saved, try SpendNote free for 14 days, no credit card. And if something is missing for the way you work, just reply to my email. I read every one.</p>
                <p class="sign">Sild</p>
                <span class="role">Founder, SpendNote</span>
            </div>
        </div>
    </div>
</section>

<section class="final">
    <div class="wrap rv">
        <h2>{s['final'][0]}</h2>
        <p>{s['final'][1]}</p>
        <a href="/spendnote-signup" class="btn btn-white btn-big" data-cta="final">Start my free trial <i class="fas fa-arrow-right"></i></a>
        <div class="micro">
            <span><i class="fas fa-star"></i> 14 days free</span>
            <span><i class="fas fa-star"></i> No credit card</span>
            <span><i class="fas fa-star"></i> Cancel anytime</span>
        </div>
    </div>
</section>
</main>

<footer class="for-foot">
    <div class="wrap">
        <span>&copy; 2026 Sildsys, LLC &middot; SpendNote. Cash handoff documentation only. Not a tax or accounting tool.</span>
        <nav aria-label="Footer">
            <a href="/spendnote-pricing">Pricing</a>
            <a href="/spendnote-faq">FAQ</a>
            <a href="/spendnote-terms">Terms</a>
            <a href="/spendnote-privacy">Privacy</a>
        </nav>
    </div>
</footer>

<div class="m-cta" id="mCta"><a href="/spendnote-signup" class="btn btn-go btn-big" data-cta="sticky">Start the 14-day free trial</a></div>

<script src="{tool_js}" defer></script>
<script src="/assets/js/lp.js?v=3" defer></script>
<script>
window.addEventListener('load', function() {{
    var t = location.hash && document.getElementById(location.hash.slice(1));
    if (t) t.scrollIntoView();
}});
</script>
</body>
</html>
'''


def main():
    os.makedirs(OUT, exist_ok=True)
    for s in SEGMENTS:
        path = os.path.join(OUT, s['slug'] + '.html')
        with open(path, 'w', encoding='utf-8', newline='\n') as f:
            f.write(page(s))
        print('wrote', os.path.relpath(path, ROOT))


if __name__ == '__main__':
    main()
