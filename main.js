const { Plugin, MarkdownRenderer, Component, TFile, Notice, Modal, Platform, arrayBufferToBase64 } = require('obsidian');

const ICON_MOON = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
const ICON_SUN = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
const ICON_COPY = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';

const ICON_OUTLINE = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6h12M9 12h12M9 18h12"/><path d="M3 6h.01M3 12h.01M3 18h.01"/></svg>';
const ICON_CHEVRON = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
const ICON_EXPAND = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>';

const EXPORT_CACHE_DIR = 'regulus-html-export';

const PUBLIC_DROP_DIR = 'Download/Regulus HTML';

const BODY_FONT_STACK =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';



const STRINGS = {
  en: {
    cmdExport: 'Export note to HTML',
    cmdDiagnose: 'Diagnose export options',
    cmdSweep: 'Clean up exported HTML in the vault',
    converting: (name) => `Rendering '${name}' to HTML…`,
    exportFailed: (msg) => `HTML export failed: ${msg}`,
    snippetsBundled: (list) => `Bundled CSS snippets that this note actually uses: ${list}`,
    snippetExternalDropped: (list) =>
      `Dropped rules with external references from ${list} — the exported file has to stand alone.`,

    noTargets: 'This environment has no way to export a file. Use the preview only.',
    processing: 'Working…',
    cancelled: 'Cancelled.',
    done: 'Done.',
    failed: (msg) => `Failed: ${msg}`,

    btnShare: 'Share',
    btnDownload: 'Download',
    downloadStarted: 'Download started. Check your browser downloads.',
    downloadFailed: (why) => `Could not start the download (${why}).`,
    btnPublic: 'Save to shared folder',
    btnCopyPath: 'Copy path',

    sharedNoTrace: 'Handed to the share sheet. Nothing was written to your vault.',
    shared: 'Handed to the share sheet.',
    noShareBridge: 'This app does not expose a share sheet.',
    shareTempFailed: (why) => `Could not create the temporary file to share (${why}).`,
    shareFailed: (why) => `Could not open the share sheet (${why}).`,
    savedAndCopied: 'Saved, and the path is on your clipboard. Open it in your file manager to share.',
    savedNoClipboard: 'Saved. The clipboard is unavailable, so select the path below by hand.',
    publicWriteFailed: (why) => `Could not write to the shared folder (${why}).`,
    pathCopied: 'Path copied.',
    clipboardUnavailable: 'The clipboard is unavailable.',

    sweepScanFailed: (why) => `Stopped — could not scan the vault: ${why}`,
    sweepNone: 'No exported HTML to clean up.',
    sweepNoneTail: (n) => `\n(${n} .html file(s) not made by this plugin were left alone)`,
    sweepMoved: (n) => `Moved ${n} exported HTML file(s) to the vault trash (.trash):`,
    sweepMore: (n) => `… and ${n} more`,
    sweepSkipped: (n) => `${n} .html file(s) not made by this plugin were left alone.`,
    sweepFailed: (n, list) => `${n} failed: ${list}`,

    present: 'yes',
    absent: 'no',
    emptyList: '(empty)',
    probeNoObject: 'no object',
    probeNoCanShare: 'no canShare (older version?)',
    probeThrew: (why) => `canShare threw (${why})`,
    copiedToClipboard: '(copied to clipboard)',
    copyFailed: (why) => `(clipboard copy failed: ${why})`,

    logNoFilesystemBridge: 'no Capacitor Filesystem bridge',
    logWriteFailed: (dir, why) => `${dir} write failed (${why})`,

    docLang: 'en',
    docThemeToggle: 'Toggle theme',
    docPageControls: 'Page controls',
    docOpenMermaid: 'Open diagram viewer',
    docCloseMermaid: 'Close diagram viewer',
    docMermaidDialog: 'Diagram viewer',
    docMermaidHelp: 'Drag to pan, scroll or pinch to zoom, and double-click or double-tap to reset the view.',
    docOutline: 'Outline',
    docResumeTitle: 'Resume reading?',
    docResumeMessage: 'You have saved reading progress for this document.',
    docResume: 'Resume',
    docStartOver: 'Start over',
    docProgressStorageErrorTitle: 'Reading progress storage error',
    docProgressStorageError: 'Could not access saved reading progress. You can retry or continue reading.',
    docRetry: 'Retry',
    docCancel: 'Cancel',
    docExpandAll: 'Expand all sections',
    docCollapseAll: 'Collapse all sections',
    docCloseOutline: 'Close outline',
    docExpandSection: 'Expand section',
    docCollapseSection: 'Collapse section',
    docToDark: 'Switch to dark mode',
    docToLight: 'Switch to light mode',
    docInternalLink: (name) => `Obsidian internal link: ${name}`,
    docCopyCode: 'Copy code',
    docCopyEmpty: 'Nothing to copy',
    docCopied: 'Copied',
    docSelectedTouch: 'Selected · long-press to copy',
    docSelectedKeys: 'Selected · Cmd+C',
    docCopyFailed: 'Copy failed'
  },

};

function t(key, ...args) {
  const value = STRINGS.en[key] ?? key;
  return typeof value === 'function' ? value(...args) : value;
}


class ExportPreviewModal extends Modal {
  constructor(plugin, opts) {
    super(plugin.app);
    this.plugin = plugin;
    this.opts = opts;
  }

  onOpen() {
    const el = this.contentEl;
    this.modalEl.addClass('she-modal');
    el.addClass('she-body');

    const head = el.createDiv({ cls: 'she-head' });
    head.createDiv({ cls: 'she-title', text: this.opts.title });
    head.createDiv({
      cls: 'she-sub',
      text: `${this.opts.file.basename}.html · ${this.formatSize(this.opts.fullHtml.length)}`
    });

    const frameWrap = el.createDiv({ cls: 'she-frame-wrap' });
    const frame = frameWrap.createEl('iframe', { cls: 'she-frame' });
    frame.setAttribute('sandbox', 'allow-scripts');
    // The preview is intentionally opaque-origin. Mark its copy so page preferences and reading
    // progress do not probe storage that the sandbox is designed to withhold.
    frame.srcdoc = this.opts.fullHtml.replace('data-export-preview="false"', 'data-export-preview="true"');

    this.pathEl = el.createDiv({ cls: 'she-path' });
    this.pathEl.hide();
    this.statusEl = el.createDiv({ cls: 'she-status' });

    const actions = el.createDiv({ cls: 'she-actions' });
    const targets = this.plugin.exportTargets();
    if (targets.length === 0) {
      this.statusEl.setText(t('noTargets'));
    }
    targets.forEach((target, i) => {
      const btn = actions.createEl('button', { text: target.label });
      if (i === 0) btn.addClass('mod-cta');
      btn.onclick = () => this.run(target, btn);
    });
  }


  async run(target, btn) {
    const label = btn.textContent;
    btn.disabled = true;
    btn.setText(t('processing'));
    try {
      const result = await target.run(this.opts);
      if (!result) {
        this.statusEl.setText(t('cancelled'));
      } else if (result.error) {
        this.statusEl.setText(result.error);
        if (result.followUp) this.addFollowUp(result.followUp);
      } else {
        this.statusEl.setText(result.message || t('done'));
        if (result.displayPath) {
          this.pathEl.setText(result.displayPath);
          this.pathEl.show();
        }
        if (result.followUp) this.addFollowUp(result.followUp);
      }
    } catch (e) {
      this.statusEl.setText(t('failed', e?.message || e?.name || 'Error'));
    } finally {
      btn.disabled = false;
      btn.setText(label);
    }
  }

  addFollowUp(followUp) {
    const actions = this.contentEl.querySelector('.she-actions');
    if (!actions || actions.querySelector(`[data-she-follow="${followUp.id}"]`)) return;
    const btn = actions.createEl('button', { text: followUp.label });
    btn.dataset.sheFollow = followUp.id;
    btn.onclick = () => this.run(followUp, btn);
  }

  formatSize(chars) {
    const kb = chars / 1024;
    return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.round(kb)} KB`;
  }

  onClose() {
    this.contentEl.empty();
  }
}


class RegulusHtmlExportPlugin extends Plugin {
  async onload() {
    this.registerEvent(
      this.app.workspace.on('file-menu', (menu, file) => {
        if (file instanceof TFile && file.extension === 'md') {
          menu.addItem((item) => {
            item
              .setTitle(t('cmdExport'))
              .setIcon('file-code')
              .onClick(async () => {
                await this.exportFileToHtml(file);
              });
          });
        }
      })
    );

    this.registerEvent(
      this.app.workspace.on('editor-menu', (menu, editor, view) => {
        const file = view?.file;
        if (file instanceof TFile && file.extension === 'md') {
          menu.addItem((item) => {
            item
              .setTitle(t('cmdExport'))
              .setIcon('file-code')
              .onClick(async () => {
                await this.exportFileToHtml(file);
              });
          });
        }
      })
    );

    this.addCommand({
      id: 'export-current-file-to-html',
      name: t('cmdExport'),
      checkCallback: (checking) => {
        const activeFile = this.app.workspace.getActiveFile();
        if (activeFile && activeFile.extension === 'md') {
          if (!checking) {
            this.exportFileToHtml(activeFile);
          }
          return true;
        }
        return false;
      }
    });

    this.addCommand({
      id: 'report-share-capabilities',
      name: t('cmdDiagnose'),
      callback: async () => {
        await this.reportShareCapabilities();
      }
    });

    this.addCommand({
      id: 'sweep-exported-html',
      name: t('cmdSweep'),
      callback: async () => {
        await this.sweepExportedHtml();
      }
    });
  }


  async exportFileToHtml(file) {
    new Notice(t('converting', file.basename));

    let container = null;
    let comp = null;

    try {
      const content = this.stripFrontmatter(await this.app.vault.read(file));

      container = document.createElement('div');
      container.className = 'markdown-rendered regulus-html-export-temp';
      container.style.visibility = 'hidden';
      container.style.position = 'fixed';
      container.style.top = '-9999px';
      container.style.left = '-9999px';
      container.style.width = Platform.isMobile ? '100%' : '860px';
      container.style.fontFamily = BODY_FONT_STACK;
      container.style.fontSize = '14px';
      container.style.lineHeight = '1.72';
      document.body.appendChild(container);

      comp = new Component();
      comp.load();
      await MarkdownRenderer.render(this.app, content, container, file.path, comp);

      await this.waitForAsyncRenders(container);
      await this.processMermaidDiagrams(container);

      const documentTitle = this.extractAndStripTitle(container, file.basename);

      await this.processImages(container, file.path);
      this.processLinks(container);
      this.wrapTables(container);

      const fileCache = this.app.metadataCache.getFileCache(file);
      const frontmatter = fileCache?.frontmatter || null;

      const snippets = await this.collectSnippetCss(container, frontmatter);

      const fullHtml = this.generateFullHtmlDoc(documentTitle, container.innerHTML, frontmatter, snippets.css, this.createProgressDocumentId(file.path));

      new ExportPreviewModal(this, { file: file, title: documentTitle, fullHtml: fullHtml }).open();
    } catch (err) {
      console.error('[RegulusHtmlExport] Export error:', err);
      new Notice(t('exportFailed', err.message), 8000);
    } finally {
      if (comp) comp.unload();
      if (container && container.parentNode) container.parentNode.removeChild(container);
    }
  }


  stripFrontmatter(raw) {
    if (!raw.startsWith('---')) return raw;
    const m = raw.match(/^---\r?\n[\s\S]*?\r?\n---[ \t]*\r?\n?/);
    return m ? raw.slice(m[0].length) : raw;
  }


  extractAndStripTitle(container, fallbackTitle) {
    let firstEl = container.firstElementChild;
    while (firstEl && this.isInvisibleLead(firstEl)) {
      firstEl = firstEl.nextElementSibling;
    }
    if (!firstEl || firstEl.tagName !== 'H1') return fallbackTitle;

    const h1Text = firstEl.textContent?.trim();
    firstEl.remove();
    return h1Text || fallbackTitle;
  }


  isInvisibleLead(el) {
    if (el.tagName === 'HR' || el.tagName === 'BR') return true;
    if (el.querySelector('img, svg, canvas, video')) return false;
    return !el.textContent?.trim();
  }

  // ───────────────────────────────────────────────────────────────────────────
  // ───────────────────────────────────────────────────────────────────────────


  exportTargets() {
    const targets = [];
    const canShare = this.canUseNativeShare();

    if (canShare) {
      targets.push({ id: 'share', label: t('btnShare'), run: (o) => this.actionShare(o) });
    }
    if (Platform.isDesktopApp) {
      targets.push({ id: 'download', label: t('btnDownload'), run: (o) => this.actionDownload(o) });
    }
    if (!canShare && this.hasPublicFolder()) {
      targets.push({ id: 'public', label: t('btnPublic'), run: (o) => this.actionSaveToPublic(o) });
    }
    return targets;
  }


  canUseNativeShare() {
    try {
      if (typeof navigator !== 'undefined' && navigator.canShare && typeof File !== 'undefined') {
        if (navigator.canShare({ files: [new File([''], 'probe.html', { type: 'text/html' })] })) return true;
      }
    } catch (e) {
    }
    return typeof this.capacitorPlugins()?.Share?.share === 'function';
  }


  hasPublicFolder() {
    return typeof this.capacitorPlugins()?.Filesystem?.writeFile === 'function';
  }


  async actionShare({ file, title, fullHtml }) {
    const fileName = `${file.basename}.html`;
    const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });

    try {
      if (typeof navigator !== 'undefined' && navigator.canShare && typeof File !== 'undefined') {
        const shareFile = new File([blob], fileName, { type: 'text/html' });
        if (navigator.canShare({ files: [shareFile] })) {
          await navigator.share({ title: title, files: [shareFile] });
          return { message: t('sharedNoTrace') };
        }
      }
    } catch (e) {
      console.debug('[RegulusHtmlExport] navigator.share:', e);
    }

    const Share = this.capacitorPlugins()?.Share;
    if (typeof Share?.share !== 'function') {
      return { error: t('noShareBridge'), followUp: this.publicFolderFallback() };
    }

    const log = [];
    // Clean up files left by the previous plugin ID as well as this version's cache.
    await this.purgeCapacitorCacheDir('single-html-export');
    await this.purgeCapacitorCacheDir(EXPORT_CACHE_DIR);
    const uri = await this.writeToCapacitorDir(`${EXPORT_CACHE_DIR}/${fileName}`, fullHtml, 'CACHE', log);
    if (!uri) {
      return { error: t('shareTempFailed', log.join(' / ')), followUp: this.publicFolderFallback() };
    }

    for (const payload of [{ title, files: [uri] }, { title, url: uri }]) {
      try {
        await Share.share(payload);
        return { message: t('shared') };
      } catch (e) {
        log.push(e?.message || e?.name || 'Error');
      }
    }
    return { error: t('shareFailed', log.join(' / ')), followUp: this.publicFolderFallback() };
  }


  publicFolderFallback() {
    if (!this.hasPublicFolder()) return undefined;
    return { id: 'public', label: t('btnPublic'), run: (o) => this.actionSaveToPublic(o) };
  }


  actionDownload({ file, fullHtml }) {
    const fileName = `${file.basename}.html`;
    const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });

    try {
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = fileName;
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      return { message: t('downloadStarted') };
    } catch (e) {
      return { error: t('downloadFailed', e?.message || e?.name || 'Error') };
    }
  }


  async actionSaveToPublic({ file, fullHtml }) {
    const fileName = `${file.basename}.html`;
    const log = [];

    for (const dir of ['EXTERNAL_STORAGE', 'EXTERNAL', 'DOCUMENTS']) {
      const uri = await this.writeToCapacitorDir(`${PUBLIC_DROP_DIR}/${fileName}`, fullHtml, dir, log);
      if (!uri) continue;

      const fullPath = this.toPlainPath(uri);
      const copied = await this.copyToClipboard(fullPath);
      return {
        message: copied
          ? t('savedAndCopied')
          : t('savedNoClipboard'),
        displayPath: this.shortenPath(fullPath),
        followUp: { id: 'copy', label: t('btnCopyPath'), run: () => this.actionCopyPath(fullPath) }
      };
    }
    return { error: t('publicWriteFailed', [...new Set(log)].join(' / ')) };
  }

  async actionCopyPath(path) {
    const ok = await this.copyToClipboard(path);
    return ok ? { message: t('pathCopied'), displayPath: this.shortenPath(path) } : { error: t('clipboardUnavailable') };
  }


  shortenPath(path) {
    return path.replace(/^\/storage\/emulated\/0\//, '').replace(/^\/sdcard\//, '');
  }


  toPlainPath(uri) {
    let path = String(uri).replace(/^file:\/\//, '');
    try {
      path = decodeURIComponent(path);
    } catch (e) {
    }
    return path;
  }


  async copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const Clipboard = this.capacitorPlugins()?.Clipboard;
      if (typeof Clipboard?.write !== 'function') return false;
      try {
        await Clipboard.write({ string: text });
        return true;
      } catch (e2) {
        return false;
      }
    }
  }


  async purgeCapacitorCacheDir(dir) {
    const Filesystem = this.capacitorPlugins()?.Filesystem;
    if (!Filesystem?.rmdir) return;
    try {
      await Filesystem.rmdir({ path: dir, directory: 'CACHE', recursive: true });
    } catch (e) {
    }
  }


  async writeToCapacitorDir(path, data, directory, log) {
    const Filesystem = this.capacitorPlugins()?.Filesystem;
    if (!Filesystem?.writeFile) {
      log.push(t('logNoFilesystemBridge'));
      return null;
    }
    try {
      const written = await Filesystem.writeFile({
        path: path,
        data: data,
        directory: directory,
        encoding: 'utf8',
        recursive: true
      });
      if (written?.uri) return written.uri;
      const got = await Filesystem.getUri({ path: path, directory: directory });
      return got?.uri || null;
    } catch (e) {
      log.push(t('logWriteFailed', directory, e?.message || e?.name || 'Error'));
      return null;
    }
  }


  capacitorPlugins() {
    return typeof window === 'undefined' ? undefined : window.Capacitor?.Plugins;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // ───────────────────────────────────────────────────────────────────────────


  async sweepExportedHtml() {
    const adapter = this.app.vault.adapter;
    const found = [];
    const skipped = [];

    const walk = async (dir) => {
      const listing = await adapter.list(dir);
      for (const path of listing.files || []) {
        if (!path.toLowerCase().endsWith('.html')) continue;
        const body = await adapter.read(path);
        if (body.includes('name="generator" content="regulus-html-export') || body.includes('name="generator" content="single-html-export')) found.push(path);
        else skipped.push(path);
      }
      for (const sub of listing.folders || []) {
        const name = sub.split('/').pop();
        if (name.startsWith('.') || name === '_Scratch') continue;
        await walk(sub);
      }
    };

    try {
      await walk('/');
    } catch (e) {
      new Notice(t('sweepScanFailed', e?.message || e?.name), 8000);
      return;
    }

    if (found.length === 0) {
      const tail = skipped.length ? t('sweepNoneTail', skipped.length) : '';
      new Notice(t('sweepNone') + tail, 6000);
      return;
    }

    const moved = [];
    const failed = [];
    for (const path of found) {
      try {
        if (adapter.trashLocal) await adapter.trashLocal(path);
        else await adapter.remove(path);
        moved.push(path);
      } catch (e) {
        failed.push(`${path} (${e?.message || e?.name})`);
      }
    }

    console.log('[RegulusHtmlExport] swept\n' + moved.join('\n'));
    const lines = [t('sweepMoved', moved.length), ...moved.slice(0, 8)];
    if (moved.length > 8) lines.push(t('sweepMore', moved.length - 8));
    if (skipped.length) lines.push(t('sweepSkipped', skipped.length));
    if (failed.length) lines.push(t('sweepFailed', failed.length, failed.join(', ')));
    new Notice(lines.join('\n'), 15000);
  }



  async probeShareBridge(plugins) {
    const Share = plugins?.Share;
    if (!Share) return t('probeNoObject');
    if (typeof Share.canShare !== 'function') return t('probeNoCanShare');
    try {
      const r = await Share.canShare();
      return `canShare → ${JSON.stringify(r)}`;
    } catch (e) {
      return t('probeThrew', e?.message || e?.name || 'Error');
    }
  }

  async reportShareCapabilities() {
    const plugins = this.capacitorPlugins();
    const lines = [
      `platform: ${window.Capacitor?.getPlatform?.() || (Platform.isMobile ? 'mobile' : 'desktop')}`,
      `navigator.share: ${typeof navigator?.share}` + ` / canShare: ${typeof navigator?.canShare}`,
      `window.Capacitor: ${window.Capacitor ? t('present') : t('absent')}`,
      `Capacitor plugins: ${plugins ? Object.keys(plugins).sort().join(', ') || t('emptyList') : t('absent')}`,
      `Share.share: ${typeof plugins?.Share?.share} / Filesystem.writeFile: ${typeof plugins?.Filesystem?.writeFile}`,
      `Share call: ${await this.probeShareBridge(plugins)}`,
      `adapter.getFullPath: ${typeof this.app.vault.adapter?.getFullPath}`
    ];
    const text = lines.join('\n');
    console.log('[RegulusHtmlExport] share capabilities\n' + text);
    try {
      await navigator.clipboard.writeText(text);
      lines.push(t('copiedToClipboard'));
    } catch (e) {
      lines.push(t('copyFailed', e?.name || 'Error'));
    }
    new Notice(lines.join('\n'), 30000);
  }


  // ───────────────────────────────────────────────────────────────────────────
  // ───────────────────────────────────────────────────────────────────────────


  async waitForAsyncRenders(container) {
    for (let i = 0; i < 12; i++) {
      const pendingMermaid = container.querySelectorAll(
        '.block-language-mermaid:not(:has(svg)), .language-mermaid:not(:has(svg))'
      );
      if (pendingMermaid.length === 0) break;
      await new Promise((resolve) => setTimeout(resolve, 80));
    }
  }


  async processMermaidDiagrams(container) {
    const removePeleZoomControls = () => {
      container.querySelectorAll('.pele-zoom').forEach((el) => el.remove());
    };
    removePeleZoomControls();
    container.querySelectorAll('.mermaid > svg.pele').forEach((svg) => svg.style.removeProperty('max-width'));

    const candidates = Array.from(
      container.querySelectorAll('.block-language-mermaid, pre.language-mermaid, code.language-mermaid')
    );
    const mermaidBlocks = candidates.filter(
      (el) => !candidates.some((other) => other !== el && other.contains(el))
    );

    for (let i = 0; i < mermaidBlocks.length; i++) {
      const block = mermaidBlocks[i];
      if (block.querySelector('svg')) continue;

      const code = block.textContent?.trim();
      if (!code) continue;

      try {
        if (typeof window !== 'undefined' && window.mermaid) {
          const id = `mermaid-export-${Date.now()}-${i}`;
          const renderResult = await window.mermaid.render(id, code);
          const svgHtml = typeof renderResult === 'string' ? renderResult : renderResult.svg;
          if (svgHtml) {
            const wrapper = document.createElement('div');
            wrapper.className = 'mermaid-rendered';
            wrapper.innerHTML = svgHtml;
            block.replaceWith(wrapper);
          }
        }
      } catch (e) {
        console.warn('[RegulusHtmlExport] Mermaid direct render fallback error:', e);
      }
    }

    removePeleZoomControls();
  }


  async processImages(container, sourcePath) {
    const images = Array.from(container.querySelectorAll('img'));
    for (const img of images) {
      const src = img.getAttribute('src');
      if (!src || src.startsWith('data:')) continue;

      try {
        const targetFile = this.resolveImageFile(src, img.getAttribute('alt'), sourcePath);

        if (targetFile instanceof TFile) {
          const buffer = await this.app.vault.readBinary(targetFile);
          const base64 = arrayBufferToBase64(buffer);
          const mimeType = this.getMimeType(targetFile.extension);
          img.setAttribute('src', `data:${mimeType};base64,${base64}`);
          img.removeAttribute('srcset');
        } else if (!/^https?:\/\//.test(src)) {
          console.warn('[RegulusHtmlExport] could not resolve a vault image, left as-is:', src);
        }
      } catch (err) {
        console.warn(`[RegulusHtmlExport] Failed to embed image (${src}):`, err);
      }
    }
  }


  processLinks(container) {
    const links = Array.from(container.querySelectorAll('a'));
    for (const a of links) {
      const href = a.getAttribute('href');
      if (!href) continue;

      if (href.startsWith('http://') || href.startsWith('https://')) {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
      } else if (a.classList.contains('internal-link')) {
        const dataHref = a.getAttribute('data-href') || href;
        a.setAttribute('title', t('docInternalLink', dataHref));
        a.classList.add('obsidian-internal-link');
        a.removeAttribute('href');
      }
    }
  }


  wrapTables(container) {
    for (const table of Array.from(container.querySelectorAll('table'))) {
      const parent = table.parentElement;
      if (!parent) continue;

      if (parent.classList.contains('jelly-table-scroll')) continue;

      if (parent.classList.contains('table-wrapper') || parent.classList.contains('markdown-table-wrapper')) {
        parent.classList.add('jelly-table-scroll');
        continue;
      }

      const wrapper = document.createElement('div');
      wrapper.className = 'jelly-table-scroll';
      table.replaceWith(wrapper);
      wrapper.appendChild(table);
    }
  }


  resolveImageFile(src, alt, sourcePath) {
    const dest = (p) => {
      if (!p) return null;
      for (const form of [p.normalize('NFC'), p.normalize('NFD'), p]) {
        const f = this.app.metadataCache.getFirstLinkpathDest(form, sourcePath);
        if (f instanceof TFile) return f;
      }
      return null;
    };

    let path = src.split('?')[0].split('#')[0];
    try {
      path = decodeURIComponent(path);
    } catch (e) {
    }

    const parts = path.split('/').filter(Boolean);
    for (let n = parts.length; n >= 1; n--) {
      const f = dest(parts.slice(parts.length - n).join('/'));
      if (f instanceof TFile) return f;
    }

    const byAlt = dest(alt);
    if (byAlt instanceof TFile) return byAlt;

    return null;
  }

  getMimeType(ext) {
    const map = {
      png: 'image/png',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      gif: 'image/gif',
      svg: 'image/svg+xml',
      webp: 'image/webp',
      bmp: 'image/bmp',
      avif: 'image/avif',
      ico: 'image/x-icon'
    };
    return map[ext?.toLowerCase()] || 'image/png';
  }


  buildMetaChipsHtml(frontmatter) {
    if (!frontmatter) return '';
    let chips = '';

    if (frontmatter.type) {
      chips += `<span class="jelly-chip jelly-chip-type">${this.escapeHtml(String(frontmatter.type))}</span>`;
    }
    if (frontmatter.status) {
      chips += `<span class="jelly-chip jelly-chip-status">${this.escapeHtml(String(frontmatter.status))}</span>`;
    }
    if (frontmatter.confidence) {
      chips += `<span class="jelly-chip jelly-chip-confidence">${this.escapeHtml(String(frontmatter.confidence))}</span>`;
    }

    const topics = Array.isArray(frontmatter.topic)
      ? frontmatter.topic
      : frontmatter.topic
      ? [frontmatter.topic]
      : [];
    topics.forEach((topic) => {
      chips += `<span class="jelly-chip jelly-chip-topic">#${this.escapeHtml(String(topic))}</span>`;
    });

    const tags = Array.isArray(frontmatter.tags) ? frontmatter.tags : [];
    tags.forEach((tag) => {
      chips += `<span class="jelly-chip jelly-chip-tag">#${this.escapeHtml(String(tag))}</span>`;
    });

    return chips ? `<div class="doc-chips-bar">${chips}</div>` : '';
  }

  // ───────────────────────────────────────────────────────────────────────────
  // ───────────────────────────────────────────────────────────────────────────


  async collectSnippetCss(container, frontmatter) {
    const empty = { css: '', names: [] };
    const wanted = frontmatter ? frontmatter['html-export-css'] : undefined;
    if (wanted === false || wanted === 'false' || wanted === 'none' || wanted === 'off') return empty;

    const asName = (value) => String(value).trim().replace(/\.css$/i, '');
    let forced = null;
    if (Array.isArray(wanted)) forced = wanted.map(asName).filter(Boolean);
    else if (typeof wanted === 'string' && wanted !== 'auto' && wanted !== 'true') forced = [asName(wanted)];

    const dir = `${this.app.vault.configDir}/snippets`;
    let candidates = forced;
    if (!candidates) {
      const enabled = this.app.customCss && this.app.customCss.enabledSnippets;
      if (enabled && typeof enabled.forEach === 'function') {
        candidates = Array.from(enabled).map(asName);
      } else {
        try {
          const listing = await this.app.vault.adapter.list(dir);
          candidates = (listing?.files || [])
            .filter((path) => path.toLowerCase().endsWith('.css'))
            .map((path) => asName(path.slice(path.lastIndexOf('/') + 1)));
        } catch (err) {
          candidates = [];
        }
      }
    }
    if (!candidates.length) return empty;

    const present = this.collectPresentSelectorTokens(container);
    const blocks = [];
    const names = [];
    const withExternal = [];
    const imageSelectors = [];

    for (const name of candidates) {
      let raw = '';
      try {
        raw = await this.app.vault.adapter.read(`${dir}/${name}.css`);
      } catch (err) {
        continue;
      }
      const clean = this.stripCssComments(raw);
      if (!forced && !this.cssTargetsDocument(clean, present)) continue;

      const { css, dropped } = this.makeCssSelfContained(clean);
      if (!css.trim()) continue;
      if (dropped) withExternal.push(`${name}.css`);
      names.push(name);
      imageSelectors.push(...this.collectImageSelectors(css));
      blocks.push(`    /* ── ${name}.css ── */\n${css}`);
    }

    if (!blocks.length) return empty;

    const reset = this.buildImageResetCss(Array.from(new Set(imageSelectors)));
    if (reset) blocks.unshift(reset);
    if (withExternal.length) new Notice(t('snippetExternalDropped', withExternal.join(', ')), 8000);
    new Notice(t('snippetsBundled', names.map((name) => `${name}.css`).join(', ')));

    return { css: blocks.join('\n\n'), names: names };
  }


  collectPresentSelectorTokens(container) {
    const present = new Set();
    container.querySelectorAll('*').forEach((el) => {
      if (el.id) present.add(`#${el.id}`);
      el.classList.forEach((cls) => present.add(`.${cls}`));
    });
    return present;
  }


  stripCssComments(css) {
    return String(css).replace(/\/\*[\s\S]*?\*\//g, '');
  }


  cssTargetsDocument(css, present) {
    let hit = false;
    this.forEachSelectorList(css, (selectorList) => {
      if (this.selectorListMatches(selectorList, present)) {
        hit = true;
        return true;
      }
      return false;
    });
    return hit;
  }


  forEachSelectorList(css, fn) {
    const stack = [];
    let buffer = '';
    for (const ch of css) {
      if (ch === '{') {
        const selector = buffer.trim();
        buffer = '';
        const isAtRule = selector.startsWith('@');
        const inRuleArea = stack.length === 0 || stack[stack.length - 1];
        stack.push(isAtRule);
        if (inRuleArea && selector && !isAtRule && fn(selector) === true) return;
        continue;
      }
      if (ch === '}') {
        stack.pop();
        buffer = '';
        continue;
      }
      if (stack.length === 0 || stack[stack.length - 1]) buffer += ch;
    }
  }


  selectorListMatches(selectorList, present) {
    const bare = selectorList
      .replace(/\[[^\]]*\]/g, '')
      .replace(/(['"])(?:\\.|(?!\1)[^\\])*\1/g, '')
      .replace(/:not\([^)]*\)/g, '');

    const tokensOf = (text) => {
      const re = /([.#])(-?[_a-zA-Z][\w-]*)/g;
      const found = [];
      let m;
      while ((m = re.exec(text)) !== null) found.push(m[1] + m[2]);
      return found;
    };

    for (const selector of this.splitTopLevelCommas(bare)) {
      const anyOf = [];
      const outer = selector.replace(/:(?:is|where|matches|any)\(([^()]*)\)/gi, (m, inner) => {
        anyOf.push(tokensOf(inner));
        return '';
      });

      const required = tokensOf(outer);
      if (!required.length && !anyOf.some((group) => group.length)) continue;

      if (!required.every((token) => present.has(token))) continue;
      if (!anyOf.every((group) => !group.length || group.some((token) => present.has(token)))) continue;
      return true;
    }
    return false;
  }


  collectImageSelectors(css) {
    const found = new Set();
    this.forEachSelectorList(css, (selectorList) => {
      for (const selector of this.splitTopLevelCommas(selectorList)) {
        const trimmed = selector.trim().replace(/\s+/g, ' ');
        if (!trimmed) continue;
        const last = trimmed.split(/[\s>+~]+/).filter(Boolean).pop() || '';
        if (/^img\b/i.test(last)) found.add(trimmed);
      }
      return false;
    });
    return Array.from(found);
  }


  buildImageResetCss(selectors) {
    if (!selectors.length) return '';
    const list = selectors.map((selector) => `    :where(.markdown-body) ${selector}`).join(',\n');
    return `
${list} {
      border: 0;
      box-shadow: none;
      border-radius: 0;
      margin: 0;
      display: revert;
    }`;
  }


  splitTopLevelCommas(text) {
    const parts = [];
    let depth = 0;
    let buffer = '';
    for (const ch of text) {
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (ch === ',' && depth === 0) {
        parts.push(buffer);
        buffer = '';
        continue;
      }
      buffer += ch;
    }
    parts.push(buffer);
    return parts;
  }


  makeCssSelfContained(css) {
    let dropped = false;
    let out = String(css).replace(/@import[^;]*;/gi, () => {
      dropped = true;
      return '';
    });
    out = out.replace(/[^;{}]*url\(\s*(?!['"]?data:)[^)]*\)[^;{}]*(;|(?=\}))/gi, () => {
      dropped = true;
      return '';
    });
    return { css: out.replace(/<\/(style)/gi, '<\\/$1'), dropped };
  }


  getObsidianVarBridge() {
    return `    :root {
      --background-primary: var(--jelly-bg-card);
      --background-primary-alt: var(--jelly-bg-subtle);
      --background-secondary: var(--jelly-bg-subtle);
      --background-secondary-alt: var(--jelly-bg-muted);
      --background-modifier-border: var(--jelly-border-default);
      --background-modifier-border-hover: var(--jelly-border-subtle);
      --background-modifier-hover: var(--jelly-bg-subtle);
      --background-modifier-active-hover: var(--jelly-bg-muted);
      --divider-color: var(--jelly-border-default);

      --text-normal: var(--jelly-text-default);
      --text-muted: var(--jelly-text-muted);
      --text-faint: var(--jelly-text-subtle);
      --text-accent: var(--jelly-accent-text);
      --text-accent-hover: var(--jelly-accent-default);
      --text-on-accent: var(--jelly-bg-card);
      --text-highlight-bg: var(--jelly-mark-bg);
      --text-selection: var(--jelly-accent-subtle);

      --interactive-accent: var(--jelly-accent-default);
      --interactive-accent-hover: var(--jelly-accent-text);
      --interactive-normal: var(--jelly-bg-subtle);
      --interactive-hover: var(--jelly-bg-muted);

      --code-background: var(--jelly-code-bg);
      --code-normal: var(--jelly-code-text);

      --radius-s: var(--jelly-radius-xs);
      --radius-m: var(--jelly-radius-sm);
      --radius-l: var(--jelly-radius-md);

      --font-text: ${BODY_FONT_STACK};
      --font-interface: ${BODY_FONT_STACK};
      --font-monospace: ui-monospace, SFMono-Regular, "SF Mono", "JetBrains Mono", Menlo, Consolas, "Liberation Mono", monospace;
    }`;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // ───────────────────────────────────────────────────────────────────────────

  /** Stable, non-reversible identifier so files with the same title do not share a progress entry. */
  createProgressDocumentId(sourcePath) {
    const value = String(sourcePath || '');
    let first = 2166136261;
    let second = 5381;
    for (let i = 0; i < value.length; i++) {
      const code = value.charCodeAt(i);
      first = Math.imul(first ^ code, 16777619);
      second = Math.imul(second ^ code, 2246822519);
    }
    return (first >>> 0).toString(36) + '-' + (second >>> 0).toString(36);
  }


  generateFullHtmlDoc(title, bodyContent, frontmatter = null, snippetCss = '', progressDocumentId = 'document') {
    const metaChipsHtml = this.buildMetaChipsHtml(frontmatter);
    const version = this.manifest?.version || 'unknown';

    const snippetStyleBlock = snippetCss
      ? `\n  <style>\n${this.getObsidianVarBridge()}\n\n${snippetCss}\n  </style>`
      : '';
    const bodyClass = snippetCss ? 'markdown-body markdown-rendered' : 'markdown-body';

    return `<!DOCTYPE html>
<html lang="${t('docLang')}" data-theme="light" data-export-preview="false">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="generator" content="regulus-html-export v${this.escapeHtml(version)}">

  <title>${this.escapeHtml(title)}</title>
  <style>
${this.getJellyStyles()}
  </style>${snippetStyleBlock}
</head>
<body>
  <div class="jelly-container">
    <header class="doc-header">
      <div class="doc-header-top">
        <h1 class="doc-title">${this.escapeHtml(title)}</h1>
      </div>
      ${metaChipsHtml}
    </header>
    <main class="${bodyClass}">
      ${bodyContent}
    </main>
  </div>

  <dialog class="reading-progress-prompt" id="reading-progress-prompt" aria-labelledby="reading-progress-title" aria-describedby="reading-progress-message">
    <div class="reading-progress-content">
      <h2 id="reading-progress-title">${t('docResumeTitle')}</h2>
      <p id="reading-progress-message">${t('docResumeMessage')}</p>
      <div class="reading-progress-actions">
        <button class="reading-progress-button reading-progress-resume" id="reading-progress-resume" type="button">${t('docResume')}</button>
        <button class="reading-progress-button" id="reading-progress-start-over" type="button">${t('docStartOver')}</button>
      </div>
    </div>
  </dialog>

  <dialog class="reading-progress-prompt reading-progress-error" id="reading-progress-storage-error" aria-labelledby="reading-progress-storage-error-title" aria-describedby="reading-progress-storage-error-message">
    <div class="reading-progress-content">
      <h2 id="reading-progress-storage-error-title">${t('docProgressStorageErrorTitle')}</h2>
      <p class="reading-progress-error-message" id="reading-progress-storage-error-message">${t('docProgressStorageError')}</p>
      <div class="reading-progress-actions">
        <button class="reading-progress-button reading-progress-resume" id="reading-progress-storage-retry" type="button">${t('docRetry')}</button>
        <button class="reading-progress-button" id="reading-progress-storage-cancel" type="button">${t('docCancel')}</button>
      </div>
    </div>
  </dialog>

  <div class="doc-floating-actions" role="group" aria-label="${t('docPageControls')}">
    <button class="jelly-theme-toggle" id="theme-toggle" type="button" aria-label="${t('docThemeToggle')}" title="${t('docToDark')}">${ICON_MOON}</button>
    <button class="jelly-theme-toggle outline-toggle" id="outline-toggle" type="button" aria-label="${t('docOutline')}" title="${t('docOutline')}" aria-controls="outline-sidebar" aria-expanded="false">${ICON_OUTLINE}</button>
  </div>

  <div class="outline-backdrop" id="outline-backdrop" aria-hidden="true"></div>
  <aside class="outline-sidebar" id="outline-sidebar" role="dialog" aria-modal="true" aria-label="${t('docOutline')}" aria-hidden="true" inert>
    <div class="outline-header">
      <h2>${t('docOutline')}</h2>
      <div class="outline-header-actions">
        <button class="outline-expand-all" id="outline-expand-all" type="button" aria-label="${t('docExpandAll')}" title="${t('docExpandAll')}" disabled>${t('docExpandAll')}</button>
        <button class="outline-close" id="outline-close" type="button" aria-label="${t('docCloseOutline')}" title="${t('docCloseOutline')}">×</button>
      </div>
    </div>
    <nav class="outline-nav" aria-label="${t('docOutline')}">
      <ol class="outline-list" id="outline-list"></ol>
    </nav>
  </aside>

  <script>
${this.getClientScripts(progressDocumentId)}
  </script>
</body>
</html>`;
  }


  getJellyStyles() {
    return `    /* Jelly-UI design tokens */
    :root, [data-theme="light"] {
      --jelly-bg-page: #f8fafc;
      --jelly-bg-card: #ffffff;
      --jelly-bg-subtle: #f1f5f9;
      --jelly-bg-muted: #e2e8f0;

      --jelly-text-default: #0f172a;
      --jelly-text-muted: #64748b;
      --jelly-text-subtle: #94a3b8;

      --jelly-border-default: #e2e8f0;
      --jelly-border-subtle: #cbd5e1;

      --jelly-accent-default: #3b82f6;
      --jelly-accent-subtle: #eff6ff;
      --jelly-accent-border: #bfdbfe;
      --jelly-accent-text: #1d4ed8;

      --jelly-code-bg: #f8fafc;
      --jelly-code-border: #e2e8f0;
      --jelly-code-text: #0f172a;

      --jelly-mark-bg: #fef08a;
      --jelly-mark-text: #854d0e;

      --jelly-radius-xs: 4px;
      --jelly-radius-sm: 8px;
      --jelly-radius-md: 12px;
      --jelly-radius-lg: 18px;
      --jelly-radius-pill: 9999px;

      --jelly-shadow-card: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.03);
      --jelly-shadow-sm: 0 1px 3px 0 rgba(0, 0, 0, 0.05);
      --jelly-shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.07);
    }


    @media screen {
    [data-theme="dark"] {
      --jelly-bg-page: #0b0f19;
      --jelly-bg-card: #151d2f;
      --jelly-bg-subtle: #1e293b;
      --jelly-bg-muted: #334155;

      --jelly-text-default: #f8fafc;
      --jelly-text-muted: #94a3b8;
      --jelly-text-subtle: #64748b;

      --jelly-border-default: #243048;
      --jelly-border-subtle: #334155;

      --jelly-accent-default: #60a5fa;
      --jelly-accent-subtle: #172554;
      --jelly-accent-border: #1e3a8a;
      --jelly-accent-text: #93c5fd;

      --jelly-code-bg: #0f172a;
      --jelly-code-border: #243048;
      --jelly-code-text: #f1f5f9;

      --jelly-mark-bg: #854d0e;
      --jelly-mark-text: #fef08a;

      --jelly-shadow-card: 0 10px 25px -5px rgba(0, 0, 0, 0.4), 0 8px 10px -6px rgba(0, 0, 0, 0.3);
      --jelly-shadow-sm: 0 1px 3px 0 rgba(0, 0, 0, 0.3);
      --jelly-shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.3);
    }
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      background-color: var(--jelly-bg-page);
      color: var(--jelly-text-default);
      font-family: ${BODY_FONT_STACK};
      font-size: 14px;
      line-height: 1.72;
      padding: 40px 20px;
      display: flex;
      justify-content: center;
      transition: background-color 0.25s ease, color 0.25s ease;
      -webkit-font-smoothing: antialiased;
    }


    .jelly-container {
      max-width: none;
      width: 100%;
      background: var(--jelly-bg-card);
      border: 1px solid var(--jelly-border-default);
      border-radius: var(--jelly-radius-lg);
      box-shadow: var(--jelly-shadow-card);
      padding: 44px 40px;
      transition: background-color 0.25s ease, border-color 0.25s ease;
    }

    @media (max-width: 640px) {
      body { padding: 14px 8px; }
      .jelly-container { padding: 20px 16px; border-radius: var(--jelly-radius-md); }
      header.doc-header { padding-top: calc(env(safe-area-inset-top, 0px) + 28px); }
    }


    header.doc-header {
      margin-bottom: 2rem;
      padding-bottom: 1.2rem;
      border-bottom: 1px solid var(--jelly-border-default);
    }

    .doc-header-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      margin-bottom: 0;
    }

    .doc-floating-actions {
      position: fixed;
      z-index: 900;
      top: max(12px, calc(env(safe-area-inset-top, 0px) + 8px));
      right: max(12px, calc(env(safe-area-inset-right, 0px) + 8px));
      display: none;
      gap: 8px;
      padding: 4px;
      background: var(--jelly-bg-card);
      border: 1px solid var(--jelly-border-default);
      border-radius: calc(var(--jelly-radius-md) + 3px);
      box-shadow: var(--jelly-shadow-md);
    }

    .reading-progress-prompt {
      position: fixed;
      inset: 0;
      margin: auto;
      width: min(420px, calc(100vw - 32px));
      max-width: none;
      max-height: calc(100vh - 32px);
      padding: 0;
      overflow: auto;
      color: var(--jelly-text-default);
      background: var(--jelly-bg-card);
      border: 1px solid var(--jelly-border-default);
      border-top: 4px solid var(--jelly-accent-default);
      border-radius: var(--jelly-radius-lg);
      box-shadow: var(--jelly-shadow-card);
    }

    .reading-progress-prompt::backdrop {
      background: rgba(15, 23, 42, 0.34);
      -webkit-backdrop-filter: blur(7px);
      backdrop-filter: blur(7px);
    }
    .reading-progress-content { padding: 26px; }
    .reading-progress-content h2 { margin: 0 0 9px; font-size: 1.18rem; font-weight: 750; line-height: 1.35; }
    .reading-progress-content p { margin: 0; color: var(--jelly-text-muted); font-size: 0.94rem; line-height: 1.6; }
    .reading-progress-actions { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 8px; margin-top: 22px; }
    .reading-progress-button {
      min-height: 38px;
      padding: 7px 12px;
      color: var(--jelly-text-default);
      background: var(--jelly-bg-subtle);
      border: 1px solid var(--jelly-border-default);
      border-radius: var(--jelly-radius-sm);
      font: inherit;
      font-size: 0.88rem;
      cursor: pointer;
    }
    .reading-progress-button:focus-visible { outline: 3px solid var(--jelly-accent-border); outline-offset: 2px; }
    .reading-progress-resume { color: #fff; background: var(--jelly-accent-default); border-color: var(--jelly-accent-default); }
    .reading-progress-resume:hover { filter: brightness(0.95); }
    .reading-progress-button:not(.reading-progress-resume):hover { background: var(--jelly-bg-muted); }
    .reading-progress-error { border-top-color: #dc2626; }
    .reading-progress-error .reading-progress-content h2,
    .reading-progress-error-message { color: #b91c1c !important; }
    [data-theme="dark"] .reading-progress-error { border-top-color: #f87171; }
    [data-theme="dark"] .reading-progress-error .reading-progress-content h2,
    [data-theme="dark"] .reading-progress-error-message { color: #fca5a5 !important; }

    h1.doc-title {
      font-size: 1.8rem;
      font-weight: 800;
      line-height: 1.3;
      color: var(--jelly-text-default);
      letter-spacing: -0.025em;
      word-break: break-word;
    }

    .doc-chips-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin-top: 0.8rem;
    }


    .jelly-chip {
      display: inline-flex;
      align-items: center;
      padding: 2px 8px;
      border-radius: var(--jelly-radius-pill);
      font-size: 0.74rem;
      font-weight: 600;
      letter-spacing: -0.01em;
      border: 1px solid var(--jelly-border-default);
      background: var(--jelly-bg-subtle);
      color: var(--jelly-text-muted);
    }

    .jelly-chip-type { background: var(--jelly-accent-subtle); color: var(--jelly-accent-text); border-color: var(--jelly-accent-border); }
    .jelly-chip-status { background: rgba(16, 185, 129, 0.1); color: #059669; border-color: rgba(16, 185, 129, 0.25); }
    .jelly-chip-confidence { background: rgba(245, 158, 11, 0.1); color: #d97706; border-color: rgba(245, 158, 11, 0.25); }
    .jelly-chip-topic, .jelly-chip-tag { background: var(--jelly-bg-subtle); color: var(--jelly-text-muted); }



    .jelly-theme-toggle {
      background: var(--jelly-bg-subtle);
      color: var(--jelly-text-default);
      border: 1px solid var(--jelly-border-default);
      width: 34px;
      height: 34px;
      border-radius: var(--jelly-radius-md);
      font-size: 1rem;
      cursor: pointer;
      display: none;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
      user-select: none;
      padding: 0;
      flex-shrink: 0;
    }

    .jelly-theme-toggle:hover {
      background: var(--jelly-bg-muted);
      transform: scale(1.06);
    }

    .outline-toggle { display: none; }

    .outline-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1000;
      background: rgba(15, 23, 42, 0.32);
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.24s ease, visibility 0.24s ease;
    }

    .outline-sidebar {
      position: fixed;
      z-index: 1001;
      top: 16px;
      right: 16px;
      bottom: 16px;
      display: flex;
      flex-direction: column;
      width: min(360px, calc(100vw - 24px));
      padding: 18px;
      color: var(--jelly-text-default);
      background: var(--jelly-bg-card);
      border: 1px solid var(--jelly-border-default);
      border-radius: var(--jelly-radius-lg);
      box-shadow: var(--jelly-shadow-card);
      opacity: 0;
      visibility: hidden;
      transform: translateX(calc(100% + 24px));
      transition: transform 0.28s cubic-bezier(0.2, 0.75, 0.25, 1), opacity 0.2s ease, visibility 0.28s ease;
    }

    .outline-sidebar.is-open { opacity: 1; visibility: visible; transform: translateX(0); }
    .outline-backdrop.is-open { opacity: 1; visibility: visible; }

    .outline-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--jelly-border-default);
    }

    .outline-header h2 { font-size: 1rem; line-height: 1.3; }
    .outline-header-actions { display: flex; align-items: center; gap: 6px; }
    .outline-expand-all, .outline-close, .outline-branch-toggle {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--jelly-text-default);
      background: var(--jelly-bg-subtle);
      border: 1px solid var(--jelly-border-default);
      border-radius: var(--jelly-radius-sm);
      cursor: pointer;
      transition: background-color 0.18s ease, transform 0.18s ease;
    }
    .outline-expand-all { min-height: 32px; padding: 4px 9px; font: inherit; font-size: 0.76rem; }
    .outline-close { width: 32px; height: 32px; font-size: 1.25rem; line-height: 1; }
    .outline-expand-all:hover, .outline-close:hover, .outline-branch-toggle:hover { background: var(--jelly-bg-muted); }
    .outline-expand-all:disabled { opacity: 0.55; cursor: default; }
    .outline-nav { min-height: 0; flex: 1 1 auto; overflow: auto; padding-top: 10px; }
    .outline-list, .outline-children { list-style: none; margin: 0; padding: 0; }
    .outline-children { padding-left: 14px; }
    .outline-item { display: flex; align-items: stretch; gap: 4px; min-width: 0; }
    .outline-branch-toggle { width: 24px; min-width: 24px; height: 28px; margin-top: 1px; padding: 0; border: 0; background: transparent; }
    .outline-branch-toggle svg { transition: transform 0.2s ease; }
    .outline-branch.is-expanded > .outline-item .outline-branch-toggle svg { transform: rotate(90deg); }
    .outline-branch-toggle:disabled { visibility: hidden; }
    .outline-link {
      display: block;
      min-width: 0;
      flex: 1 1 auto;
      padding: 4px 7px;
      color: var(--jelly-text-muted);
      border-radius: 6px;
      font-size: 0.84rem;
      line-height: 1.45;
      text-decoration: none;
      overflow-wrap: anywhere;
      transition: color 0.18s ease, background-color 0.18s ease;
    }
    .outline-link:hover, .outline-link:focus-visible { color: var(--jelly-accent-text); background: var(--jelly-accent-subtle); outline: none; }
    .outline-children-wrap { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 0.22s ease; }
    .outline-branch.is-expanded > .outline-children-wrap { grid-template-rows: 1fr; }
    .outline-children-inner { min-height: 0; overflow: hidden; }
    .outline-empty { padding: 12px 4px; color: var(--jelly-text-muted); font-size: 0.86rem; }

    .markdown-body .outline-heading-highlight { animation: outline-heading-highlight 1.8s ease-out; scroll-margin-top: 1.5rem; }
    @keyframes outline-heading-highlight {
      0%, 45% { background-color: var(--jelly-accent-subtle); box-shadow: 0 0 0 6px var(--jelly-accent-subtle); }
      100% { background-color: transparent; box-shadow: 0 0 0 0 transparent; }
    }

    @media (max-width: 640px) {
      .outline-sidebar { top: 8px; right: 8px; bottom: 8px; padding: 14px; border-radius: var(--jelly-radius-md); }
    }

    @media (prefers-reduced-motion: reduce) {
      .outline-sidebar, .outline-backdrop, .outline-children-wrap, .outline-branch-toggle svg,
      .outline-expand-all, .outline-close, .outline-link { transition-duration: 0.01ms !important; }
      .markdown-body .outline-heading-highlight { animation: none; background: var(--jelly-accent-subtle); }
    }


    .markdown-body h1, .markdown-body h2, .markdown-body h3,
    .markdown-body h4, .markdown-body h5, .markdown-body h6 {
      margin-top: 1.8rem;
      margin-bottom: 0.75rem;
      font-weight: 700;
      line-height: 1.35;
      color: var(--jelly-text-default);
      letter-spacing: -0.02em;
      word-break: break-word;
    }

    .markdown-body h1 { font-size: 1.48rem; border-bottom: 1px solid var(--jelly-border-default); padding-bottom: 0.3rem; }
    .markdown-body h2 { font-size: 1.25rem; border-bottom: 1px solid var(--jelly-border-default); padding-bottom: 0.3rem; }
    .markdown-body h3 { font-size: 1.08rem; }
    .markdown-body h4 { font-size: 0.98rem; }
    .markdown-body h5 { font-size: 0.88rem; }
    .markdown-body h6 { font-size: 0.80rem; color: var(--jelly-text-muted); }

    .markdown-body p {
      margin-bottom: 1.05rem;
    }


    .markdown-body a {
      color: var(--jelly-accent-default);
      text-decoration: none;
      font-weight: 500;
      transition: color 0.15s ease;
    }

    .markdown-body a:hover {
      text-decoration: underline;
    }


    .markdown-body a.obsidian-internal-link,
    .markdown-body a.internal-link {
      display: inline-flex;
      align-items: center;
      background: var(--jelly-accent-subtle);
      color: var(--jelly-accent-text);
      padding: 1px 8px;
      margin: 0 2px;
      border-radius: var(--jelly-radius-sm);
      font-size: 0.9em;
      font-weight: 600;
      text-decoration: none;
      border: 1px solid var(--jelly-accent-border);
      vertical-align: baseline;
      transition: all 0.15s ease;
    }

    .markdown-body a.obsidian-internal-link:hover,
    .markdown-body a.internal-link:hover {
      background: var(--jelly-accent-default);
      color: #ffffff;
      border-color: var(--jelly-accent-default);
      text-decoration: none;
      transform: translateY(-1px);
      box-shadow: var(--jelly-shadow-sm);
    }


    .markdown-body mark {
      background-color: var(--jelly-mark-bg);
      color: var(--jelly-mark-text);
      padding: 2px 5px;
      border-radius: var(--jelly-radius-xs);
      font-weight: 500;
    }


    .markdown-body ul, .markdown-body ol {
      margin-bottom: 1.15rem;
      padding-left: 1.6rem;
    }

    .markdown-body li {
      margin-bottom: 0.35rem;
    }

    .markdown-body li > ul, .markdown-body li > ol {
      margin-top: 0.35rem;
      margin-bottom: 0.35rem;
      padding-left: 1.6rem;
    }


    .markdown-body ul.contains-task-list {
      padding-left: 0.2rem;
      list-style: none;
    }

    .markdown-body ul.contains-task-list ul.contains-task-list,
    .markdown-body ul.contains-task-list ul,
    .markdown-body li.task-list-item ul {
      padding-left: 1.75rem;
      margin-top: 0.4rem;
      margin-bottom: 0.4rem;
    }

    .markdown-body .task-list-item,
    .markdown-body li:has(input[type="checkbox"]) {
      list-style-type: none;
      margin-left: 0;
      margin-bottom: 0.4rem;
      line-height: 1.6;
    }

    .markdown-body input[type="checkbox"] {
      appearance: none;
      -webkit-appearance: none;
      width: 14px;
      height: 14px;
      min-width: 14px;
      min-height: 14px;
      border: 1.5px solid var(--jelly-border-subtle);
      border-radius: 4px;
      background: var(--jelly-bg-card);
      cursor: pointer;
      display: inline-grid;
      place-content: center;
      vertical-align: middle;
      margin: 0 6px 0 0 !important;
      position: relative;
      top: -1px;
      transition: all 0.15s ease;
    }

    .markdown-body input[type="checkbox"]:checked {
      background: var(--jelly-accent-default);
      border-color: var(--jelly-accent-default);
    }

    .markdown-body input[type="checkbox"]:checked::before {
      content: "";
      width: 7px;
      height: 3.5px;
      border-left: 1.8px solid #fff;
      border-bottom: 1.8px solid #fff;
      transform: rotate(-45deg) translate(0.5px, -0.5px);
    }


    .markdown-body blockquote {
      margin: 1.3rem 0;
      padding: 0.85rem 1.3rem;
      border-left: 4px solid var(--jelly-accent-default);
      background-color: var(--jelly-bg-subtle);
      border-radius: 0 var(--jelly-radius-sm) var(--jelly-radius-sm) 0;
      color: var(--jelly-text-muted);
      font-style: normal;
    }

    .markdown-body blockquote p {
      margin-bottom: 0.55rem;
    }

    .markdown-body blockquote > :last-child {
      margin-bottom: 0 !important;
    }

    .markdown-body blockquote > :first-child {
      margin-top: 0 !important;
    }

    .markdown-body blockquote blockquote {
      margin: 0.75rem 0;
      padding: 0.6rem 1rem;
    }


    .markdown-body code {
      font-family: ui-monospace, SFMono-Regular, "SF Mono", "JetBrains Mono", Menlo, Consolas, "Liberation Mono", monospace;
      font-size: 0.88em;
      background-color: var(--jelly-code-bg);
      color: var(--jelly-code-text);
      padding: 0.2em 0.45em;
      border-radius: var(--jelly-radius-sm);
      border: 1px solid var(--jelly-code-border);
    }


    .markdown-body pre,
    .markdown-body .jelly-table-scroll,
    .markdown-body .mermaid,
    .markdown-body .mermaid-rendered {
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
    }

    .markdown-body pre {
      position: relative;
      background-color: var(--jelly-code-bg);
      padding: 1.2rem 1.3rem;
      border-radius: var(--jelly-radius-md);
      margin: 1.4rem 0;
      border: 1px solid var(--jelly-code-border);
      box-shadow: var(--jelly-shadow-sm);
    }

    .markdown-body pre code {
      background: none;
      padding: 0;
      border: none;
      font-size: 0.9rem;
      line-height: 1.6;
    }


    html.js .jelly-theme-toggle { display: inline-flex; }
    html.js .doc-floating-actions { display: flex; }
    html.js .jelly-theme-toggle.outline-toggle { display: none; }
    html.js.has-outline .jelly-theme-toggle.outline-toggle { display: inline-flex; }
    html.js .markdown-body .copy-code-button { display: inline-flex; }

    .markdown-body .copy-code-button {
      display: none;
      position: absolute;
      top: 9px;
      right: 9px;
      background: var(--jelly-bg-card);
      color: var(--jelly-text-muted);
      border: 1px solid var(--jelly-border-default);
      border-radius: var(--jelly-radius-sm);
      padding: 3px 8px;
      font-size: 0.76rem;
      font-weight: 600;
      cursor: pointer;
      align-items: center;
      gap: 4px;
      opacity: 0.6;
      transition: all 0.15s ease;
      z-index: 10;
    }

    .markdown-body pre:hover .copy-code-button {
      opacity: 1;
    }

    .markdown-body .copy-code-button:hover {
      background: var(--jelly-accent-default);
      color: #fff;
      border-color: var(--jelly-accent-default);
      transform: translateY(-1px);
    }


    .token.comment, .token.prolog, .token.doctype, .token.cdata { color: #64748b; font-style: italic; }
    .token.punctuation { color: #94a3b8; }
    .token.property, .token.tag, .token.boolean, .token.number, .token.constant, .token.symbol { color: #d97706; }
    .token.selector, .token.attr-name, .token.string, .token.char, .token.builtin, .token.inserted { color: #059669; }
    .token.operator, .token.entity, .token.url { color: #0284c7; }
    .token.atrule, .token.attr-value, .token.keyword { color: #7c3aed; font-weight: 600; }
    .token.function, .token.class-name { color: #2563eb; }
    .token.regex, .token.important, .token.variable { color: #ea580c; }

    @media screen {
    [data-theme="dark"] .token.comment, [data-theme="dark"] .token.prolog, [data-theme="dark"] .token.doctype, [data-theme="dark"] .token.cdata { color: #64748b; }
    [data-theme="dark"] .token.punctuation { color: #64748b; }
    [data-theme="dark"] .token.property, [data-theme="dark"] .token.tag, [data-theme="dark"] .token.boolean, [data-theme="dark"] .token.number, [data-theme="dark"] .token.constant, [data-theme="dark"] .token.symbol { color: #fbbf24; }
    [data-theme="dark"] .token.selector, [data-theme="dark"] .token.attr-name, [data-theme="dark"] .token.string, [data-theme="dark"] .token.char, [data-theme="dark"] .token.builtin, [data-theme="dark"] .token.inserted { color: #34d399; }
    [data-theme="dark"] .token.operator, [data-theme="dark"] .token.entity, [data-theme="dark"] .token.url { color: #38bdf8; }
    [data-theme="dark"] .token.atrule, [data-theme="dark"] .token.attr-value, [data-theme="dark"] .token.keyword { color: #c084fc; }
    [data-theme="dark"] .token.function, [data-theme="dark"] .token.class-name { color: #60a5fa; }
    [data-theme="dark"] .token.regex, [data-theme="dark"] .token.important, [data-theme="dark"] .token.variable { color: #fb923c; }
    }


    .markdown-body .jelly-table-scroll {
      margin: 1.5rem 0;
      border-radius: var(--jelly-radius-md);
      border: 1px solid var(--jelly-border-default);
      background: var(--jelly-bg-card);
      box-shadow: var(--jelly-shadow-sm);
    }

    .markdown-body table {

      min-width: 100%;
      border-collapse: separate;
      border-spacing: 0;
      margin: 0;
      font-size: 0.88rem;
      background: var(--jelly-bg-card);
    }

    .markdown-body th {
      background-color: var(--jelly-bg-subtle);
      color: var(--jelly-text-default);
      font-weight: 700;
      padding: 9px 12px;
      border-bottom: 1px solid var(--jelly-border-default);
      border-right: 1px solid var(--jelly-border-default);
      text-align: center !important;
      vertical-align: middle;
      letter-spacing: -0.01em;
    }

    .markdown-body th:last-child {
      border-right: none;
    }

    .markdown-body td {
      padding: 8px 12px;
      border-bottom: 1px solid var(--jelly-border-default);
      border-right: 1px solid var(--jelly-border-default);
      color: var(--jelly-text-default);
      vertical-align: middle;
    }

    .markdown-body td:last-child {
      border-right: none;
    }

    .markdown-body tr:last-child td {
      border-bottom: none;
    }

    .markdown-body tr:nth-child(even) td {
      background-color: rgba(125, 125, 125, 0.025);
    }

    .markdown-body tr:hover td {
      background-color: var(--jelly-bg-subtle);
    }


    .markdown-body img {
      max-width: 100%;
      height: auto;
      border-radius: var(--jelly-radius-md);
      margin: 1.3rem auto;
      display: block;
      border: 1px solid var(--jelly-border-default);
      box-shadow: var(--jelly-shadow-sm);
    }


    .markdown-body .callout {
      margin: 1.3rem 0;
      padding: 1rem 1.25rem;
      border-left: 4px solid var(--jelly-accent-default);
      background-color: var(--jelly-bg-subtle);
      border-radius: var(--jelly-radius-md);
      border-top: 1px solid var(--jelly-border-default);
      border-right: 1px solid var(--jelly-border-default);
      border-bottom: 1px solid var(--jelly-border-default);
      box-shadow: var(--jelly-shadow-sm);
    }

    .markdown-body .callout-title {
      font-weight: 700;
      display: flex;

      align-items: flex-start;
      gap: 6px;
      margin-bottom: 0.45rem;
      color: var(--jelly-text-default);
      font-size: 0.94rem;
      line-height: 1.4;
    }

    .markdown-body .callout-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      width: 0.95em;

      height: 1.4em;
      max-width: 14px;
      color: inherit;
    }

    .markdown-body .callout-icon svg,
    .markdown-body .svg-icon {
      width: 0.95em;
      height: 0.95em;
      max-width: 14px;
      max-height: 14px;
      display: block;
      stroke-width: 2;
    }

    .markdown-body .callout-title-inner {
      font-weight: 700;
      display: inline;
    }

    .markdown-body .callout-content {
      font-size: 0.90rem;
      color: var(--jelly-text-default);
    }

    .markdown-body .callout-content > :last-child {
      margin-bottom: 0;
    }


    .markdown-body .callout[data-callout="info"], .markdown-body .callout[data-callout="todo"] {
      border-left-color: #3b82f6;
      background-color: rgba(59, 130, 246, 0.05);
      border-color: rgba(59, 130, 246, 0.2);
    }
    .markdown-body .callout[data-callout="warning"], .markdown-body .callout[data-callout="warn"], .markdown-body .callout[data-callout="caution"] {
      border-left-color: #f59e0b;
      background-color: rgba(245, 158, 11, 0.06);
      border-color: rgba(245, 158, 11, 0.2);
    }
    .markdown-body .callout[data-callout="danger"], .markdown-body .callout[data-callout="error"], .markdown-body .callout[data-callout="failure"] {
      border-left-color: #ef4444;
      background-color: rgba(239, 68, 68, 0.06);
      border-color: rgba(239, 68, 68, 0.2);
    }
    .markdown-body .callout[data-callout="success"], .markdown-body .callout[data-callout="check"], .markdown-body .callout[data-callout="done"] {
      border-left-color: #10b981;
      background-color: rgba(16, 185, 129, 0.06);
      border-color: rgba(16, 185, 129, 0.2);
    }
    .markdown-body .callout[data-callout="tip"], .markdown-body .callout[data-callout="hint"], .markdown-body .callout[data-callout="important"] {
      border-left-color: #06b6d4;
      background-color: rgba(6, 182, 212, 0.06);
      border-color: rgba(6, 182, 212, 0.2);
    }
    .markdown-body .callout[data-callout="quote"], .markdown-body .callout[data-callout="cite"] {
      border-left-color: #8b5cf6;
      background-color: rgba(139, 92, 246, 0.06);
      border-color: rgba(139, 92, 246, 0.2);
    }
    .markdown-body .callout[data-callout="question"], .markdown-body .callout[data-callout="help"], .markdown-body .callout[data-callout="faq"] {
      border-left-color: #ec4899;
      background-color: rgba(236, 72, 153, 0.06);
      border-color: rgba(236, 72, 153, 0.2);
    }
    .markdown-body .callout[data-callout="bug"] {
      border-left-color: #f43f5e;
      background-color: rgba(244, 63, 94, 0.06);
      border-color: rgba(244, 63, 94, 0.2);
    }
    .markdown-body .callout[data-callout="example"] {
      border-left-color: #6366f1;
      background-color: rgba(99, 102, 241, 0.06);
      border-color: rgba(99, 102, 241, 0.2);
    }


    .markdown-body .mermaid,
    .markdown-body .block-language-mermaid,
    .markdown-body .mermaid-rendered {
      display: flex;

      justify-content: safe center;
      margin: 1.6rem 0;
      background-color: var(--jelly-bg-subtle);
      padding: 1.6rem;
      border-radius: var(--jelly-radius-md);
      border: 1px solid var(--jelly-border-default);
      box-shadow: var(--jelly-shadow-sm);
    }

    .markdown-body .mermaid svg,
    .markdown-body .block-language-mermaid svg,
    .markdown-body .mermaid-rendered svg {

      max-width: none;
      flex-shrink: 0;
      height: auto;
      display: block;
    }

    .markdown-body .mermaid,
    .markdown-body .block-language-mermaid,
    .markdown-body .mermaid-rendered { position: relative; }

    /* Viewer control belongs to a wrapper outside every horizontally scrolling Mermaid block. */
    .markdown-body .mermaid-view-shell {
      position: relative;
      width: 100%;
      min-width: 0;
      margin: 1.6rem 0;
    }
    .markdown-body .mermaid-view-shell > .mermaid,
    .markdown-body .mermaid-view-shell > .block-language-mermaid,
    .markdown-body .mermaid-view-shell > .mermaid-rendered,
    .markdown-body .mermaid-view-shell > pre.language-mermaid { margin: 0; }

    .mermaid-view-button {
      position: absolute;
      z-index: 4;
      top: 10px;
      right: 10px;
      display: none;
      width: 34px;
      height: 34px;
      align-items: center;
      justify-content: center;
      padding: 0;
      color: var(--jelly-text-default);
      background: var(--jelly-bg-card);
      border: 1px solid var(--jelly-border-default);
      border-radius: var(--jelly-radius-sm);
      box-shadow: var(--jelly-shadow-sm);
      cursor: pointer;
      transition: background-color 0.18s ease, transform 0.18s ease;
    }
    .mermaid-view-button:hover { background: var(--jelly-bg-muted); transform: scale(1.06); }
    html.js .mermaid-view-button { display: inline-flex; }

    .markdown-body :is(.mermaid, .block-language-mermaid, .mermaid-rendered) .pele-zoom { display: none !important; }

    :is(.markdown-body .mermaid, .markdown-body .block-language-mermaid, .markdown-body .mermaid-rendered, .diagram-viewer-stage) svg rect,
    :is(.markdown-body .mermaid, .markdown-body .block-language-mermaid, .markdown-body .mermaid-rendered, .diagram-viewer-stage) svg polygon,
    :is(.markdown-body .mermaid, .markdown-body .block-language-mermaid, .markdown-body .mermaid-rendered, .diagram-viewer-stage) svg circle,
    :is(.markdown-body .mermaid, .markdown-body .block-language-mermaid, .markdown-body .mermaid-rendered, .diagram-viewer-stage) svg ellipse {
      fill: var(--jelly-bg-card) !important;
      stroke: var(--jelly-accent-border) !important;
    }
    :is(.markdown-body .mermaid, .markdown-body .block-language-mermaid, .markdown-body .mermaid-rendered, .diagram-viewer-stage) svg text,
    :is(.markdown-body .mermaid, .markdown-body .block-language-mermaid, .markdown-body .mermaid-rendered, .diagram-viewer-stage) svg tspan {
      fill: var(--jelly-text-default) !important;
      font-family: inherit !important;
    }
    :is(.markdown-body .mermaid, .markdown-body .block-language-mermaid, .markdown-body .mermaid-rendered, .diagram-viewer-stage) svg { font-family: inherit !important; }
    :is(.markdown-body .mermaid, .markdown-body .block-language-mermaid, .markdown-body .mermaid-rendered, .diagram-viewer-stage) svg foreignObject,
    :is(.markdown-body .mermaid, .markdown-body .block-language-mermaid, .markdown-body .mermaid-rendered, .diagram-viewer-stage) svg foreignObject * {
      color: var(--jelly-text-default) !important;
      font-family: inherit !important;
      background-color: transparent !important;
    }
    :is(.markdown-body .mermaid, .markdown-body .block-language-mermaid, .markdown-body .mermaid-rendered, .diagram-viewer-stage) svg .edgePath path,
    :is(.markdown-body .mermaid, .markdown-body .block-language-mermaid, .markdown-body .mermaid-rendered, .diagram-viewer-stage) svg .flowchart-link,
    :is(.markdown-body .mermaid, .markdown-body .block-language-mermaid, .markdown-body .mermaid-rendered, .diagram-viewer-stage) svg .messageLine0,
    :is(.markdown-body .mermaid, .markdown-body .block-language-mermaid, .markdown-body .mermaid-rendered, .diagram-viewer-stage) svg .messageLine1,
    :is(.markdown-body .mermaid, .markdown-body .block-language-mermaid, .markdown-body .mermaid-rendered, .diagram-viewer-stage) svg .actor-line,
    :is(.markdown-body .mermaid, .markdown-body .block-language-mermaid, .markdown-body .mermaid-rendered, .diagram-viewer-stage) svg .relation {
      stroke: var(--jelly-text-muted) !important;
    }
    :is(.markdown-body .mermaid, .markdown-body .block-language-mermaid, .markdown-body .mermaid-rendered, .diagram-viewer-stage) svg marker path {
      fill: var(--jelly-text-muted) !important;
      stroke: var(--jelly-text-muted) !important;
    }

    .diagram-viewer {
      position: fixed;
      z-index: 1200;
      inset: 0;
      display: grid;
      place-items: center;
      padding: max(16px, env(safe-area-inset-top, 0px)) max(16px, env(safe-area-inset-right, 0px))
        max(16px, env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-left, 0px));
      background: rgba(15, 23, 42, 0.58);
      opacity: 0;
      visibility: hidden;
      touch-action: none;
      overscroll-behavior: contain;
      transition: opacity 0.24s ease, visibility 0.24s ease;
    }
    .diagram-viewer.is-open { opacity: 1; visibility: visible; }
    .diagram-viewer-panel {
      display: flex;
      flex-direction: column;
      width: min(1280px, 100%);
      height: min(900px, 100%);
      min-height: 0;
      overflow: hidden;
      color: var(--jelly-text-default);
      background: var(--jelly-bg-card);
      border: 1px solid var(--jelly-border-default);
      border-radius: var(--jelly-radius-lg);
      box-shadow: var(--jelly-shadow-card);
      transform: scale(0.97) translateY(12px);
      transition: transform 0.24s cubic-bezier(0.2, 0.75, 0.25, 1);
    }
    .diagram-viewer.is-open .diagram-viewer-panel { transform: scale(1) translateY(0); }
    .diagram-viewer-header {
      display: flex;
      min-height: 48px;
      align-items: center;
      justify-content: flex-end;
      padding: 7px 10px;
      border-bottom: 1px solid var(--jelly-border-default);
    }
    .diagram-viewer-close {
      display: inline-flex;
      width: 34px;
      height: 34px;
      align-items: center;
      justify-content: center;
      color: var(--jelly-text-default);
      background: var(--jelly-bg-subtle);
      border: 1px solid var(--jelly-border-default);
      border-radius: var(--jelly-radius-sm);
      font: inherit;
      font-size: 1.3rem;
      cursor: pointer;
    }
    .diagram-viewer-close:hover { background: var(--jelly-bg-muted); }
    .diagram-viewer-viewport {
      position: relative;
      min-height: 0;
      flex: 1 1 auto;
      overflow: hidden;
      background: var(--jelly-bg-subtle);
      cursor: grab;
      touch-action: none;
      overscroll-behavior: contain;
    }
    .diagram-viewer-viewport.is-dragging { cursor: grabbing; }
    .diagram-viewer-stage {
      position: absolute;
      top: 0;
      left: 0;
      width: max-content;
      height: max-content;
      transform-origin: 0 0;
      transition: transform 0.14s ease-out;
      will-change: transform;
    }
    .diagram-viewer-stage.is-interacting { transition: none; }
    .diagram-viewer-stage svg { display: block; max-width: none !important; max-height: none !important; }

    @media (max-width: 640px) {
      .diagram-viewer { padding: 8px; }
      .diagram-viewer-panel { border-radius: var(--jelly-radius-md); }
    }
    @media (prefers-reduced-motion: reduce) {
      .diagram-viewer, .diagram-viewer-panel, .mermaid-view-button { transition-duration: 0.01ms !important; }
      .diagram-viewer-stage { transition-duration: 0.01ms !important; }
    }


    .markdown-body hr {
      border: none;
      height: 1px;
      background-color: var(--jelly-border-default);
      margin: 2.2rem 0;
    }


    .markdown-body kbd {
      background: var(--jelly-bg-subtle);
      border: 1px solid var(--jelly-border-subtle);
      border-bottom-width: 2px;
      border-radius: var(--jelly-radius-xs);
      padding: 2px 6px;
      font-size: 0.82em;
      font-family: inherit;
    }


    @media print {
      body { background: #fff !important; padding: 0; }
      .jelly-container { box-shadow: none; border: none; padding: 0; max-width: 100%; }
      .reading-progress-prompt, .reading-progress-error { display: none !important; }
      .jelly-theme-toggle, .copy-code-button, .outline-sidebar, .outline-backdrop, .doc-floating-actions,
      .mermaid-view-button, .diagram-viewer { display: none !important; }

      .markdown-body .jelly-table-scroll,
      .markdown-body .mermaid,
      .markdown-body .mermaid-rendered,
      .markdown-body pre { overflow: visible !important; }
    }`;
  }


  getClientScripts(progressDocumentId = 'document') {
    return `    (function() {
      document.documentElement.classList.add('js');

      const toggleBtn = document.getElementById('theme-toggle');
      const root = document.documentElement;
      const isExportPreview = root.getAttribute('data-export-preview') === 'true';

      const ICON_SUN = '${ICON_SUN}';
      const ICON_MOON = '${ICON_MOON}';

      function updateToggleText(theme) {
        if (toggleBtn) {
          toggleBtn.innerHTML = theme === 'dark' ? ICON_SUN : ICON_MOON;
          toggleBtn.setAttribute('title', theme === 'dark' ? '${t('docToLight')}' : '${t('docToDark')}');
        }
      }

      function setTheme(theme) {
        root.setAttribute('data-theme', theme);
        if (!isExportPreview) {
          try { localStorage.setItem('single-html-theme', theme); } catch (e) {}
        }
        updateToggleText(theme);
      }

      let savedTheme = 'light';
      if (!isExportPreview) {
        try { savedTheme = localStorage.getItem('single-html-theme') || 'light'; } catch (e) {}
      }

      setTheme(savedTheme);

      if (toggleBtn) {
        toggleBtn.addEventListener('click', function() {
          const current = root.getAttribute('data-theme') || 'light';
          setTheme(current === 'dark' ? 'light' : 'dark');
        });
      }

      // 1.25. Save reading progress in this browser, namespaced to the source note.
      // file:// storage can be unavailable or browser-specific, so every access is guarded.
      if (!isExportPreview) {
        const progressKey = 'single-html-progress-${progressDocumentId}';
        const progressPrompt = document.getElementById('reading-progress-prompt');
        const resumeProgressButton = document.getElementById('reading-progress-resume');
        const startOverButton = document.getElementById('reading-progress-start-over');
        const progressStorageError = document.getElementById('reading-progress-storage-error');
        const progressStorageRetryButton = document.getElementById('reading-progress-storage-retry');
        const progressStorageCancelButton = document.getElementById('reading-progress-storage-cancel');
        let savedPosition = null;
        let pendingStorageRetry = null;
        let pendingStorageCancel = null;
        let progressSaveTimer = null;
        let readingPositionTrackingEnabled = false;

        function closeProgressStorageError() {
          pendingStorageRetry = null;
          pendingStorageCancel = null;
          if (progressStorageError && progressStorageError.open) progressStorageError.close();
        }

        function showProgressStorageError(retry, cancel) {
          pendingStorageRetry = retry;
          pendingStorageCancel = cancel;
          if (!progressStorageError || typeof progressStorageError.showModal !== 'function') {
            const onCancel = pendingStorageCancel;
            closeProgressStorageError();
            if (onCancel) onCancel();
            return;
          }
          if (progressStorageError.open) return;
          try {
            progressStorageError.showModal();
            progressStorageRetryButton.focus();
          } catch (e) {
            const onCancel = pendingStorageCancel;
            closeProgressStorageError();
            if (onCancel) onCancel();
          }
        }

        function runProgressStorageOperation(operation, onSuccess, onCancel) {
          function attempt() {
            let result;
            try {
              result = operation();
            } catch (e) {
              showProgressStorageError(attempt, onCancel);
              return;
            }
            closeProgressStorageError();
            if (onSuccess) onSuccess(result);
          }
          attempt();
        }

        progressStorageRetryButton.addEventListener('click', function() {
          if (pendingStorageRetry) pendingStorageRetry();
        });
        progressStorageCancelButton.addEventListener('click', function() {
          const onCancel = pendingStorageCancel;
          closeProgressStorageError();
          if (onCancel) onCancel();
        });
        progressStorageError.addEventListener('cancel', function(event) {
          event.preventDefault();
          const onCancel = pendingStorageCancel;
          closeProgressStorageError();
          if (onCancel) onCancel();
        });

        function readingPosition() {
          return Math.max(0, Math.round(window.scrollY || root.scrollTop || document.body.scrollTop || 0));
        }

        function saveReadingPosition(showError) {
          const position = readingPosition();
          const operation = function() {
            if (position <= 24) localStorage.removeItem(progressKey);
            else localStorage.setItem(progressKey, String(position));
          };
          if (showError === false) {
            try { operation(); } catch (e) {}
            return;
          }
          runProgressStorageOperation(operation, null, function() {});
        }

        function scheduleReadingPositionSave() {
          if (progressSaveTimer !== null) window.clearTimeout(progressSaveTimer);
          progressSaveTimer = window.setTimeout(function() {
            progressSaveTimer = null;
            saveReadingPosition(true);
          }, 300);
        }

        function enableReadingPositionSave() {
          if (readingPositionTrackingEnabled) return;
          readingPositionTrackingEnabled = true;
          window.addEventListener('scroll', scheduleReadingPositionSave, { passive: true });
          window.addEventListener('pagehide', function() {
            if (progressSaveTimer !== null) window.clearTimeout(progressSaveTimer);
            progressSaveTimer = null;
            saveReadingPosition(false);
          });
        }

        function continueFromTop() {
          if (progressPrompt && progressPrompt.open) progressPrompt.close();
          enableReadingPositionSave();
        }

        function startReadingFromTop() {
          runProgressStorageOperation(function() {
            localStorage.removeItem(progressKey);
          }, continueFromTop, continueFromTop);
        }

        function continueAfterProgressLoad(rawPosition) {
          const parsedPosition = Number(rawPosition);
          savedPosition = rawPosition !== null && Number.isFinite(parsedPosition) && parsedPosition > 24
            ? parsedPosition
            : null;

          if (savedPosition !== null && progressPrompt && typeof progressPrompt.showModal === 'function') {
            resumeProgressButton.addEventListener('click', function() {
              if (progressPrompt.open) progressPrompt.close();
              const maxPosition = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
              const targetPosition = Math.min(savedPosition, maxPosition);
              window.requestAnimationFrame(function() {
                window.scrollTo(0, targetPosition);
                enableReadingPositionSave();
              });
            });
            startOverButton.addEventListener('click', startReadingFromTop);
            progressPrompt.addEventListener('cancel', function(event) {
              event.preventDefault();
              startReadingFromTop();
            });
            try {
              progressPrompt.showModal();
              resumeProgressButton.focus();
            } catch (e) {
              enableReadingPositionSave();
            }
          } else {
            enableReadingPositionSave();
          }
        }

        runProgressStorageOperation(function() {
          return localStorage.getItem(progressKey);
        }, continueAfterProgressLoad, function() {
          savedPosition = null;
          enableReadingPositionSave();
        });
      }

      const outlineToggle = document.getElementById('outline-toggle');
      const outlineSidebar = document.getElementById('outline-sidebar');
      const outlineBackdrop = document.getElementById('outline-backdrop');
      const outlineList = document.getElementById('outline-list');
      const expandAllButton = document.getElementById('outline-expand-all');
      const closeOutlineButton = document.getElementById('outline-close');
      const markdownBody = document.querySelector('.markdown-body');

      if (outlineToggle && outlineSidebar && outlineBackdrop && outlineList && markdownBody) {
        const headings = Array.from(markdownBody.querySelectorAll('h1, h2, h3, h4, h5, h6'));
        if (headings.length) {
          root.classList.add('has-outline');

          const occupiedIds = new Set(Array.from(document.querySelectorAll('[id]')).map(function(el) { return el.id; }));
          const seenHeadingIds = new Set();
          headings.forEach(function(heading, index) {
            let id = heading.id;
            if (!id || seenHeadingIds.has(id)) {
              const base = id || 'single-html-heading-' + (index + 1);
              id = base;
              let suffix = 2;
              while (occupiedIds.has(id)) {
                id = base + '-' + suffix;
                suffix += 1;
              }
              heading.id = id;
            }
            occupiedIds.add(id);
            seenHeadingIds.add(id);
          });

          const roots = [];
          const headingStack = [];
          let headingHighlightTimeout = 0;
          headings.forEach(function(heading) {
            const item = { heading: heading, level: Number(heading.tagName.slice(1)), children: [] };
            while (headingStack.length && headingStack[headingStack.length - 1].level >= item.level) headingStack.pop();
            if (headingStack.length) headingStack[headingStack.length - 1].children.push(item);
            else roots.push(item);
            headingStack.push(item);
          });

          function renderOutlineItems(items, list) {
            items.forEach(function(item) {
              const li = document.createElement('li');
              li.className = 'outline-branch';
              const row = document.createElement('div');
              row.className = 'outline-item';
              const branchToggle = document.createElement('button');
              branchToggle.className = 'outline-branch-toggle';
              branchToggle.type = 'button';
              branchToggle.innerHTML = '${ICON_CHEVRON}';
              branchToggle.setAttribute('aria-label', '${t('docExpandSection')}');
              branchToggle.setAttribute('aria-expanded', 'false');
              branchToggle.disabled = item.children.length === 0;
              row.appendChild(branchToggle);

              const link = document.createElement('a');
              link.className = 'outline-link';
              link.href = '#' + item.heading.id;
              link.textContent = item.heading.textContent.trim() || item.heading.id;
              link.addEventListener('click', function(event) {
                event.preventDefault();
                const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                window.clearTimeout(headingHighlightTimeout);
                item.heading.classList.remove('outline-heading-highlight');
                void item.heading.offsetWidth;
                item.heading.classList.add('outline-heading-highlight');
                item.heading.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
                headingHighlightTimeout = window.setTimeout(function() { item.heading.classList.remove('outline-heading-highlight'); }, 1800);
                if (window.history && window.history.replaceState) window.history.replaceState(null, '', '#' + item.heading.id);
              });
              row.appendChild(link);
              li.appendChild(row);

              if (item.children.length) {
                const wrap = document.createElement('div');
                wrap.className = 'outline-children-wrap';
                const inner = document.createElement('div');
                inner.className = 'outline-children-inner';
                const childList = document.createElement('ol');
                childList.className = 'outline-children';
                childList.inert = true;
                renderOutlineItems(item.children, childList);
                inner.appendChild(childList);
                wrap.appendChild(inner);
                li.appendChild(wrap);
                branchToggle.addEventListener('click', function() {
                  const expanded = li.classList.toggle('is-expanded');
                  branchToggle.setAttribute('aria-expanded', String(expanded));
                  branchToggle.setAttribute('aria-label', expanded ? '${t('docCollapseSection')}' : '${t('docExpandSection')}');
                  childList.inert = !expanded;
                  updateExpandAllLabel();
                });
              }
              list.appendChild(li);
            });
          }

          renderOutlineItems(roots, outlineList);

          const branchItems = function() { return Array.from(outlineList.querySelectorAll('.outline-branch')).filter(function(li) { return li.querySelector(':scope > .outline-children-wrap'); }); };
          function updateExpandAllLabel() {
            const branches = branchItems();
            const allExpanded = branches.length > 0 && branches.every(function(li) { return li.classList.contains('is-expanded'); });
            const label = allExpanded ? '${t('docCollapseAll')}' : '${t('docExpandAll')}';
            expandAllButton.textContent = label;
            expandAllButton.setAttribute('aria-label', label);
            expandAllButton.title = label;
            expandAllButton.disabled = branches.length === 0;
          }

          updateExpandAllLabel();
          expandAllButton.addEventListener('click', function() {
            const branches = branchItems();
            const expand = !branches.length || !branches.every(function(li) { return li.classList.contains('is-expanded'); });
            branches.forEach(function(li) {
              const toggle = li.querySelector(':scope > .outline-item > .outline-branch-toggle');
              const childList = li.querySelector(':scope > .outline-children-wrap .outline-children');
              li.classList.toggle('is-expanded', expand);
              toggle.setAttribute('aria-expanded', String(expand));
              toggle.setAttribute('aria-label', expand ? '${t('docCollapseSection')}' : '${t('docExpandSection')}');
              childList.inert = !expand;
            });
            updateExpandAllLabel();
          });

          function setOutlineOpen(open, returnFocus) {
            outlineSidebar.classList.toggle('is-open', open);
            outlineBackdrop.classList.toggle('is-open', open);
            outlineSidebar.setAttribute('aria-hidden', String(!open));
            outlineSidebar.inert = !open;
            outlineToggle.setAttribute('aria-expanded', String(open));
            if (open) closeOutlineButton.focus();
            else if (returnFocus) outlineToggle.focus();
          }

          outlineToggle.addEventListener('click', function() {
            setOutlineOpen(outlineToggle.getAttribute('aria-expanded') !== 'true', false);
          });
          closeOutlineButton.addEventListener('click', function() { setOutlineOpen(false, true); });
          outlineBackdrop.addEventListener('click', function() { setOutlineOpen(false, true); });
          document.addEventListener('keydown', function(event) {
            if (outlineToggle.getAttribute('aria-expanded') !== 'true') return;
            if (event.key === 'Escape') {
              setOutlineOpen(false, true);
              return;
            }
            if (event.key === 'Tab') {
              const focusable = Array.from(outlineSidebar.querySelectorAll('button:not(:disabled), a[href]')).filter(function(el) { return !el.closest('[inert]'); });
              if (!focusable.length) {
                event.preventDefault();
                closeOutlineButton.focus();
                return;
              }
              const first = focusable[0];
              const last = focusable[focusable.length - 1];
              if (event.shiftKey && (document.activeElement === first || !outlineSidebar.contains(document.activeElement))) {
                event.preventDefault();
                last.focus();
              } else if (!event.shiftKey && (document.activeElement === last || !outlineSidebar.contains(document.activeElement))) {
                event.preventDefault();
                first.focus();
              }
            }
          });
        }
      }

      const diagramCandidates = Array.from(document.querySelectorAll('.markdown-body .pele-zoom'));
      diagramCandidates.forEach(function(control) { control.remove(); });

      const diagramViewer = document.createElement('div');
      diagramViewer.className = 'diagram-viewer';
      diagramViewer.setAttribute('role', 'dialog');
      diagramViewer.setAttribute('aria-modal', 'true');
      diagramViewer.setAttribute('aria-label', '${t('docMermaidDialog')}');
      diagramViewer.setAttribute('aria-hidden', 'true');
      diagramViewer.inert = true;

      const diagramPanel = document.createElement('div');
      diagramPanel.className = 'diagram-viewer-panel';
      const diagramHeader = document.createElement('div');
      diagramHeader.className = 'diagram-viewer-header';
      const diagramClose = document.createElement('button');
      diagramClose.className = 'diagram-viewer-close';
      diagramClose.type = 'button';
      diagramClose.textContent = '×';
      diagramClose.setAttribute('aria-label', '${t('docCloseMermaid')}');
      diagramClose.title = '${t('docCloseMermaid')}';
      diagramHeader.appendChild(diagramClose);

      const diagramViewport = document.createElement('div');
      diagramViewport.className = 'diagram-viewer-viewport';
      diagramViewport.tabIndex = 0;
      diagramViewport.setAttribute('role', 'region');
      diagramViewport.setAttribute('aria-label', '${t('docMermaidHelp')}');
      const diagramStage = document.createElement('div');
      diagramStage.className = 'diagram-viewer-stage';
      diagramViewport.appendChild(diagramStage);
      diagramPanel.appendChild(diagramHeader);
      diagramPanel.appendChild(diagramViewport);
      diagramViewer.appendChild(diagramPanel);
      document.body.appendChild(diagramViewer);

      let diagramOpener = null;
      let diagramSequence = 0;
      let diagramWidth = 0;
      let diagramHeight = 0;
      let fitScale = 1;
      let diagramScale = 1;
      let diagramX = 0;
      let diagramY = 0;
      let dragState = null;
      let pinchState = null;
      let lastTouchTap = null;
      const activePointers = new Map();
      const tapStarts = new Map();

      function setDiagramTransform(interacting) {
        diagramStage.classList.toggle('is-interacting', !!interacting);
        diagramStage.style.transform = 'translate(' + diagramX + 'px, ' + diagramY + 'px) scale(' + diagramScale + ')';
      }

      function fitDiagramToViewport() {
        if (!diagramWidth || !diagramHeight || !diagramViewport.clientWidth || !diagramViewport.clientHeight) return;
        fitScale = Math.min(diagramViewport.clientWidth / diagramWidth, diagramViewport.clientHeight / diagramHeight);
        diagramScale = fitScale;
        diagramX = (diagramViewport.clientWidth - diagramWidth * diagramScale) / 2;
        diagramY = (diagramViewport.clientHeight - diagramHeight * diagramScale) / 2;
        setDiagramTransform(true);
        window.requestAnimationFrame(function() { diagramStage.classList.remove('is-interacting'); });
      }

      function resetDiagramView() {
        if (!diagramWidth || !diagramHeight) return;
        fitScale = Math.min(diagramViewport.clientWidth / diagramWidth, diagramViewport.clientHeight / diagramHeight);
        diagramScale = fitScale;
        diagramX = (diagramViewport.clientWidth - diagramWidth * diagramScale) / 2;
        diagramY = (diagramViewport.clientHeight - diagramHeight * diagramScale) / 2;
        setDiagramTransform(false);
      }

      function cloneDiagramSvg(sourceSvg) {
        const clone = sourceSvg.cloneNode(true);
        const idMap = new Map();
        const nodes = [clone].concat(Array.from(clone.querySelectorAll('[id]')));
        nodes.forEach(function(node) {
          if (!node.id) return;
          const oldId = node.id;
          const newId = 'diagram-viewer-' + diagramSequence + '-' + oldId;
          diagramSequence += 1;
          idMap.set(oldId, newId);
          node.id = newId;
        });
        [clone].concat(Array.from(clone.querySelectorAll('*'))).forEach(function(node) {
          Array.from(node.attributes || []).forEach(function(attribute) {
            let value = attribute.value;
            value = value.replace(/url\(#([^)]+)\)/g, function(match, id) {
              return idMap.has(id) ? 'url(#' + idMap.get(id) + ')' : match;
            });
            if ((attribute.name === 'href' || attribute.name === 'xlink:href') && value.charAt(0) === '#' && idMap.has(value.slice(1))) {
              value = '#' + idMap.get(value.slice(1));
            }
            if (attribute.name === 'aria-labelledby' || attribute.name === 'aria-describedby') {
              value = value.split(/\s+/).map(function(id) { return idMap.get(id) || id; }).join(' ');
            }
            if (value !== attribute.value) {
              if (attribute.namespaceURI) node.setAttributeNS(attribute.namespaceURI, attribute.name, value);
              else node.setAttribute(attribute.name, value);
            }
          });
        });

        let box = null;
        try { box = sourceSvg.viewBox && sourceSvg.viewBox.baseVal; } catch (e) {}
        let width = box && box.width;
        let height = box && box.height;
        let minX = box && box.x;
        let minY = box && box.y;
        if (!(width > 0 && height > 0)) {
          try {
            const bounds = sourceSvg.getBBox();
            width = bounds.width;
            height = bounds.height;
            minX = bounds.x;
            minY = bounds.y;
          } catch (e) {}
        }
        if (!(width > 0 && height > 0)) {
          const rect = sourceSvg.getBoundingClientRect();
          width = rect.width;
          height = rect.height;
          minX = 0;
          minY = 0;
        }
        if (!(width > 0 && height > 0)) return null;
        if (!(box && box.width > 0 && box.height > 0)) clone.setAttribute('viewBox', minX + ' ' + minY + ' ' + width + ' ' + height);
        clone.setAttribute('width', String(width));
        clone.setAttribute('height', String(height));
        return { svg: clone, width: width, height: height };
      }

      function openDiagramViewer(svg, opener) {
        const result = cloneDiagramSvg(svg);
        if (!result) return;
        diagramOpener = opener;
        diagramWidth = result.width;
        diagramHeight = result.height;
        diagramStage.replaceChildren(result.svg);
        diagramViewer.classList.add('is-open');
        diagramViewer.setAttribute('aria-hidden', 'false');
        diagramViewer.inert = false;
        diagramClose.focus();
        window.requestAnimationFrame(fitDiagramToViewport);
      }

      function closeDiagramViewer() {
        if (!diagramViewer.classList.contains('is-open')) return;
        diagramViewer.classList.remove('is-open');
        diagramViewer.setAttribute('aria-hidden', 'true');
        diagramViewer.inert = true;
        activePointers.clear();
        tapStarts.clear();
        dragState = null;
        pinchState = null;
        diagramViewport.classList.remove('is-dragging');
        if (diagramOpener) diagramOpener.focus();
      }

      const svgElements = Array.from(markdownBody ? markdownBody.querySelectorAll('.mermaid svg, .block-language-mermaid svg, .mermaid-rendered svg, pre.language-mermaid svg') : []);
      const diagramCards = [];
      svgElements.forEach(function(svg) {
        let card = svg.closest('.mermaid, .mermaid-rendered, .block-language-mermaid, pre.language-mermaid');
        while (card && card.parentElement) {
          const outerCard = card.parentElement.closest('.mermaid, .mermaid-rendered, .block-language-mermaid, pre.language-mermaid');
          if (!outerCard || !markdownBody.contains(outerCard)) break;
          card = outerCard;
        }
        if (card && diagramCards.indexOf(card) === -1) diagramCards.push(card);
      });
      diagramCards.forEach(function(card) {
        let shell = card.parentElement && card.parentElement.classList.contains('mermaid-view-shell') ? card.parentElement : null;
        if (!shell) {
          shell = document.createElement('div');
          shell.className = 'mermaid-view-shell';
          card.parentNode.insertBefore(shell, card);
          shell.appendChild(card);
        }
        if (shell.querySelector('.mermaid-view-button')) return;
        const svg = card.querySelector('svg');
        if (!svg) return;
        const viewButton = document.createElement('button');
        viewButton.className = 'mermaid-view-button';
        viewButton.type = 'button';
        viewButton.innerHTML = '${ICON_EXPAND}';
        viewButton.setAttribute('aria-label', '${t('docOpenMermaid')}');
        viewButton.title = '${t('docOpenMermaid')}';
        viewButton.addEventListener('click', function() { openDiagramViewer(svg, viewButton); });
        shell.appendChild(viewButton);
      });

      diagramClose.addEventListener('click', closeDiagramViewer);
      diagramViewer.addEventListener('click', function(event) {
        if (event.target === diagramViewer) closeDiagramViewer();
      });
      document.addEventListener('keydown', function(event) {
        if (!diagramViewer.classList.contains('is-open')) return;
        if (event.key === 'Escape') {
          event.preventDefault();
          closeDiagramViewer();
        } else if (event.key === 'Tab') {
          event.preventDefault();
          if (document.activeElement === diagramClose) diagramViewport.focus();
          else diagramClose.focus();
        }
      });
      window.addEventListener('resize', function() {
        if (diagramViewer.classList.contains('is-open')) fitDiagramToViewport();
      });

      function zoomDiagramAt(nextScale, pointX, pointY) {
        const minScale = fitScale * 0.25;
        const maxScale = fitScale * 10;
        nextScale = Math.max(minScale, Math.min(maxScale, nextScale));
        const ratio = nextScale / diagramScale;
        diagramX = pointX - (pointX - diagramX) * ratio;
        diagramY = pointY - (pointY - diagramY) * ratio;
        diagramScale = nextScale;
        setDiagramTransform(false);
      }

      diagramViewport.addEventListener('wheel', function(event) {
        if (!diagramViewer.classList.contains('is-open')) return;
        event.preventDefault();
        const rect = diagramViewport.getBoundingClientRect();
        const pointX = event.clientX - rect.left;
        const pointY = event.clientY - rect.top;
        const deltaMultiplier = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rect.height : 1;
        zoomDiagramAt(diagramScale * Math.exp(-event.deltaY * deltaMultiplier * 0.0015), pointX, pointY);
      }, { passive: false });

      diagramViewport.addEventListener('pointerdown', function(event) {
        if (!diagramViewer.classList.contains('is-open')) return;
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        event.preventDefault();
        diagramViewport.setPointerCapture(event.pointerId);
        const point = { x: event.clientX, y: event.clientY, type: event.pointerType };
        activePointers.set(event.pointerId, point);
        tapStarts.set(event.pointerId, { x: point.x, y: point.y, time: Date.now(), type: point.type });
        diagramStage.classList.add('is-interacting');
        if (activePointers.size === 1) {
          diagramViewport.classList.add('is-dragging');
          dragState = { id: event.pointerId, clientX: point.x, clientY: point.y, x: diagramX, y: diagramY };
          pinchState = null;
        } else if (activePointers.size === 2) {
          diagramViewport.classList.remove('is-dragging');
          lastTouchTap = null;
          const pair = Array.from(activePointers.values());
          const rect = diagramViewport.getBoundingClientRect();
          const centerX = (pair[0].x + pair[1].x) / 2 - rect.left;
          const centerY = (pair[0].y + pair[1].y) / 2 - rect.top;
          const dx = pair[0].x - pair[1].x;
          const dy = pair[0].y - pair[1].y;
          pinchState = {
            distance: Math.max(1, Math.sqrt(dx * dx + dy * dy)),
            scale: diagramScale,
            x: diagramX,
            y: diagramY,
            centerX: centerX,
            centerY: centerY
          };
          dragState = null;
        }
      });

      diagramViewport.addEventListener('pointermove', function(event) {
        if (!activePointers.has(event.pointerId)) return;
        const point = activePointers.get(event.pointerId);
        point.x = event.clientX;
        point.y = event.clientY;
        if (activePointers.size >= 2 && pinchState) {
          const pair = Array.from(activePointers.values());
          const rect = diagramViewport.getBoundingClientRect();
          const centerX = (pair[0].x + pair[1].x) / 2 - rect.left;
          const centerY = (pair[0].y + pair[1].y) / 2 - rect.top;
          const dx = pair[0].x - pair[1].x;
          const dy = pair[0].y - pair[1].y;
          const distance = Math.max(1, Math.sqrt(dx * dx + dy * dy));
          const nextScale = Math.max(fitScale * 0.25, Math.min(fitScale * 10, pinchState.scale * distance / pinchState.distance));
          const ratio = nextScale / pinchState.scale;
          diagramX = centerX - (pinchState.centerX - pinchState.x) * ratio;
          diagramY = centerY - (pinchState.centerY - pinchState.y) * ratio;
          diagramScale = nextScale;
          setDiagramTransform(true);
        } else if (dragState && dragState.id === event.pointerId) {
          diagramX = dragState.x + event.clientX - dragState.clientX;
          diagramY = dragState.y + event.clientY - dragState.clientY;
          setDiagramTransform(true);
        }
      });

      function finishDiagramPointer(event) {
        if (!activePointers.has(event.pointerId)) return;
        const point = activePointers.get(event.pointerId);
        const start = tapStarts.get(event.pointerId);
        const wasTap = event.type !== 'pointercancel' && start && Math.hypot(point.x - start.x, point.y - start.y) < 12 && Date.now() - start.time < 350;
        activePointers.delete(event.pointerId);
        tapStarts.delete(event.pointerId);
        if (wasTap && start.type === 'touch') {
          const now = Date.now();
          if (lastTouchTap && now - lastTouchTap.time < 350 && Math.hypot(point.x - lastTouchTap.x, point.y - lastTouchTap.y) < 28) {
            resetDiagramView();
            lastTouchTap = null;
          } else lastTouchTap = { x: point.x, y: point.y, time: now };
        }
        if (activePointers.size === 1) {
          const remaining = Array.from(activePointers.entries())[0];
          const remainingPoint = remaining[1];
          dragState = { id: remaining[0], clientX: remainingPoint.x, clientY: remainingPoint.y, x: diagramX, y: diagramY };
          pinchState = null;
          diagramViewport.classList.add('is-dragging');
        } else {
          dragState = null;
          pinchState = null;
          diagramViewport.classList.remove('is-dragging');
          diagramStage.classList.remove('is-interacting');
        }
      }

      diagramViewport.addEventListener('pointerup', finishDiagramPointer);
      diagramViewport.addEventListener('pointercancel', finishDiagramPointer);
      diagramViewport.addEventListener('lostpointercapture', finishDiagramPointer);
      diagramViewport.addEventListener('dblclick', function(event) {
        event.preventDefault();
        resetDiagramView();
      });

      //

      const CLIPBOARD_TIMEOUT_MS = 3000;

      function selectNodeContents(el) {
        try {
          const sel = window.getSelection();
          const range = document.createRange();
          range.selectNodeContents(el);
          sel.removeAllRanges();
          sel.addRange(range);
          return sel;
        } catch (e) {
          console.warn('selectNodeContents failed:', e);
          return null;
        }
      }

      function copyViaHiddenField(text) {
        let ta = null;
        try {
          ta = document.createElement('textarea');
          ta.value = text;
          ta.readOnly = false;
          ta.contentEditable = 'true';
          ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px;';
          document.body.appendChild(ta);
          ta.focus();
          ta.select();
          ta.setSelectionRange(0, text.length);
          return document.execCommand('copy');
        } catch (e) {
          console.warn('hidden-field copy failed:', e);
          return false;
        } finally {
          if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
        }
      }

      function copyViaNodeSelection(el) {
        const sel = selectNodeContents(el);
        if (!sel) return false;
        try {
          const ok = document.execCommand('copy');
          if (ok) sel.removeAllRanges();
          return ok;
        } catch (e) {
          console.warn('node-selection copy failed:', e);
          return false;
        }
      }

      async function copyViaClipboardApi(text) {
        if (!navigator.clipboard) return false;
        try {
          const outcome = await Promise.race([
            navigator.clipboard.writeText(text).then(function() { return 'done'; }),
            new Promise(function(resolve) {
              setTimeout(function() { resolve('timeout'); }, CLIPBOARD_TIMEOUT_MS);
            })
          ]);
          if (outcome === 'done') return true;
          console.warn('clipboard.writeText did not settle within ' + CLIPBOARD_TIMEOUT_MS + 'ms');
        } catch (e) {
          console.warn('clipboard.writeText failed:', e);
        }
        return false;
      }

      async function copyText(text, codeEl) {
        if (copyViaHiddenField(text)) return true;
        if (codeEl && copyViaNodeSelection(codeEl)) return true;
        return copyViaClipboardApi(text);
      }

      document.querySelectorAll('.markdown-body pre').forEach(function(pre) {
        const codeEl = pre.querySelector('code');
        if (!codeEl) return;

        let btn = pre.querySelector('.copy-code-button');
        if (!btn) {
          btn = document.createElement('button');
          btn.className = 'copy-code-button';
          btn.innerHTML = '${ICON_COPY}';
          pre.appendChild(btn);
        }
        if (btn.dataset.copyBound) return;
        btn.dataset.copyBound = '1';
        btn.type = 'button';
        btn.setAttribute('aria-label', '${t('docCopyCode')}');

        btn.addEventListener('click', async function() {
          const origHtml = btn.innerHTML;
          const textToCopy = codeEl.innerText || codeEl.textContent || '';
          let label;
          if (!textToCopy) {
            label = '${t('docCopyEmpty')}';
          } else if (await copyText(textToCopy, codeEl)) {
            label = '${t('docCopied')}';
          } else if (selectNodeContents(codeEl)) {
            const touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
            label = touch ? '${t('docSelectedTouch')}' : '${t('docSelectedKeys')}';
          } else {
            label = '${t('docCopyFailed')}';
          }
          btn.textContent = label;
          setTimeout(function() { btn.innerHTML = origHtml; }, 2500);
        });
      });
    })();`;
  }

  escapeHtml(str) {
    if (str === null || str === undefined || str === '') return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}

module.exports = RegulusHtmlExportPlugin;
