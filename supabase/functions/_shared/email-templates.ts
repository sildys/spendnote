type BaseEmailTemplate = {
  subject: string;
  html: string;
  text: string;
};

const esc = (value: string): string => String(value || "")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/\"/g, "&quot;")
  .replace(/'/g, "&#39;");

const LOGO_HTML = `<span style="display:block;line-height:0;"><img src="https://spendnote.app/assets/images/spendnote-logo-email.png?v=20261023" alt="SpendNote" width="140" style="display:block;height:auto;border:0;outline:none;text-decoration:none;"/></span>`;

// Same shell as the receipt email (send-receipt-email/receipt-email.ts).
// Tables + solid colors only: Outlook desktop drops gradients and most div styling.
export const appCard = (title: string, subtitle: string, bodyHtml: string): string => `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light" />
    <meta name="supported-color-schemes" content="light" />
  </head>
  <body style="margin:0;padding:0;background-color:#f4f5f7;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#f4f5f7;">${subtitle}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;background-color:#f4f5f7;font-family:Arial,'Helvetica Neue',Helvetica,sans-serif;">
      <tr>
        <td align="center" style="padding:32px 12px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:separate;width:100%;max-width:600px;background-color:#ffffff;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="height:4px;line-height:4px;font-size:0;background-color:#059669;">&nbsp;</td>
            </tr>
            <tr>
              <td style="padding:22px 32px 0 32px;line-height:0;">${LOGO_HTML}</td>
            </tr>
            <tr>
              <td style="padding:22px 32px 4px 32px;">
                <div style="font-size:22px;line-height:1.3;font-weight:700;color:#111111;">${title}</div>
                <div style="font-size:14px;line-height:1.5;color:#4b5563;margin-top:4px;">${subtitle}</div>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 32px 28px 32px;font-size:14px;line-height:1.6;color:#111111;">${bodyHtml}</td>
            </tr>
            <tr>
              <td style="padding:18px 32px;background-color:#fafafa;border-top:1px solid #eeeeee;font-size:12px;line-height:1.6;color:#6b7280;">
                <a href="https://spendnote.app/" style="color:#047857;font-weight:700;text-decoration:none;">SpendNote</a> &middot; Proof of cash handoff for teams &middot; Not a tax document.<br />
                &copy; 2026 SpendNote
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

const CTA_STYLE = "display:inline-block;background-color:#059669;color:#ffffff;text-decoration:none;padding:13px 26px;border-radius:8px;font-weight:700;font-size:15px;";
const LINK_COLOR = "#047857";

// ─── Invite email ───────────────────────────────────────────────────────────────

export const renderInviteEmailTemplate = (args: {
  /** Display name only (no email); empty → anonymous fallback */
  inviterDisplayName?: string;
  role: "Admin" | "User";
  /** Invite URL, e.g. https://spendnote.app/signup?inviteToken=... */
  inviteShortUrl: string;
}): BaseEmailTemplate => {
  const nameRaw = String(args.inviterDisplayName || "").trim();
  const role = args.role === "Admin" ? "an Admin" : "a team member";
  const roleShort = args.role === "Admin" ? "Admin" : "User";
  const shortUrl = esc(String(args.inviteShortUrl || "").trim());

  const subject = nameRaw
    ? `${nameRaw} invited you to SpendNote`
    : `You've been invited to SpendNote`;

  const whoLine = nameRaw
    ? `<strong>${esc(nameRaw)}</strong> invited you to join as ${role}.`
    : `Someone from your team invited you to join as ${role}.`;

  const whoText = nameRaw
    ? `${nameRaw} invited you to join as ${role}.`
    : `Someone from your team invited you to join as ${role}.`;

  const html = appCard(
    "You're invited",
    "Join your team \u2014 see who has the cash, right now.",
    `
      <p style="margin:0 0 10px;">${whoLine}</p>
      <p style="margin:0 0 14px;">SpendNote records every cash handoff &mdash; who took it, when, and how much &mdash; so nothing goes unaccounted for.</p>
      <div style="margin:18px 0 16px;">
        <a href="${shortUrl}" style="${CTA_STYLE}">Accept invitation &rarr;</a>
      </div>
      <p style="margin:0 0 10px;color:#374151;font-size:13px;">If the button doesn't work, open this link:</p>
      <p style="margin:0 0 16px;"><a href="${shortUrl}" style="color:${LINK_COLOR};font-size:14px;font-weight:600;">${shortUrl}</a></p>
      <p style="margin:0;color:#6b7280;font-size:12px;">If you didn't expect this, you can safely ignore this email.</p>
    `,
  );

  const text =
    `${subject}\n\nJoin your team \u2014 see who has the cash, right now.\n\n${whoText}\n\nAccept invitation (one tap):\n${args.inviteShortUrl}\n\nIf you didn't expect this invite, ignore this email.`;

  return { subject, html, text };
};

// ─── Welcome (account created) ──────────────────────────────────────────────────

export const renderWelcomeAccountCreatedTemplate = (args: {
  fullName?: string;
  loginUrl: string;
}): BaseEmailTemplate => {
  const name = esc(String(args.fullName || "there").trim() || "there");
  const loginUrl = esc(args.loginUrl || "https://spendnote.app/spendnote-login");
  const subject = "Welcome to SpendNote \u2014 record your first cash handoff";

  const html = appCard(
    "Welcome to SpendNote",
    "Your account is ready. Your first record takes about 30 seconds.",
    `
      <p style="margin:0 0 10px;">Hi ${name},</p>
      <p style="margin:0 0 14px;">Whenever cash changes hands, record it in SpendNote: who, when and how much. You get a receipt both sides can keep, and a running balance for every cash box.</p>
      <div style="margin:18px 0 16px;">
        <a href="${loginUrl}" style="${CTA_STYLE}">Record your first transaction &rarr;</a>
      </div>
      <p style="margin:0 0 6px;color:#374151;font-size:13px;"><strong>What happens next:</strong></p>
      <ul style="margin:0 0 14px;padding-left:18px;color:#374151;font-size:13px;">
        <li>Record your first cash movement &mdash; 30 seconds</li>
        <li>Get an instant receipt you can print or share</li>
        <li>Every handoff is logged with who, when, and how much</li>
      </ul>
      <p style="margin:0 0 14px;color:#374151;font-size:13px;">Your trial is free for 14 days, with every feature and no credit card. After that, plans start at $19/month. <a href="https://spendnote.app/spendnote-pricing" style="color:${LINK_COLOR};">See pricing</a></p>
      <p style="margin:0;color:#6b7280;font-size:12px;">Need help? Visit our <a href="https://spendnote.app/spendnote-faq" style="color:${LINK_COLOR};">FAQ</a> or contact <a href="mailto:support@spendnote.app" style="color:${LINK_COLOR};">support@spendnote.app</a>.</p>
    `,
  );

  const text = `${subject}\n\nHi ${args.fullName || "there"},\n\nWhenever cash changes hands, record it in SpendNote: who, when and how much. You get a receipt both sides can keep, and a running balance for every cash box.\n\nRecord your first transaction: ${args.loginUrl}\n\nYour trial is free for 14 days, with every feature and no credit card. After that, plans start at $19/month. See pricing: https://spendnote.app/spendnote-pricing\n\nNeed help? https://spendnote.app/spendnote-faq or support@spendnote.app`;
  return { subject, html, text };
};

// ─── Email confirmation ─────────────────────────────────────────────────────────

export const renderEmailConfirmationTemplate = (args: {
  fullName?: string;
  confirmUrl: string;
}): BaseEmailTemplate => {
  const name = esc(String(args.fullName || "there").trim() || "there");
  const confirmUrl = esc(args.confirmUrl || "");
  const subject = "Confirm your email to start using SpendNote";

  const html = appCard(
    "Confirm your email",
    "One click and your account is active.",
    `
      <p style="margin:0 0 10px;">Hi ${name}, please confirm your email address. After that you can start recording cash handoffs right away.</p>
      <div style="margin:18px 0 16px;">
        <a href="${confirmUrl}" style="${CTA_STYLE}">Confirm email &rarr;</a>
      </div>
      <p style="margin:0 0 10px;color:#374151;font-size:13px;">If the button doesn't work, use this link:</p>
      <p style="margin:0 0 16px;"><a href="${confirmUrl}" style="color:${LINK_COLOR};word-break:break-all;font-size:13px;">${confirmUrl}</a></p>
      <p style="margin:0;color:#6b7280;font-size:12px;">If you didn't create this account, you can safely ignore this email.</p>
    `,
  );

  const text = `${subject}\n\nHi ${args.fullName || "there"}, please confirm your email address:\n${args.confirmUrl}\n\nIf you didn't create this account, you can ignore this email.`;
  return { subject, html, text };
};

// ─── Invite accepted (admin notification) ────────────────────────────────────────

export const renderInviteAcceptedAdminTemplate = (args: {
  adminName?: string;
  acceptedUserName?: string;
  acceptedUserEmail: string;
  orgName?: string;
  teamUrl: string;
}): BaseEmailTemplate => {
  const adminName = esc(String(args.adminName || "there").trim() || "there");
  const acceptedUser = esc(String(args.acceptedUserName || "A user").trim() || "A user");
  const acceptedUserEmail = esc(args.acceptedUserEmail || "");
  const orgName = esc(String(args.orgName || "your team").trim() || "your team");
  const teamUrl = esc(args.teamUrl || "https://spendnote.app/spendnote-team");
  const subject = `${args.acceptedUserName || args.acceptedUserEmail || "A user"} joined your team`;

  const html = appCard(
    "New team member",
    `${esc(String(args.acceptedUserName || args.acceptedUserEmail || "Someone"))} is now on your team.`,
    `
      <p style="margin:0 0 10px;">Hi ${adminName},</p>
      <p style="margin:0 0 10px;"><strong>${acceptedUser}</strong> (${acceptedUserEmail}) accepted your invitation and joined ${orgName}.</p>
      <p style="margin:0 0 14px;font-size:13px;color:#374151;">You can now assign Cash Box access from Team settings.</p>
      <div style="margin:18px 0 16px;">
        <a href="${teamUrl}" style="${CTA_STYLE}">Manage team &rarr;</a>
      </div>
    `,
  );

  const text = `New team member\n\nHi ${args.adminName || "there"}, ${args.acceptedUserName || args.acceptedUserEmail} accepted your invitation and joined ${args.orgName || "your team"}.\nManage team: ${args.teamUrl}`;
  return { subject, html, text };
};

// ─── Password reset ─────────────────────────────────────────────────────────────

export const renderPasswordResetTemplate = (args: {
  resetUrl: string;
}): BaseEmailTemplate => {
  const resetUrl = esc(args.resetUrl || "");
  const subject = "Reset your SpendNote password";

  const html = appCard(
    "Reset your password",
    "We received a password reset request.",
    `
      <p style="margin:0 0 10px;">Someone requested a password reset for your SpendNote account.</p>
      <p style="margin:0 0 14px;">Click below to choose a new password. This link expires in 1 hour.</p>
      <div style="margin:18px 0 16px;">
        <a href="${resetUrl}" style="${CTA_STYLE}">Reset password &rarr;</a>
      </div>
      <p style="margin:0 0 10px;color:#374151;font-size:13px;">If the button doesn't work, use this link:</p>
      <p style="margin:0 0 16px;"><a href="${resetUrl}" style="color:${LINK_COLOR};word-break:break-all;font-size:13px;">${resetUrl}</a></p>
      <p style="margin:0;color:#6b7280;font-size:12px;">If you didn't request this, you can safely ignore this email.</p>
    `,
  );

  const text = `Reset your SpendNote password\n\nWe received a request to reset your password.\nReset link (expires in 1 hour):\n${args.resetUrl}\n\nIf you didn't request this, you can ignore this email.`;
  return { subject, html, text };
};

// ─── First transaction congratulations ──────────────────────────────────────────

export const renderFirstTransactionTemplate = (args: {
  fullName?: string;
  dashboardUrl: string;
}): BaseEmailTemplate => {
  const name = esc(String(args.fullName || "there").trim() || "there");
  const dashboardUrl = esc(args.dashboardUrl || "https://spendnote.app/dashboard");
  const subject = "Your first cash movement is on record";

  const html = appCard(
    "Your first cash movement is on record",
    "Who, when and how much, with a receipt to match.",
    `
      <p style="margin:0 0 10px;">Nice work, ${name}.</p>
      <p style="margin:0 0 14px;">Your first cash movement is documented: who, when and how much. You can print or share its receipt any time from the transaction.</p>
      <div style="margin:18px 0 16px;">
        <a href="${dashboardUrl}" style="${CTA_STYLE}">Open SpendNote &rarr;</a>
      </div>
      <p style="margin:0;color:#6b7280;font-size:12px;">Tip: most teams start with an opening balance, then record each payment as it happens.</p>
    `,
  );

  const text = `Your first cash movement is on record\n\nNice work, ${args.fullName || "there"}. Your first cash movement is documented: who, when and how much. You can print or share its receipt any time from the transaction.\n\nTip: most teams start with an opening balance, then record each payment as it happens.\n\nOpen SpendNote: ${args.dashboardUrl}`;
  return { subject, html, text };
};

// ─── First transaction (team member) ─────────────────────────────────────────────

export const renderFirstTransactionTeamTemplate = (args: {
  fullName?: string;
  orgName?: string;
  dashboardUrl: string;
}): BaseEmailTemplate => {
  const name = esc(String(args.fullName || "there").trim() || "there");
  const org = esc(String(args.orgName || "your team").trim() || "your team");
  const dashboardUrl = esc(args.dashboardUrl || "https://spendnote.app/dashboard");
  const subject = "Your first transaction is on record";

  const html = appCard(
    "First transaction recorded",
    `${org} can now see this handoff.`,
    `
      <p style="margin:0 0 10px;">Nice work, ${name}.</p>
      <p style="margin:0 0 14px;">Your first cash movement is documented: who, when and how much. Your team can see it right away.</p>
      <div style="margin:18px 0 16px;">
        <a href="${dashboardUrl}" style="${CTA_STYLE}">Open SpendNote &rarr;</a>
      </div>
      <p style="margin:0;color:#6b7280;font-size:12px;">Need help? Visit our <a href="https://spendnote.app/spendnote-faq" style="color:${LINK_COLOR};">FAQ</a> or contact <a href="mailto:support@spendnote.app" style="color:${LINK_COLOR};">support@spendnote.app</a>.</p>
    `,
  );

  const text = `Your first transaction is on record\n\nNice work, ${args.fullName || "there"}. Your first cash movement is documented and your team can see it right away.\n\nOpen SpendNote: ${args.dashboardUrl}`;
  return { subject, html, text };
};

// ─── Trial expiry warning ───────────────────────────────────────────────────────

export const renderTrialExpiryWarningTemplate = (args: {
  fullName?: string;
  daysLeft: number;
  pricingUrl: string;
  txCount?: number;
}): BaseEmailTemplate => {
  const name = esc(String(args.fullName || "there").trim() || "there");
  const days = Math.max(0, args.daysLeft || 0);
  const pricingUrl = esc(args.pricingUrl || "https://spendnote.app/spendnote-pricing");
  const urgency = days <= 1 ? "expires today" : `expires in ${days} days`;
  const subject = `Your SpendNote trial ${urgency}`;
  const txCount = args.txCount ?? 0;

  const txLine = txCount > 0
    ? `<p style="margin:0 0 10px;font-weight:700;">You've recorded ${txCount} transaction${txCount === 1 ? "" : "s"}. After expiry, you can't add new ones.</p>`
    : `<p style="margin:0 0 10px;">You haven't recorded a transaction yet, so there's still time to try it with a real cash handoff.</p>`;

  const html = appCard(
    `Trial ${urgency}`,
    "Choose a plan to keep recording cash handoffs.",
    `
      <p style="margin:0 0 10px;">Hi ${name},</p>
      <p style="margin:0 0 10px;">Your free trial ${urgency}. After that, you won't be able to record new transactions or receipts until you choose a plan.</p>
      ${txLine}
      <p style="margin:0 0 14px;"><strong>Nothing is deleted.</strong> Your existing records stay in your account and you can still view them.</p>
      <div style="margin:18px 0 16px;">
        <a href="${pricingUrl}" style="${CTA_STYLE}">Choose a plan &rarr;</a>
      </div>
      <p style="margin:0 0 14px;color:#374151;font-size:13px;"><strong>Using the SpendNote Android app?</strong> Plans can't be bought inside the app, and the button above may open the app instead of the plans page. <a href="https://spendnote.pages.dev/open-pricing" style="color:${LINK_COLOR};">Open plans in Chrome</a>, or type <strong>spendnote.app/pricing</strong> into Chrome and sign in with the same account.</p>
      <p style="margin:0 0 6px;color:#374151;font-size:13px;"><strong>Plans start at $19/month:</strong></p>
      <ul style="margin:0 0 14px;padding-left:18px;color:#374151;font-size:13px;">
        <li><strong>Standard</strong> &mdash; 2 Cash Boxes, printable receipts, CSV export</li>
        <li><strong>Pro</strong> &mdash; Unlimited Cash Boxes, team access, email receipts</li>
      </ul>
      <p style="margin:0;color:#6b7280;font-size:12px;">Need help? Visit our <a href="https://spendnote.app/spendnote-faq" style="color:${LINK_COLOR};">FAQ</a> or contact <a href="mailto:support@spendnote.app" style="color:${LINK_COLOR};">support@spendnote.app</a>.</p>
    `,
  );

  const txText = txCount > 0
    ? `You've recorded ${txCount} transaction${txCount === 1 ? "" : "s"}. After expiry, you can't add new ones.`
    : "You haven't recorded a transaction yet, so there's still time to try it.";
  const text = `Your SpendNote trial ${urgency}\n\nHi ${args.fullName || "there"},\n\nYour trial ${urgency}.\n${txText}\n\nChoose a plan: ${args.pricingUrl}\n\nUsing the SpendNote Android app? Plans can't be bought inside the app. Open plans in Chrome: https://spendnote.pages.dev/open-pricing`;
  return { subject, html, text };
};

// ─── Upgrade confirmed ──────────────────────────────────────────────────────────

export const renderUpgradeConfirmedTemplate = (args: {
  fullName?: string;
  plan: string;
  dashboardUrl: string;
}): BaseEmailTemplate => {
  const name = esc(String(args.fullName || "there").trim() || "there");
  const plan = esc(String(args.plan || "Standard").trim());
  const dashboardUrl = esc(args.dashboardUrl || "https://spendnote.app/dashboard");
  const subject = `Welcome to SpendNote ${args.plan || "Standard"}`;

  const isPro = String(args.plan || "").toLowerCase() === "pro";
  const featureList = isPro
    ? `<li>Unlimited Cash Boxes</li><li>Team management &mdash; invite your first member</li><li>Email receipts</li><li>Custom receipt labels &amp; logo</li><li>CSV export</li>`
    : `<li>2 Cash Boxes</li><li>Printable and PDF receipts</li><li>Your logo on receipts</li><li>CSV export</li>`;

  const html = appCard(
    `You're on ${plan}`,
    "Thanks for subscribing. Your plan is active now.",
    `
      <p style="margin:0 0 10px;">Hi ${name},</p>
      <p style="margin:0 0 14px;">Your SpendNote <strong>${plan}</strong> plan is now active. Here's what you've unlocked:</p>
      <ul style="margin:0 0 14px;padding-left:18px;color:#374151;font-size:13px;">${featureList}</ul>
      <div style="margin:18px 0 16px;">
        <a href="${dashboardUrl}" style="${CTA_STYLE}">Open SpendNote &rarr;</a>
      </div>
      <p style="margin:0;color:#6b7280;font-size:12px;">Manage your subscription anytime from Settings. Need help? Visit our <a href="https://spendnote.app/spendnote-faq" style="color:${LINK_COLOR};">FAQ</a> or contact <a href="mailto:support@spendnote.app" style="color:${LINK_COLOR};">support@spendnote.app</a>.</p>
    `,
  );

  const text = `Welcome to SpendNote ${args.plan || "Standard"}\n\nHi ${args.fullName || "there"}, thanks for subscribing. Your ${args.plan} plan is active now.\n\nOpen SpendNote: ${args.dashboardUrl}`;
  return { subject, html, text };
};

// ─── Welcome (invited team member) ───────────────────────────────────────────────

export const renderWelcomeInvitedMemberTemplate = (args: {
  fullName?: string;
  inviterName?: string;
  orgName?: string;
  role: string;
  dashboardUrl: string;
}): BaseEmailTemplate => {
  const name = esc(String(args.fullName || "there").trim() || "there");
  const inviter = esc(String(args.inviterName || "Your team admin").trim() || "Your team admin");
  const org = esc(String(args.orgName || "your team").trim() || "your team");
  const role = esc(String(args.role || "User").trim());
  const dashboardUrl = esc(args.dashboardUrl || "https://spendnote.app/dashboard");
  const subject = `You're in — welcome to ${args.orgName || "your team"}`;

  const html = appCard(
    `Welcome to ${org}`,
    `You're now part of the team as ${role}.`,
    `
      <p style="margin:0 0 10px;">Hi ${name},</p>
      <p style="margin:0 0 10px;">${inviter} added you to <strong>${org}</strong> on SpendNote. You're set up as <strong>${role}</strong>.</p>
      <p style="margin:0 0 14px;">Your team uses SpendNote to track cash handoffs &mdash; who took it, when, and how much. Every transaction you record is instantly visible to your team.</p>
      <div style="margin:18px 0 16px;">
        <a href="${dashboardUrl}" style="${CTA_STYLE}">Open your dashboard &rarr;</a>
      </div>
      <p style="margin:0 0 6px;color:#374151;font-size:13px;"><strong>What you can do:</strong></p>
      <ul style="margin:0 0 14px;padding-left:18px;color:#374151;font-size:13px;">
        <li>Record cash movements on Cash Boxes assigned to you</li>
        <li>Generate receipts for every handoff</li>
        <li>See your transaction history</li>
      </ul>
      <p style="margin:0;color:#6b7280;font-size:12px;">Need help? Visit our <a href="https://spendnote.app/spendnote-faq" style="color:${LINK_COLOR};">FAQ</a> or contact <a href="mailto:support@spendnote.app" style="color:${LINK_COLOR};">support@spendnote.app</a>.</p>
    `,
  );

  const text = `Welcome to ${args.orgName || "your team"}\n\nHi ${args.fullName || "there"},\n\n${args.inviterName || "Your team admin"} added you to ${args.orgName || "your team"} on SpendNote as ${args.role || "User"}.\n\nOpen your dashboard: ${args.dashboardUrl}\n\nNeed help? https://spendnote.app/spendnote-faq or support@spendnote.app`;
  return { subject, html, text };
};

// ─── Removed from team (former org member) ───────────────────────────────────────

export const renderTeamMemberRemovedTemplate = (args: {
  fullName?: string;
  orgName?: string;
  dashboardUrl: string;
}): BaseEmailTemplate => {
  const name = esc(String(args.fullName || "there").trim() || "there");
  const org = esc(String(args.orgName || "your team").trim() || "your team");
  const dashboardUrl = esc(args.dashboardUrl || "https://spendnote.app/dashboard");
  const subject = `You've been removed from ${args.orgName || "a team"} on SpendNote`;

  const html = appCard(
    "Team access removed",
    `You no longer have access to ${org}.`,
    `
      <p style="margin:0 0 10px;">Hi ${name},</p>
      <p style="margin:0 0 10px;">A team owner or admin removed you from <strong>${org}</strong> on SpendNote. You can no longer see that team's Cash Boxes, transactions, or contacts.</p>
      <p style="margin:0 0 14px;">Your SpendNote account is still active. If you had a personal Cash Box with no activity, it may have been cleared so you start fresh on your own.</p>
      <div style="margin:18px 0 16px;">
        <a href="${dashboardUrl}" style="${CTA_STYLE}">Open your dashboard &rarr;</a>
      </div>
      <p style="margin:0;color:#6b7280;font-size:12px;">Questions? Visit our <a href="https://spendnote.app/spendnote-faq" style="color:${LINK_COLOR};">FAQ</a> or contact <a href="mailto:support@spendnote.app" style="color:${LINK_COLOR};">support@spendnote.app</a>.</p>
    `,
  );

  const text =
    `You've been removed from ${args.orgName || "a team"} on SpendNote\n\nHi ${args.fullName || "there"},\n\nA team owner or admin removed you from ${args.orgName || "a team"}. You can no longer see that team's Cash Boxes, transactions, or contacts.\n\nYour SpendNote account stays active.\n\nOpen your dashboard: ${args.dashboardUrl}`;
  return { subject, html, text };
};

// ─── Payment failed (revenue recovery) ───────────────────────────────────────────

export const renderPaymentFailedTemplate = (args: {
  fullName?: string;
  plan: string;
  portalUrl: string;
}): BaseEmailTemplate => {
  const name = esc(String(args.fullName || "there").trim() || "there");
  const plan = esc(String(args.plan || "your").trim());
  const portalUrl = esc(args.portalUrl || "https://spendnote.app/spendnote-user-settings");
  const subject = `Action required: your SpendNote payment failed`;

  const html = appCard(
    "Payment failed",
    "Update your payment method to keep your plan.",
    `
      <p style="margin:0 0 10px;">Hi ${name},</p>
      <p style="margin:0 0 10px;">We couldn't process your payment for <strong>SpendNote ${plan}</strong>. This usually means the card on file was declined or expired.</p>
      <p style="margin:0 0 14px;color:#b91c1c;font-weight:600;">If your payment isn't resolved, your subscription will be canceled and your plan will change to Free.</p>
      <div style="margin:18px 0 16px;">
        <a href="${portalUrl}" style="${CTA_STYLE}">Update payment method &rarr;</a>
      </div>
      <p style="margin:0 0 6px;color:#374151;font-size:13px;"><strong>What happens if not resolved:</strong></p>
      <ul style="margin:0 0 14px;padding-left:18px;color:#374151;font-size:13px;">
        <li>Your plan will change to Free</li>
        <li>You won't be able to record new transactions or receipts</li>
        <li>Nothing is deleted: your existing records stay in your account</li>
      </ul>
      <p style="margin:0;color:#6b7280;font-size:12px;">Need help? Contact <a href="mailto:support@spendnote.app" style="color:${LINK_COLOR};">support@spendnote.app</a>.</p>
    `,
  );

  const text = `Action required: your SpendNote payment failed\n\nHi ${args.fullName || "there"},\n\nWe couldn't process your payment for SpendNote ${args.plan || "your plan"}.\n\nIf not resolved, your subscription will be canceled and your plan will change to Free.\n\nUpdate payment method: ${args.portalUrl}\n\nYour existing data stays safe.`;
  return { subject, html, text };
};

// ─── Subscription canceled (active until period end) ─────────────────────────────

export const renderSubscriptionCanceledTemplate = (args: {
  fullName?: string;
  plan: string;
  periodEndDate: string;
  pricingUrl: string;
}): BaseEmailTemplate => {
  const name = esc(String(args.fullName || "there").trim() || "there");
  const plan = esc(String(args.plan || "your").trim());
  const periodEnd = esc(String(args.periodEndDate || "soon").trim());
  const pricingUrl = esc(args.pricingUrl || "https://spendnote.app/spendnote-pricing");
  const subject = `Your SpendNote ${args.plan || ""} subscription has been canceled`;

  const isPro = String(args.plan || "").trim().toLowerCase() === "pro";
  const teamLine = isPro
    ? `<li>Team members lose access to your cash boxes</li>`
    : "";

  const html = appCard(
    "Subscription canceled",
    `Your ${plan} plan stays active until ${periodEnd}.`,
    `
      <p style="margin:0 0 10px;">Hi ${name},</p>
      <p style="margin:0 0 10px;">Your <strong>SpendNote ${plan}</strong> subscription has been canceled. You'll keep full access until <strong>${periodEnd}</strong>.</p>
      <p style="margin:0 0 6px;color:#374151;font-size:13px;"><strong>After that:</strong></p>
      <ul style="margin:0 0 14px;padding-left:18px;color:#374151;font-size:13px;">
        <li>You won't be able to record new transactions or receipts</li>
        ${teamLine}
        <li>Nothing is deleted: your existing records stay in your account</li>
      </ul>
      <p style="margin:0 0 14px;">Changed your mind? Resubscribe anytime before ${periodEnd} and nothing changes.</p>
      <div style="margin:18px 0 16px;">
        <a href="${pricingUrl}" style="${CTA_STYLE}">Keep my plan &rarr;</a>
      </div>
      <p style="margin:0;color:#6b7280;font-size:12px;">Need help? Contact <a href="mailto:support@spendnote.app" style="color:${LINK_COLOR};">support@spendnote.app</a>.</p>
    `,
  );

  const text = `Your SpendNote ${args.plan} subscription has been canceled\n\nHi ${args.fullName || "there"},\n\nYour ${args.plan} plan stays active until ${args.periodEndDate || "the end of your billing period"}. After that, you won't be able to record new transactions or receipts. Nothing is deleted: your existing records stay in your account.\n\nChanged your mind? Resubscribe: ${args.pricingUrl}`;
  return { subject, html, text };
};

// ─── Account deleted ────────────────────────────────────────────────────────────

export const renderAccountDeletedTemplate = (args: { fullName?: string }): BaseEmailTemplate => {
  const name = esc(String(args.fullName || "there").trim() || "there");
  const subject = "Your SpendNote account has been deleted";

  const html = appCard(
    "Account deleted",
    "Your SpendNote account has been permanently removed.",
    `
      <p style="margin:0 0 10px;">Hi ${name}, this is a confirmation that your SpendNote account was deleted successfully.</p>
      <p style="margin:0 0 14px;">This email is for confirmation only. This mailbox is not monitored.</p>
      <p style="margin:0;color:#6b7280;font-size:12px;">If you need help, contact <a href="mailto:support@spendnote.app" style="color:${LINK_COLOR};">support@spendnote.app</a>.</p>
    `,
  );

  const text = `${subject}\n\nHi ${args.fullName || "there"}, this is a confirmation that your SpendNote account was deleted successfully.\nThis email is for confirmation only and is not monitored.\nIf you need help, contact support@spendnote.app.`;
  return { subject, html, text };
};

// ─── Password changed ───────────────────────────────────────────────────────────

export const renderPasswordChangedTemplate = (): BaseEmailTemplate => {
  const subject = "Your SpendNote password was changed";
  const loginUrl = "https://spendnote.app/spendnote-login";

  const html = appCard(
    "Password changed",
    "Your password was updated successfully.",
    `
      <p style="margin:0 0 10px;">Your SpendNote password was changed successfully.</p>
      <p style="margin:0 0 14px;">If you made this change, no further action is needed.</p>
      <div style="margin:18px 0 16px;">
        <a href="${loginUrl}" style="${CTA_STYLE}">Open SpendNote &rarr;</a>
      </div>
      <p style="margin:0;color:#6b7280;font-size:12px;">If you didn't make this change, contact us immediately at <a href="mailto:support@spendnote.app" style="color:${LINK_COLOR};">support@spendnote.app</a>.</p>
    `,
  );

  const text = `Your SpendNote password was changed\n\nYour password was updated successfully. If you made this change, no action is needed.\n\nIf you didn't make this change, contact us at support@spendnote.app immediately.`;
  return { subject, html, text };
};

// ─── Subscription downgraded ────────────────────────────────────────────────────

export const renderSubscriptionDowngradedTemplate = (args: {
  fullName?: string;
  oldPlan: string;
  newPlan: string;
  maxCashBoxes: number;
  totalCashBoxes: number;
  teamMemberCount?: number;
  dashboardUrl: string;
}): BaseEmailTemplate => {
  const name = esc(String(args.fullName || "there").trim() || "there");
  const oldPlanLower = String(args.oldPlan || "").trim().toLowerCase();
  const newPlan = esc(String(args.newPlan || "Free").trim());
  const max = Number(args.maxCashBoxes) || 1;
  const total = Number(args.totalCashBoxes) || 0;
  const teamCount = Number(args.teamMemberCount) || 0;
  const dashboardUrl = esc(args.dashboardUrl || "https://spendnote.app/dashboard");
  const pricingUrl = "https://spendnote.app/spendnote-pricing";
  const subject = `Your SpendNote plan was downgraded to ${args.newPlan || "Free"}`;

  const needsCashBoxAction = total > max;
  const lostTeam = oldPlanLower === "pro" && teamCount > 0;
  const needsAction = needsCashBoxAction || lostTeam;

  const subtitle = needsCashBoxAction
    ? "You need to choose which cash boxes stay active."
    : (lostTeam ? "Your team access has changed." : "Your plan has been updated.");

  let consequenceHtml = "";

  if (needsCashBoxAction) {
    consequenceHtml += `<p style="margin:0 0 14px;">You currently have <strong>${total} cash boxes</strong>, but your new plan allows only <strong>${max}</strong>.</p>`;
    consequenceHtml += `<p style="margin:0 0 6px;color:#b91c1c;font-weight:600;">The others will stop recording new transactions and become read-only.</p>`;
  }

  if (lostTeam) {
    const memberWord = teamCount === 1 ? "team member" : `${teamCount} team members`;
    consequenceHtml += `<p style="margin:${needsCashBoxAction ? "6" : "0"}px 0 6px;color:#b91c1c;font-weight:600;">Your ${memberWord} will lose access to your cash boxes.</p>`;
  }

  if (!needsCashBoxAction && !lostTeam) {
    consequenceHtml = `<p style="margin:0 0 6px;">Your ${total} cash ${total === 1 ? "box fits" : "boxes fit"} within the new limit, so nothing was changed.</p>`;
  }

  const primaryCta = needsAction
    ? `<a href="${pricingUrl}" style="${CTA_STYLE}">Keep all cash boxes active &rarr;</a>`
    : `<a href="${dashboardUrl}" style="${CTA_STYLE}">Open SpendNote &rarr;</a>`;

  const secondaryCta = needsCashBoxAction
    ? `<div style="margin:12px 0 0;"><a href="${dashboardUrl}" style="color:#64748b;font-size:13px;font-weight:600;text-decoration:underline;">Choose which cash boxes to keep active &rarr;</a></div>`
    : "";

  const html = appCard(
    `Your plan was downgraded to ${newPlan}`,
    subtitle,
    `
      <p style="margin:0 0 10px;">Hi ${name},</p>
      <div style="margin:0 0 18px;">${consequenceHtml}</div>
      <div style="margin:18px 0 10px;">
        ${primaryCta}
      </div>
      ${secondaryCta}
      <p style="margin:20px 0 0;color:#94a3b8;font-size:12px;line-height:1.5;">Your data is safe &mdash; nothing will be deleted. Need help? <a href="mailto:support@spendnote.app" style="color:#94a3b8;">support@spendnote.app</a></p>
    `,
  );

  const teamText = lostTeam ? `\nYour ${teamCount} team member${teamCount === 1 ? "" : "s"} will lose access to your cash boxes.` : "";
  const text = `Your SpendNote plan was downgraded to ${args.newPlan}\n\nHi ${args.fullName || "there"},\n${needsCashBoxAction ? `You currently have ${total} cash boxes, but your new plan allows only ${max}.\nThe others will stop recording new transactions and become read-only.` : "Your cash boxes fit within the new limit."}${teamText}\n\nKeep all cash boxes active: ${pricingUrl}\n${needsCashBoxAction ? `Choose which to keep: ${args.dashboardUrl}\n` : ""}\nYour data is safe — nothing will be deleted.`;
  return { subject, html, text };
};

// ─── Product update: mobile + installable app (2026-10) ─────────────────────────

export const renderProductUpdateMobileTemplate = (args: {
  fullName?: string;
}): BaseEmailTemplate => {
  const name = esc(String(args.fullName || "there").trim() || "there");
  const dashboardUrl = "https://spendnote.app/dashboard";
  const subject = "SpendNote now works better on your phone, and you can install it";

  const html = appCard(
    "A better SpendNote on your phone",
    "Mobile improvements, and you can now install the app.",
    `
      <p style="margin:0 0 10px;">Hi ${name},</p>
      <p style="margin:0 0 10px;">A quick update from SpendNote. We've made a round of improvements to how SpendNote works on mobile:</p>
      <ul style="margin:0 0 14px;padding-left:18px;">
        <li>Smoother layout on phones, from sign-in to the dashboard</li>
        <li>Cash box and transaction totals now always show the right currency</li>
        <li>Faster loading, so the latest version is there as soon as you open it</li>
      </ul>
      <p style="margin:0 0 6px;"><strong>You can also install SpendNote</strong> on your phone or computer, so it opens like a regular app from your home screen:</p>
      <ul style="margin:0 0 14px;padding-left:18px;">
        <li><strong>Android (Chrome):</strong> open SpendNote, tap the menu with your name in the top right and choose &ldquo;Install app&rdquo;</li>
        <li><strong>iPhone (Safari):</strong> tap the Share button, then &ldquo;Add to Home Screen&rdquo;</li>
        <li><strong>Computer (Chrome or Edge):</strong> click the install icon in the address bar, or use &ldquo;Install app&rdquo; in your user menu</li>
      </ul>
      <p style="margin:0 0 14px;">You'll also notice our new logo, on the app, your emails and every receipt footer.</p>
      <div style="margin:18px 0 16px;">
        <a href="${dashboardUrl}" style="${CTA_STYLE}">Open SpendNote &rarr;</a>
      </div>
      <p style="margin:0 0 10px;">If anything doesn't look right on your device, just reply to this email. We read every message.</p>
      <p style="margin:0;">Thanks for using SpendNote,<br>The SpendNote team</p>
    `,
  );

  const text = `${subject}\n\nHi ${args.fullName || "there"},\n\nA quick update from SpendNote. We've made a round of improvements to how SpendNote works on mobile:\n\n- Smoother layout on phones, from sign-in to the dashboard\n- Cash box and transaction totals now always show the right currency\n- Faster loading, so the latest version is there as soon as you open it\n\nYou can also install SpendNote on your phone or computer, so it opens like a regular app from your home screen:\n\n- Android (Chrome): open SpendNote, tap the menu with your name in the top right and choose "Install app"\n- iPhone (Safari): tap the Share button, then "Add to Home Screen"\n- Computer (Chrome or Edge): click the install icon in the address bar, or use "Install app" in your user menu\n\nYou'll also notice our new logo, on the app, your emails and every receipt footer.\n\nOpen SpendNote: ${dashboardUrl}\n\nIf anything doesn't look right on your device, just reply to this email. We read every message.\n\nThanks for using SpendNote,\nThe SpendNote team`;
  return { subject, html, text };
};

// ─── Onboarding nudges (scheduled, trial users with no transaction yet) ──────────

const NUDGE_FOOTER_HTML = `<p style="margin:0;font-size:12px;line-height:1.5;color:#6b7280;">You're getting this because you started a SpendNote trial. Don't want these tips? Reply "unsubscribe" and I won't send them again.<br>Sildsys, LLC &middot; 1111B S Governors Ave #45989, Dover, DE 19904</p>`;
const NUDGE_FOOTER_TEXT = `--\nYou're getting this because you started a SpendNote trial. Don't want these tips? Reply "unsubscribe" and I won't send them again.\nSildsys, LLC · 1111B S Governors Ave #45989, Dover, DE 19904`;

export const renderOnboardingNudgeDay1Template = (args: {
  fullName?: string;
}): BaseEmailTemplate => {
  const name = esc(String(args.fullName || "there").trim() || "there");
  const dashboardUrl = "https://spendnote.app/dashboard";
  const subject = "Your first SpendNote record takes 30 seconds";

  const html = appCard(
    "One small step to get started",
    "Record one cash movement and get a receipt.",
    `
      <p style="margin:0 0 10px;">Hi ${name},</p>
      <p style="margin:0 0 10px;">You created your SpendNote account, but you haven't recorded anything yet. Start with the next time cash changes hands: cash handed over, a cash payment you receive, or cash paid out.</p>
      <p style="margin:0 0 14px;">Record who, how much and what for. You get a receipt both sides can sign on screen, or print and sign on paper.</p>
      <div style="margin:18px 0 16px;">
        <a href="${dashboardUrl}" style="${CTA_STYLE}">Record your first transaction &rarr;</a>
      </div>
      <p style="margin:0 0 10px;">Stuck, or not sure SpendNote fits what you do? Just reply to this email. I read every message.</p>
      <p style="margin:0 0 16px;">Sild<br>Founder, SpendNote</p>
      ${NUDGE_FOOTER_HTML}
    `,
  );

  const text = `${subject}\n\nHi ${args.fullName || "there"},\n\nYou created your SpendNote account, but you haven't recorded anything yet. Start with the next time cash changes hands: cash handed over, a cash payment you receive, or cash paid out.\n\nRecord who, how much and what for. You get a receipt both sides can sign on screen, or print and sign on paper.\n\nRecord your first transaction: ${dashboardUrl}\n\nStuck, or not sure SpendNote fits what you do? Just reply to this email. I read every message.\n\nSild\nFounder, SpendNote\n\n${NUDGE_FOOTER_TEXT}`;
  return { subject, html, text };
};

export const renderOnboardingNudgeDay3Template = (args: {
  fullName?: string;
  daysLeft: number;
}): BaseEmailTemplate => {
  const name = esc(String(args.fullName || "there").trim() || "there");
  const days = Math.max(1, Math.floor(args.daysLeft || 0));
  const daysText = `${days} day${days === 1 ? "" : "s"}`;
  const dashboardUrl = "https://spendnote.app/dashboard";
  const subject = "Three ways small teams use SpendNote";

  const html = appCard(
    "Three ways people use SpendNote",
    "Pick the one closest to yours and record it once.",
    `
      <p style="margin:0 0 10px;">Hi ${name},</p>
      <p style="margin:0 0 10px;">Your trial has ${daysText} left and your cash box is still empty, so here are three common ways people start:</p>
      <ul style="margin:0 0 14px;padding-left:18px;">
        <li style="margin:0 0 8px;"><strong>Petty cash box.</strong> Someone takes $40 for supplies. Record it as OUT, with who took it and why. The running balance shows what should be in the box.</li>
        <li style="margin:0 0 8px;"><strong>Cash handoff.</strong> A shift ends and the cash goes to the next person or the owner. Record it, and both of you sign on screen.</li>
        <li style="margin:0;"><strong>Cash payment received.</strong> A client pays you in cash. Record it as IN, then print or share the receipt.</li>
      </ul>
      <p style="margin:0 0 14px;">Pick the one that matches what you do and record it once. It takes about 30 seconds.</p>
      <div style="margin:18px 0 16px;">
        <a href="${dashboardUrl}" style="${CTA_STYLE}">Open SpendNote &rarr;</a>
      </div>
      <p style="margin:0 0 10px;">If none of these fit, reply and tell me how you handle cash today. I'd like to know.</p>
      <p style="margin:0 0 16px;">Sild<br>Founder, SpendNote</p>
      ${NUDGE_FOOTER_HTML}
    `,
  );

  const text = `${subject}\n\nHi ${args.fullName || "there"},\n\nYour trial has ${daysText} left and your cash box is still empty, so here are three common ways people start:\n\n- Petty cash box. Someone takes $40 for supplies. Record it as OUT, with who took it and why. The running balance shows what should be in the box.\n- Cash handoff. A shift ends and the cash goes to the next person or the owner. Record it, and both of you sign on screen.\n- Cash payment received. A client pays you in cash. Record it as IN, then print or share the receipt.\n\nPick the one that matches what you do and record it once. It takes about 30 seconds.\n\nOpen SpendNote: ${dashboardUrl}\n\nIf none of these fit, reply and tell me how you handle cash today. I'd like to know.\n\nSild\nFounder, SpendNote\n\n${NUDGE_FOOTER_TEXT}`;
  return { subject, html, text };
};

export const renderProductUpdateSigningTemplate = (args: {
  fullName?: string;
}): BaseEmailTemplate => {
  const name = esc(String(args.fullName || "there").trim() || "there");
  const dashboardUrl = "https://spendnote.app/dashboard";
  const settingsUrl = "https://spendnote.app/spendnote-user-settings";
  const playUrl = "https://play.google.com/store/apps/details?id=app.spendnote";
  const subject = "New in SpendNote: sign receipts on screen, and our Android app";

  const html = appCard(
    "Sign receipts on screen",
    "Both sides can now sign at the handoff, on every plan. Plus our Android app on Google Play.",
    `
      <p style="margin:0 0 10px;">Hi ${name},</p>
      <p style="margin:0 0 10px;">A quick update from SpendNote. When cash changes hands, both people can now sign the receipt right on the screen, with a finger or a mouse. It's included on every plan.</p>
      <ul style="margin:0 0 14px;padding-left:18px;">
        <li><strong>Right after saving:</strong> choose <strong>Done &amp; Sign</strong> in the new transaction window. You sign first, then hand the device to the other person.</li>
        <li><strong>Later:</strong> open the transaction and use the <strong>Signatures</strong> card.</li>
        <li>Each signature goes on the <strong>Issued by</strong> or <strong>Received by</strong> line of the printed and PDF receipt, with the signer's name and the date and time.</li>
        <li><strong>Sign your side with one tap:</strong> draw your signature once in <a href="${settingsUrl}" style="color:${LINK_COLOR};font-weight:700;text-decoration:none;">Settings &rarr; My signature</a>. You can also have it added automatically to every receipt you record.</li>
      </ul>
      <p style="margin:0 0 14px;">Prefer paper? Nothing changes: print the receipt and sign it as before.</p>
      <p style="margin:0 0 14px;"><strong>SpendNote is now on Google Play.</strong> On Android, <a href="${playUrl}" style="color:${LINK_COLOR};font-weight:700;text-decoration:none;">install the app from Google Play</a> and sign in with your usual account. Your data is the same everywhere.</p>
      <div style="margin:18px 0 16px;">
        <a href="${dashboardUrl}" style="${CTA_STYLE}">Open SpendNote &rarr;</a>
      </div>
      <p style="margin:0 0 10px;">Questions or feedback? Just reply to this email. We read every message.</p>
      <p style="margin:0 0 16px;">Thanks for using SpendNote,<br>The SpendNote team</p>
      <p style="margin:0;font-size:12px;line-height:1.5;color:#6b7280;">You're receiving this because you have a SpendNote account. Don't want product updates? Reply "unsubscribe" and we won't send them again.<br>Sildsys, LLC &middot; 1111B S Governors Ave #45989, Dover, DE 19904</p>
    `,
  );

  const text = `${subject}\n\nHi ${args.fullName || "there"},\n\nA quick update from SpendNote. When cash changes hands, both people can now sign the receipt right on the screen, with a finger or a mouse. It's included on every plan.\n\n- Right after saving: choose "Done & Sign" in the new transaction window. You sign first, then hand the device to the other person.\n- Later: open the transaction and use the Signatures card.\n- Each signature goes on the "Issued by" or "Received by" line of the printed and PDF receipt, with the signer's name and the date and time.\n- Sign your side with one tap: draw your signature once in Settings > My signature (${settingsUrl}). You can also have it added automatically to every receipt you record.\n\nPrefer paper? Nothing changes: print the receipt and sign it as before.\n\nSpendNote is now on Google Play. On Android, install the app and sign in with your usual account. Your data is the same everywhere:\n${playUrl}\n\nOpen SpendNote: ${dashboardUrl}\n\nQuestions or feedback? Just reply to this email. We read every message.\n\nThanks for using SpendNote,\nThe SpendNote team\n\n--\nYou're receiving this because you have a SpendNote account. Don't want product updates? Reply "unsubscribe" and we won't send them again.\nSildsys, LLC · 1111B S Governors Ave #45989, Dover, DE 19904`;
  return { subject, html, text };
};
