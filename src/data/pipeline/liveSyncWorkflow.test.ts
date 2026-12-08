/**
 * Live-only guards for the V1 promotion (the Testing repository has the producer instead, so this file is not part of Testing).
 * They pin what the production Live repository must keep: the single coordinated data consumer and no old refresh, a safe write switch, narrow
 * permissions, an observable rejection, a deploy tied to the data commit, Live's analytics tag, no Testing robots tag, the canonical link
 * (until the custom-domain rollout) and the Formspree contact endpoint.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { fillSiteUrls } from '../../build/siteUrl.ts';

const read = (p: string) => readFileSync(p, 'utf8');
const sync = read('.github/workflows/sync-snapshot.yml');
/** The text of one top-level job in sync-snapshot.yml. */
const job = (name: string): string => {
  const m = new RegExp(`\\n  ${name}:\\n([\\s\\S]*?)(?=\\n  [a-z][a-z-]*:\\n|\\n*$)`).exec(sync);
  expect(m, `job ${name}`).toBeTruthy();
  return m![1]!;
};
const LIVE = { GITHUB_REPOSITORY: 'jmaser54/fantasy-hockey-schedule-optimizer', BASE_PATH: '/fantasy-hockey-schedule-optimizer/' };
const TESTING = { GITHUB_REPOSITORY: 'jmaser54/fantasy-hockey-schedule-optimizer-testing', BASE_PATH: '/fantasy-hockey-schedule-optimizer-testing/' };

describe('Live has one data writer: the coordinated snapshot consumer', () => {
  it('the old refresh workflow and its producer commands are gone, and no workflow runs a producer', () => {
    expect(existsSync('.github/workflows/refresh-data.yml')).toBe(false);
    expect(existsSync('scripts/refresh-data.ts')).toBe(false);
    expect(existsSync('scripts/refresh-insights.ts')).toBe(false);
    const scripts = (JSON.parse(read('package.json')) as { scripts: Record<string, string> }).scripts;
    expect(Object.keys(scripts)).not.toContain('data:refresh');
    expect(Object.keys(scripts)).not.toContain('data:insights');
    for (const f of readdirSync('.github/workflows')) {
      const yml = read(join('.github/workflows', f));
      expect(yml, f).not.toMatch(/data:refresh|data:insights|scripts\/refresh-(data|insights)\.ts|notify-live|DATA_REPO_TOKEN/);
    }
  });
  it('runs on the schedule and by hand only (never on a push, which would write before anyone has looked)', () => {
    expect(sync).toMatch(/schedule:\s*\n(?:\s*#.*\n)*\s*- cron: '47 2,8,14,20 \* \* \*'/);
    expect(sync).toContain('workflow_dispatch:');
    expect(sync).not.toMatch(/\n  push:/);
    expect(sync).toContain('[ "$REF" = "$default" ]'); // only the default branch may run it
  });
  it('writes only while SYNC_APPLY is "true" and no dry run was requested (the expression must not yield an empty string as its true branch)', () => {
    expect(sync).toContain("DRY_RUN: ${{ (vars.SYNC_APPLY != 'true' || inputs.dry_run == true) && '1' || '' }}");
    expect(sync).not.toMatch(/&& '' \|\|/);
  });
  it('validates with the destination checkout by an absolute path and the approved revision from a repository variable', () => {
    expect(sync).toContain('scripts/sync-snapshot.ts');
    expect(sync).toContain('DEST_DIR: ${{ github.workspace }}');
    expect(sync).toContain('APPROVED_PIPELINE_REVISION: ${{ vars.APPROVED_PIPELINE_REVISION }}');
  });
  it('a rejected snapshot fails the run (nothing is applied; the failure is what makes it observable)', () => {
    const step = /- name: [^\n]*rejected[^\n]*\n\s+if: steps\.sync\.outputs\.result == 'rejected'\n\s+run: \|\n([\s\S]*?)(?=\n      - |\n\n)/.exec(job('sync'));
    expect(step, 'the fail-on-rejection step').toBeTruthy();
    expect(step![1]).toContain('exit 1');
    expect(job('sync').indexOf("result == 'rejected'")).toBeLessThan(job('sync').indexOf('Commit and push the snapshot'));
  });
});

describe('permissions, commit and deploy', () => {
  it('read-only by default; write access only on the sync job; pages access only on the deploy job', () => {
    expect(sync).toMatch(/\npermissions:\n  contents: read\n/);
    expect(job('sync')).toMatch(/permissions:\n      contents: write\n/);
    expect(job('sync')).not.toMatch(/pages: write|id-token/);
    const d = job('deploy');
    expect(d).toMatch(/contents: read/);
    expect(d).toMatch(/pages: write/);
    expect(d).toMatch(/id-token: write/);
    expect(d).not.toMatch(/contents: write/);
  });
  it('one sync at a time, never cancelling a running one', () => {
    expect(sync).toMatch(/concurrency:\n  group: sync-snapshot\n  cancel-in-progress: false/);
  });
  it('commits only the snapshot set, re-checks the data after the rebase, and never forces a push', () => {
    const s = job('sync');
    expect(s).toContain('git add -- public/data data/release.json');
    expect(s).toContain("grep -v -E '^(public/data/|data/release\\.json$)'");
    expect(s).toContain('git rebase "origin/$BRANCH"');
    expect(s.indexOf('scripts/check-data.ts', s.indexOf('git rebase'))).toBeGreaterThan(s.indexOf('git rebase'));
    expect(s.indexOf('git push')).toBeGreaterThan(s.indexOf('scripts/check-data.ts', s.indexOf('git rebase')));
    expect(s).not.toMatch(/--force|git push[^\n]* -f\b|\+HEAD/);
  });
  it('deploys through the existing Pages workflow, only after a data commit (or on request), and that workflow can be called', () => {
    const d = job('deploy');
    expect(d).toContain('needs: sync');
    expect(d).toContain("needs.sync.outputs.committed == 'true'");
    expect(d).toContain('inputs.force_deploy == true');
    expect(d).toContain('uses: ./.github/workflows/deploy-pages.yml');
    expect(read('.github/workflows/deploy-pages.yml')).toMatch(/\n  workflow_call:/);
  });
});

describe('Live production build invariants', () => {
  const html = read('index.html');
  it('keeps Live\'s analytics tag G-NYB64MVCVE and never the other ID', () => {
    expect(html.match(/G-NYB64MVCVE/g)).toHaveLength(2);
    expect(html).not.toContain('G-T0YYP0GJSY');
  });
  it('carries no robots tag and a canonical link for its own address; the robots tag exists only for a "-testing" repository', () => {
    expect(fillSiteUrls(html, LIVE)).not.toMatch(/name="robots"|noindex/);
    expect(fillSiteUrls(html, LIVE)).toContain('<link rel="canonical" href="https://jmaser54.github.io/fantasy-hockey-schedule-optimizer/" />');
    expect(fillSiteUrls(html, { ...LIVE, SITE_URL: 'https://playoffplanner.com/' })).toContain('<link rel="canonical" href="https://playoffplanner.com/" />');
    expect(fillSiteUrls(html, TESTING)).toContain('noindex, nofollow');
    expect(fillSiteUrls(html, LIVE)).toContain('property="og:url" content="https://jmaser54.github.io/fantasy-hockey-schedule-optimizer/"');
  });
  it('sends the contact form to Formspree and nowhere else (the old formsubmit.co address appears nowhere in the source)', () => {
    expect(read('src/contact.ts')).toContain('https://formspree.io/f/meakozrz');
    const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : /\.(ts|tsx)$/.test(e.name) && !/\.test\./.test(e.name) ? [join(d, e.name)] : []));
    for (const f of walk('src')) expect(read(f).toLowerCase(), f).not.toContain('formsubmit.co');
  });
});
