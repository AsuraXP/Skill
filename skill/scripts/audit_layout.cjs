#!/usr/bin/env node
/**
 * Headless DOM Layout, Runtime Error, Font, Visual-Presence & Text-Density Auditor.
 * Uses Remotion's bundled Chromium + @remotion/bundler to inspect live rendered DOM rects
 * at early/mid/end frames of every beat BEFORE expensive full-video rendering:
 * 1. Runtime pageerror / WebGL / console error capture
 * 2. Non-empty visual content check (visible SVG shapes or Three.js canvas on every visual beat)
 * 3. Viewport safe-margin check (no visible text clipping outside [6..1914] x [6..1074])
 * 4. Text-on-text bounding-box collision check (intersection >= 4px in X & Y)
 * 5. Icon/LED/dot-on-text collision inside shared SVG <g> groups
 * 6. Micro-text legibility (< 13px), unloaded font check, slide text-density ceiling, & duplicate-caption check
 * 7. Saves deliverables/layout_audit.json; runtime errors fail strict mode, heuristic warnings are advisory
 */
const fs = require('fs');
const path = require('path');

const REPO_ROOT = path.resolve(__dirname, '..');
const LOCAL_TMP = path.join(REPO_ROOT, '.cache', 'tmp');
const LOCAL_XDG = path.join(REPO_ROOT, '.cache', 'xdg');
fs.mkdirSync(LOCAL_TMP, { recursive: true });
fs.mkdirSync(LOCAL_XDG, { recursive: true });
if (!process.env.TMPDIR) process.env.TMPDIR = LOCAL_TMP;
if (!process.env.TEMP) process.env.TEMP = LOCAL_TMP;
if (!process.env.TMP) process.env.TMP = LOCAL_TMP;
if (!process.env.XDG_CACHE_HOME) process.env.XDG_CACHE_HOME = LOCAL_XDG;

const { bundle } = require('@remotion/bundler');
const { openBrowser, selectComposition, RenderInternals } = require('@remotion/renderer');

const rendererDist = path.dirname(require.resolve('@remotion/renderer'));
const { setPropsAndEnv } = require(path.join(rendererDist, 'set-props-and-env'));
const { seekToFrame } = require(path.join(rendererDist, 'seek-to-frame'));

const normalizeText = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

async function main() {
  const rawArgs = process.argv.slice(2);
  const strict = rawArgs.includes('--strict');
  const failOnWarnings = rawArgs.includes('--fail-on-warnings');
  const posArgs = rawArgs.filter((a) => !a.startsWith('--'));
  const compId = posArgs[0] || 'MainVideo';
  const planPath = posArgs[1] || 'src/audio_plan.json';
  const prebuiltBundle = posArgs[2] || null;

  const plan = JSON.parse(fs.readFileSync(planPath, 'utf8'));
  const beats = plan.beats || [];

  const bundleUrl = prebuiltBundle
    ? path.resolve(prebuiltBundle)
    : await bundle({
        entryPoint: path.resolve('src/index.ts'),
        onProgress: () => {},
      });

  const serverRes = await RenderInternals.makeOrReuseServer(
    undefined,
    {
      webpackConfigOrServeUrl: bundleUrl,
      port: undefined,
      remotionRoot: process.cwd(),
      offthreadVideoThreads: 0,
      logLevel: 'error',
      indent: false,
      offthreadVideoCacheSizeInBytes: null,
      binariesDirectory: null,
      forceIPv4: false,
      sampleRate: 48000,
    },
    { onDownload: () => undefined }
  );

  const browser = await openBrowser('chrome-headless-shell', {
    chromiumOptions: { gl: 'swangle' },
  });

  const warnings = [];
  const inspected = [];
  const runtimeErrors = [];
  const seenWarnings = new Set();

  const addWarning = (msg) => {
    if (!seenWarnings.has(msg)) {
      seenWarnings.add(msg);
      warnings.push(msg);
    }
  };

  try {
    const composition = await selectComposition({
      serveUrl: serverRes.server.serveUrl,
      id: compId,
      chromiumOptions: { gl: 'swangle' },
    });

    const page = await browser.newPage({ context: () => null, logLevel: 'error' });
    page.on('pageerror', (err) => {
      runtimeErrors.push(`pageerror: ${err.message}`);
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const txt = msg.text();
        if (!txt.includes('favicon.ico')) {
          runtimeErrors.push(`console.error: ${txt}`);
        }
      }
    });

    await page.setViewport({
      width: composition.width,
      height: composition.height,
      deviceScaleFactor: 1,
    });

    await setPropsAndEnv({
      serializedInputPropsWithCustomSchema: JSON.stringify({}),
      envVariables: {},
      page,
      serveUrl: serverRes.server.serveUrl,
      initialFrame: 0,
      attempt: 1,
      timeoutInMilliseconds: 30000,
      proxyPort: null,
      retriesRemaining: 1,
      audioEnabled: false,
      videoEnabled: true,
      indent: false,
      logLevel: 'error',
      onServeUrlVisited: () => undefined,
      isMainTab: true,
      mediaCacheSizeInBytes: null,
      preferredEffectBackend: 'auto',
      initialMemoryAvailable: null,
      darkMode: false,
      sampleRate: 48000,
    });

    await page.evaluate(
      (id, dur, fps, h, w, dc, doName, dvif, dpf, dpp, dsr) => {
        window.remotion_setBundleMode({
          type: 'composition',
          compositionName: id,
          serializedResolvedPropsWithSchema: JSON.stringify({}),
          compositionDurationInFrames: dur,
          compositionFps: fps,
          compositionHeight: h,
          compositionWidth: w,
          compositionDefaultCodec: dc,
          compositionDefaultOutName: doName,
          compositionDefaultVideoImageFormat: dvif,
          compositionDefaultPixelFormat: dpf,
          compositionDefaultProResProfile: dpp,
          compositionDefaultSampleRate: dsr,
        });
      },
      composition.id,
      composition.durationInFrames,
      composition.fps,
      composition.height,
      composition.width,
      composition.defaultCodec,
      composition.defaultOutName,
      composition.defaultVideoImageFormat,
      composition.defaultPixelFormat,
      composition.defaultProResProfile,
      composition.defaultSampleRate
    );

    for (const b of beats) {
      const maxF = b.fromFrame + Math.max(0, b.durationFrames - 1);
      const sampleFrames = b.isCard
        ? [Math.max(b.fromFrame, Math.min(maxF, b.fromFrame + Math.max(0, b.durationFrames - 4)))]
        : [
            ...new Set([
              Math.min(maxF, b.fromFrame + Math.min(8, Math.floor(b.durationFrames / 4))),
              Math.min(maxF, b.fromFrame + Math.floor(b.durationFrames / 2)),
              Math.max(b.fromFrame, Math.min(maxF, b.fromFrame + Math.max(0, b.durationFrames - 5))),
            ]),
          ];

      const normBeatWords = normalizeText(b.words);
      const beatWordCount = normBeatWords ? normBeatWords.split(' ').length : 0;

      for (const frame of sampleFrames) {
        const errCountBefore = runtimeErrors.length;
        await seekToFrame({
          frame,
          videoEnabled: true,
          audioEnabled: false,
          page,
          composition: composition.id,
          timeoutInMilliseconds: 30000,
          indent: false,
          logLevel: 'error',
          attempt: 0,
        });
        await page.evaluate(() => document.fonts.ready);

        if (runtimeErrors.length > errCountBefore) {
          for (let ei = errCountBefore; ei < runtimeErrors.length; ei++) {
            addWarning(`[${b.id}] Runtime render error @ f=${frame}: ${runtimeErrors[ei].slice(0, 180)}`);
          }
        }

        const res = await page.evaluate(
          ({ isCard, normWords, wordCount }) => {
            const isVisible = (el) => {
              const st = getComputedStyle(el);
              if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) < 0.15) return false;
              let cur = el;
              while (cur && cur.nodeType === 1) {
                const cst = getComputedStyle(cur);
                if (parseFloat(cst.opacity) < 0.15 || cst.display === 'none') return false;
                cur = cur.parentElement;
              }
              return true;
            };

            const issues = [];
            const textBoxes = [];
            const fontFamiliesUsed = new Set();

            const pushText = (el, txt) => {
              if (!txt || !isVisible(el)) return;
              const r = el.getBoundingClientRect();
              if (r.width < 2 || r.height < 2) return;
              const st = getComputedStyle(el);
              const fSize = parseFloat(st.fontSize || '24');
              const primaryFont = (st.fontFamily || '').split(',')[0].replace(/['"]/g, '').trim();
              if (primaryFont) fontFamiliesUsed.add(primaryFont);
              if (fSize < 12.5 && txt.length >= 2) {
                issues.push(`Micro-text (${fSize.toFixed(1)}px < 13px) unreadable at 1080p: "${txt.slice(0, 32)}"`);
              }
              textBoxes.push({
                text: txt.slice(0, 42),
                fullText: txt,
                x: r.left,
                y: r.top,
                r: r.right,
                b: r.bottom,
                w: r.width,
                h: r.height,
              });
            };

            document.querySelectorAll('svg text').forEach((el) => pushText(el, el.textContent.trim()));
            document.querySelectorAll('div, span, p, h1, h2, h3, li').forEach((el) => {
              if (el.closest('svg')) return;
              const hasElChildren = Array.from(el.children).some((c) => c.tagName !== 'BR' && c.tagName !== 'SPAN');
              if (!hasElChildren && el.textContent.trim().length > 0 && el.innerText) {
                pushText(el, el.textContent.trim());
              }
            });

            const boxes = textBoxes.filter(
              (a, i) =>
                !textBoxes.some(
                  (b, j) =>
                    i !== j &&
                    b.text === a.text &&
                    Math.abs(b.x - a.x) < 2 &&
                    Math.abs(b.y - a.y) < 2 &&
                    j > i
                )
            );

            // Check loaded webfont availability for primary custom families
            const loadedFaces = new Set(
              Array.from(document.fonts)
                .filter((f) => f.status === 'loaded')
                .map((f) => f.family.replace(/['"]/g, '').trim())
            );
            const knownCustom = new Set([
              'Barlow Condensed',
              'EditorialSerif',
              'TechMono',
              'Patrick Hand',
              'Caveat',
              'Permanent Marker',
            ]);
            for (const ff of fontFamiliesUsed) {
              if (knownCustom.has(ff) && !loadedFaces.has(ff)) {
                issues.push(`Custom font '${ff}' failed to load in Chromium (document.fonts status !== loaded)`);
              }
            }

            for (const bx of boxes) {
              if (bx.x < 6 || bx.r > 1914 || bx.y < 6 || bx.b > 1074) {
                issues.push(
                  `Text clipped near viewport edge: "${bx.text}" [${Math.round(bx.x)},${Math.round(bx.y)}..${Math.round(bx.r)},${Math.round(bx.b)}]`
                );
              }
            }

            const totalChars = boxes.reduce((acc, bx) => acc + bx.text.length, 0);
            const totalArea = boxes.reduce((acc, bx) => acc + bx.w * bx.h, 0);
            const areaFrac = totalArea / (1920 * 1080);

            for (let i = 0; i < boxes.length; i++) {
              for (let j = i + 1; j < boxes.length; j++) {
                const A = boxes[i], B = boxes[j];
                const ox = Math.min(A.r, B.r) - Math.max(A.x, B.x);
                const oy = Math.min(A.b, B.b) - Math.max(A.y, B.y);
                if (ox >= 4 && oy >= 4) {
                  issues.push(`Text overlap (${Math.round(ox)}x${Math.round(oy)}px): "${A.text}" vs "${B.text}"`);
                }
              }
            }

            document.querySelectorAll('svg g').forEach((g) => {
              if (!isVisible(g)) return;
              const directTexts = Array.from(g.children).filter(
                (c) => c.tagName.toLowerCase() === 'text' && isVisible(c)
              );
              const directDots = Array.from(g.children).filter(
                (c) => c.tagName.toLowerCase() === 'circle' && isVisible(c)
              );
              for (const t of directTexts) {
                const tr = t.getBoundingClientRect();
                for (const d of directDots) {
                  const dr = d.getBoundingClientRect();
                  if (dr.width > 40 || dr.width < 4) continue;
                  const ox = Math.min(tr.right, dr.right) - Math.max(tr.left, dr.left);
                  const oy = Math.min(tr.bottom, dr.bottom) - Math.max(tr.top, dr.top);
                  if (ox > 1 && oy > 1) {
                    issues.push(`Badge circle touches label "${t.textContent.trim().slice(0, 32)}"`);
                  }
                }
              }
            });

            // Visual geometry presence check (catch blank black/crashed renders before full render!)
            const visibleSvgShapes = Array.from(
              document.querySelectorAll('svg path, svg rect, svg circle, svg ellipse, svg polygon, svg polyline, svg line')
            ).filter((el) => isVisible(el)).length;
            const visibleCanvases = Array.from(document.querySelectorAll('canvas')).filter((cv) => {
              const r = cv.getBoundingClientRect();
              return isVisible(cv) && r.width > 120 && r.height > 120;
            }).length;

            if (isCard) {
              if (boxes.length === 0) {
                issues.push('BlackTextCard rendered 0 visible text characters near end of beat');
              }
            } else {
              if (visibleSvgShapes < 4 && visibleCanvases === 0) {
                issues.push(
                  `Blank or broken visual render (${visibleSvgShapes} visible SVG shapes, ${visibleCanvases} canvases) — component may have crashed or hidden at opacity 0`
                );
              }
              if (wordCount >= 4 && normWords) {
                const combinedNorm = boxes
                  .map((bx) => bx.fullText.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim())
                  .join(' ');
                if (combinedNorm.includes(normWords)) {
                  issues.push('Duplicate spoken narration caption rendered on visual beat — deliverables/subtitles.srt handles subtitles');
                }
              }
            }

            return {
              count: boxes.length,
              totalChars,
              areaFrac,
              visibleSvgShapes,
              visibleCanvases,
              issues,
            };
          },
          { isCard: Boolean(b.isCard), normWords: normBeatWords, wordCount: beatWordCount }
        );

        if (!b.isCard && !b.allowDenseText && (res.totalChars > 520 || res.areaFrac > 0.22)) {
          res.issues.push(
            `Slide-heavy on-screen text density (${res.totalChars} chars, ${(res.areaFrac * 100).toFixed(1)}% screen area) — keep visual beats crisp instead of text walls`
          );
        }

        inspected.push({
          beatId: b.id,
          frame,
          textCount: res.count,
          totalChars: res.totalChars,
          textAreaPct: Number((res.areaFrac * 100).toFixed(2)),
          visibleSvgShapes: res.visibleSvgShapes,
          visibleCanvases: res.visibleCanvases,
          issueCount: res.issues.length,
        });
        for (const msg of res.issues) {
          addWarning(`[${b.id}] ${msg}`);
        }
      }
    }
  } finally {
    await browser.close({ silent: true });
    await serverRes.cleanupServer(true);
  }

  fs.mkdirSync('deliverables', { recursive: true });
  fs.writeFileSync(
    'deliverables/layout_audit.json',
    JSON.stringify({ inspected, runtimeErrors, warnings }, null, 2)
  );
  console.log(`DOM Layout Audit | checked ${inspected.length} frames | runtimeErrors=${runtimeErrors.length} | advisoryWarnings=${warnings.length}`);
  for (const e of runtimeErrors) console.error(`  RUNTIME ERROR: ${e}`);
  for (const w of warnings) console.log(`  LAYOUT NOTE (advisory): ${w}`);
  if (strict && runtimeErrors.length > 0) {
    console.error(`STRICT LAYOUT AUDIT FAILED: ${runtimeErrors.length} runtime error(s)!`);
    process.exit(1);
  }
  if (failOnWarnings && warnings.length > 0) {
    console.error(`Warning-failure mode enabled: ${warnings.length} heuristic warning(s).`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
