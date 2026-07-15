/**
 * server/index.js — Express API server for Community Advisor.
 *
 * GET  /api/products              → list configured products
 * POST /api/scan                  → scrape threads for selected products
 * POST /api/draft-answer          → generate a draft reply for one thread
 * POST /api/analyse-themes        → cluster threads into themes
 *
 * GET    /api/accounts            → list accounts visible to requesting CSM
 * POST   /api/accounts            → create a new account entry (claimer becomes owner)
 * PATCH  /api/accounts/:id        → update an entry (owner only)
 * DELETE /api/accounts/:id        → delete an entry (owner only)
 */
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const fs      = require('fs');

const { scanGroup }        = require('./scraper');
const { draftAnswer }      = require('./drafter');
const { analyseThemes }    = require('./analyser');
const { classifyThreads }  = require('./classifier');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client')));

const groups = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../config/groups.json'), 'utf8')
);

// Phrases in thread titles that should be excluded from results (case-insensitive)
const titleExclusions = groups.exclusions || [];

// Flatten all products from all categories for easy lookup
const allProducts = groups.categories.flatMap(c => c.products);

// ── Accounts store ─────────────────────────────────────────────────────────
const ACCOUNTS_PATH = path.join(__dirname, '../data/accounts.json');

function readAccounts() {
  try {
    return JSON.parse(fs.readFileSync(ACCOUNTS_PATH, 'utf8'));
  } catch {
    return [];
  }
}

function writeAccounts(accounts) {
  fs.mkdirSync(path.dirname(ACCOUNTS_PATH), { recursive: true });
  fs.writeFileSync(ACCOUNTS_PATH, JSON.stringify(accounts, null, 2), 'utf8');
}

// ── GET /api/products ──────────────────────────────────────────────────────
// Returns the full category structure for the UI to render
app.get('/api/products', (_req, res) => {
  res.json(groups.categories.map(c => ({
    id:       c.id,
    name:     c.name,
    pillar:   c.pillar,
    products: c.products.map(({ id, name }) => ({ id, name })),
  })));
});

// ── POST /api/scan ─────────────────────────────────────────────────────────
// Accepts optional `csmName` to filter private account entries
app.post('/api/scan', async (req, res) => {
  const { productIds = [], limit = 10, csmName = '' } = req.body;
  if (!productIds.length) return res.status(400).json({ error: 'No productIds provided' });
  const selected = allProducts.filter(p => productIds.includes(p.id));
  if (!selected.length) return res.status(400).json({ error: 'No matching products found' });

  // Build the accounts list visible to this CSM:
  // shared entries are always included; private entries only if owner matches csmName
  const csm = (csmName || '').trim().toLowerCase();
  const accounts = readAccounts().filter(a =>
    !a.private || (csm && a.owner.toLowerCase() === csm)
  );

  try {
    const results = await Promise.all(
      selected.map(p => scanGroup(p.communityKey, p.name, limit, titleExclusions, accounts))
    );
    res.json({
      threads:         results.flatMap(r => r.open),      // unanswered/open — for report tab
      allThreads:      results.flatMap(r => r.all),        // every thread — for analytics
      excludedThreads: results.flatMap(r => r.excluded),  // matched exclusion rules — own UI section
      scannedAt:       new Date().toISOString(),
    });
  } catch (err) {
    console.error('Scan error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/draft-answer ─────────────────────────────────────────────────
app.post('/api/draft-answer', async (req, res) => {
  const { thread } = req.body;
  if (!thread?.title) return res.status(400).json({ error: 'thread.title is required' });
  try {
    const { draft, sources } = await draftAnswer(thread);
    res.json({ draft, sources });
  } catch (err) {
    console.error('Draft error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/classify ─────────────────────────────────────────────────────
// Accepts { threads: Thread[] } and returns them with a `classification` field.
app.post('/api/classify', async (req, res) => {
  const { threads = [] } = req.body;
  if (!threads.length) return res.status(400).json({ error: 'No threads provided' });
  try {
    const classified = await classifyThreads(threads);
    res.json({ threads: classified });
  } catch (err) {
    console.error('Classify error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/analyse-themes ───────────────────────────────────────────────
app.post('/api/analyse-themes', async (req, res) => {
  const { threads = [] } = req.body;
  if (!threads.length) return res.status(400).json({ error: 'No threads provided' });
  try {
    const themes = await analyseThemes(threads);
    res.json({ themes });
  } catch (err) {
    console.error('Analyse error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/accounts ──────────────────────────────────────────────────────
// Returns shared entries plus the requesting CSM's own private entries.
// csmName passed as query param: GET /api/accounts?csm=Alice
app.get('/api/accounts', (req, res) => {
  const csm = ((req.query.csm || '')).trim().toLowerCase();
  const all = readAccounts();
  const visible = all.filter(a => !a.private || (csm && a.owner.toLowerCase() === csm));
  res.json(visible);
});

// ── POST /api/accounts ─────────────────────────────────────────────────────
// Create a new account entry. The submitting CSM becomes the owner.
// Body: { accountName, owner, authors: [], products: [], private: bool }
app.post('/api/accounts', (req, res) => {
  const { accountName, owner, authors = [], products = [], private: isPrivate = false } = req.body;
  if (!accountName?.trim()) return res.status(400).json({ error: 'accountName is required' });
  if (!owner?.trim())       return res.status(400).json({ error: 'owner is required' });

  const accounts = readAccounts();

  // One owner per account: reject if another entry already owns this account name
  const existing = accounts.find(
    a => a.accountName.toLowerCase() === accountName.trim().toLowerCase()
  );
  if (existing) {
    return res.status(409).json({ error: `Account "${accountName}" already exists. Edit the existing entry instead.` });
  }

  const entry = {
    id:          Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    accountName: accountName.trim(),
    owner:       owner.trim(),
    authors:     authors.map(a => a.trim()).filter(Boolean),
    products:    products,
    private:     Boolean(isPrivate),
  };
  accounts.push(entry);
  writeAccounts(accounts);
  res.status(201).json(entry);
});

// ── PATCH /api/accounts/:id ────────────────────────────────────────────────
// Update an entry. Only the owner may do this.
// Body: { csmName, accountName?, authors?, products?, private? }
app.patch('/api/accounts/:id', (req, res) => {
  const { csmName, accountName, authors, products, private: isPrivate } = req.body;
  if (!csmName?.trim()) return res.status(400).json({ error: 'csmName is required' });

  const accounts = readAccounts();
  const idx = accounts.findIndex(a => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Account not found' });

  const entry = accounts[idx];
  if (entry.owner.toLowerCase() !== csmName.trim().toLowerCase()) {
    return res.status(403).json({ error: 'Only the account owner may edit this entry' });
  }

  if (accountName !== undefined) entry.accountName = accountName.trim();
  if (authors    !== undefined) entry.authors     = authors.map(a => a.trim()).filter(Boolean);
  if (products   !== undefined) entry.products    = products;
  if (isPrivate  !== undefined) entry.private     = Boolean(isPrivate);

  accounts[idx] = entry;
  writeAccounts(accounts);
  res.json(entry);
});

// ── DELETE /api/accounts/:id ───────────────────────────────────────────────
// Delete an entry. Only the owner may do this.
// Body: { csmName }
app.delete('/api/accounts/:id', (req, res) => {
  const { csmName } = req.body;
  if (!csmName?.trim()) return res.status(400).json({ error: 'csmName is required' });

  const accounts = readAccounts();
  const idx = accounts.findIndex(a => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Account not found' });

  const entry = accounts[idx];
  if (entry.owner.toLowerCase() !== csmName.trim().toLowerCase()) {
    return res.status(403).json({ error: 'Only the account owner may delete this entry' });
  }

  accounts.splice(idx, 1);
  writeAccounts(accounts);
  res.status(204).end();
});

// Fallback → SPA
app.get('/{*path}', (_req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

app.listen(PORT, () =>
  console.log(`Community Advisor running → http://localhost:${PORT}`)
);

// Made with Bob
