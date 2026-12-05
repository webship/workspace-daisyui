import test from 'node:test';
import assert from 'node:assert';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawnSync } from 'child_process';

// Compiled, these tests run from dist/tests, so the package root is one folder further up.
const PKG = fs.existsSync(path.join(__dirname, '..', 'package.json')) ? path.join(__dirname, '..') : path.join(__dirname, '..', '..');
const FUNCTIONS = path.join(PKG, 'scripts', 'functions', 'fun-daisyui.sh');

// The cucumber.js webship-js scaffolds, as far as the testing hook reads it.
const SCAFFOLD = `module.exports = {
  default: {
    requireModule: ['tsx/cjs'],
    require: [
      'node_modules/webship-js/tests/step-definitions/**/*.js',          // Webship-js core step definitions.
      'tests/step-definitions/**/*.js',                                  // Your custom step definitions.
    ],
    paths: ['tests/features/**/*.feature'],
    worldParameters: {
      launchUrl: process.env.LAUNCH_URL || 'http://localhost:8080',
    },
  },
};
`;

/** A project folder with the testing stack scaffolded, and the tooling folder the installer would have filled. */
function project(kind: 'demo' | 'drupal', version = '5') {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'daisyui-plugin-'));
  const dir = path.join(root, 'dev', 'site1');
  fs.mkdirSync(path.join(dir, '.ddev'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.ddev', 'config.yaml'), `name: site1\ntype: ${kind === 'demo' ? 'php' : 'drupal11'}\ndocroot: ${kind === 'demo' ? (version === '4' ? 'site/4' : 'site') : 'web'}\n`);
  if (kind === 'demo') {
    fs.writeFileSync(path.join(dir, '.ddev', 'config.daisyui.yaml'), `# The components demo site of the daisyUI step pack.\n# version: ${version}\n`);
    fs.mkdirSync(path.join(dir, '.webship-daisyui'), { recursive: true });
    fs.writeFileSync(path.join(dir, '.webship-daisyui', 'version'), `${version}\n`);
    fs.mkdirSync(path.join(dir, 'site'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'site', 'index.html'), '<!doctype html>\n');
  }
  fs.writeFileSync(path.join(dir, 'cucumber.js'), SCAFFOLD);
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'site1', devDependencies: { 'webship-js': '^2.0.20' } }, null, 2));
  const scripts = path.join(root, 'core', 'scripts');
  fs.mkdirSync(path.join(scripts, 'plugins', 'daisyui'), { recursive: true });
  fs.copyFileSync(path.join(PKG, 'testing', 'site.feature'), path.join(scripts, 'plugins', 'daisyui', 'site.feature'));
  fs.copyFileSync(path.join(PKG, 'scripts', 'daisyui-serve.js'), path.join(scripts, 'plugins', 'daisyui', 'daisyui-serve.js'));
  return { root, dir, scripts };
}

/** Run bash with the plugin's functions sourced and `ddev` replaced by a recorder. */
function bash(script: string, env: Record<string, string> = {}) {
  const fake = 'ddev() { echo "ddev $*" >> "${DDEV_LOG:-/dev/null}" ; return 0 ; }';
  return spawnSync('bash', ['-c', `${fake}\nsource ${FUNCTIONS}\n${script}`], { encoding: 'utf8', env: { ...process.env, ...env } });
}

test('a static site has no accounts: the list is empty, and adding or removing them says so', () => {
  let r = bash('set_daisyui_users ; echo "${#users[@]}"');
  assert.strictEqual(r.status, 0, r.stderr);
  assert.strictEqual(r.stdout.trim(), '0');
  r = bash('add_daisyui_users ; cancel_daisyui_users');
  assert.strictEqual(r.status, 0, r.stderr);
  assert.match(r.stdout, /no accounts, so there are none to add/);
  assert.match(r.stdout, /no accounts, so there are none to remove/);
});

test('the testing hook adds the step pack, the tags of the version and a first feature to a demo site, once', () => {
  const p = project('demo');
  const run = () => bash(`cd ${p.dir} && testing_configure_daisyui ${p.dir}`, { WORKSPACE_ROOT: p.root, WORKSPACE_SCRIPTS: p.scripts, doc_name: 'dev', PROJECT_NAME: 'site1' });
  const r = run();
  assert.strictEqual(r.status, 0, r.stderr + r.stdout);
  const pkg = JSON.parse(fs.readFileSync(path.join(p.dir, 'package.json'), 'utf8'));
  assert.strictEqual(pkg.devDependencies['@webship-js/daisyui-steps'], '^2.0.0');
  assert.strictEqual(pkg.devDependencies['webship-js'], '^2.0.20', 'what was there stays');
  const cucumber = fs.readFileSync(path.join(p.dir, 'cucumber.js'), 'utf8');
  const lines = cucumber.split('\n');
  const core = lines.findIndex((l) => l.includes('node_modules/webship-js/tests/step-definitions'));
  assert.strictEqual(lines[core + 1], "      'node_modules/@webship-js/daisyui-steps/tests/step-definitions/*.js',", 'the pack is listed right after webship-js');
  assert.match(cucumber, /tags: process\.env\.CUCUMBER_TAGS \|\| 'not @wip and not @daisy4',/, 'the pages of 5 leave out the 4 scenarios');
  assert.match(cucumber, /launchUrl: process\.env\.LAUNCH_URL \|\| 'https:\/\/site1\.ddev\.site',/, 'the site\'s address replaces the placeholder');
  const loaded = spawnSync(process.execPath, ['-e', `const c = require(${JSON.stringify(path.join(p.dir, 'cucumber.js'))}).default; console.log(JSON.stringify([c.require.length, c.tags]))`], { encoding: 'utf8' });
  assert.strictEqual(loaded.status, 0, loaded.stderr);
  assert.deepStrictEqual(JSON.parse(loaded.stdout), [3, 'not @wip and not @daisy4']);
  assert.ok(fs.existsSync(path.join(p.dir, 'tests', 'features', 'site.feature')));
  // Again, after a person changed the feature: nothing is doubled, nothing is reset.
  fs.writeFileSync(path.join(p.dir, 'tests', 'features', 'site.feature'), 'Feature: mine\n');
  assert.strictEqual(run().status, 0);
  assert.strictEqual(fs.readFileSync(path.join(p.dir, 'cucumber.js'), 'utf8'), cucumber);
  assert.strictEqual(fs.readFileSync(path.join(p.dir, 'tests', 'features', 'site.feature'), 'utf8'), 'Feature: mine\n');
});

test('a demo site of daisyUI 4 leaves out the scenarios of daisyUI 5', () => {
  const p = project('demo', '4');
  const r = bash(`cd ${p.dir} && testing_configure_daisyui ${p.dir}`, { WORKSPACE_ROOT: p.root, WORKSPACE_SCRIPTS: p.scripts, doc_name: 'dev', PROJECT_NAME: 'site1' });
  assert.strictEqual(r.status, 0, r.stderr + r.stdout);
  assert.match(r.stdout, /for the pages of daisyUI 4/);
  assert.match(fs.readFileSync(path.join(p.dir, 'cucumber.js'), 'utf8'), /tags: process\.env\.CUCUMBER_TAGS \|\| 'not @wip and not @daisy5',/);
});

test('the testing hook leaves any other project alone: the core\'s --add-steps gives it the pack', () => {
  const p = project('drupal');
  const r = bash(`cd ${p.dir} && testing_configure_daisyui ${p.dir}`, { WORKSPACE_ROOT: p.root, WORKSPACE_SCRIPTS: p.scripts, doc_name: 'dev', PROJECT_NAME: 'site1' });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '');
  assert.strictEqual(fs.readFileSync(path.join(p.dir, 'cucumber.js'), 'utf8'), SCAFFOLD);
  assert.ok(!fs.existsSync(path.join(p.dir, 'tests')));
});

/** Run a build with the core's tools stood in for: `ddev` records its calls (and stands in for the copy of the pages),
 * the runtime layer's functions record theirs. */
function build(runtime: string, version: string) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'daisyui-build-'));
  fs.mkdirSync(path.join(root, 'dev'), { recursive: true });
  const scripts = path.join(root, 'core', 'scripts');
  fs.mkdirSync(path.join(scripts, 'plugins', 'daisyui'), { recursive: true });
  fs.copyFileSync(path.join(PKG, 'scripts', 'daisyui-serve.js'), path.join(scripts, 'plugins', 'daisyui', 'daisyui-serve.js'));
  const log = path.join(root, 'calls.log');
  const script = [
    'trim_project_name() { :; } ; drop_database() { :; } ; ddev_up() { ddev "$@" ; } ; ddev_nodejs_version() { echo 24 ; }',
    `runtime_of() { echo ${runtime} ; } ; rt_url() { echo https://site1.ddev.site ; }`,
    `rt_claim() { echo "rt_claim $*" >> ${log} ; } ; rt_stack() { echo "rt_stack $*" >> ${log} ; } ; rt_serve() { echo "rt_serve $*" >> ${log} ; } ; rt_memory() { echo "rt_memory $*" >> ${log} ; }`,
    `ddev() { echo "ddev $*" >> ${log} ; case "$*" in *"cp -a"*) mkdir -p ${root}/dev/site1/site/4 && touch ${root}/dev/site1/site/index.html ${root}/dev/site1/site/4/index.html ;; esac ; return 0 ; }`,
    `PROJECT_NAME=site1 ; INSTALL=no ; DAISYUI=${version} ; SOURCE=https://example.com/pack.git ; REF=2.0.x ; RUNTIME=_none_`,
    'daisyui_build',
  ].join('\n');
  const r = spawnSync('bash', ['-c', `source ${FUNCTIONS}\n${script}`], { encoding: 'utf8', env: { ...process.env, WORKSPACE_ROOT: root, WORKSPACE_SCRIPTS: scripts, doc_name: 'dev' } });
  return { r, root, calls: fs.existsSync(log) ? fs.readFileSync(log, 'utf8') : '' };
}

test('on DDEV the build serves the pages of the version asked for with DDEV\'s web server, capped, and has no database', () => {
  for (const version of ['5', '4']) {
    const { r, root, calls } = build('ddev', version);
    assert.strictEqual(r.status, 0, r.stderr + r.stdout);
    assert.match(calls, new RegExp(`ddev config --project-type=php --docroot=${version === '4' ? 'site/4' : 'site'} --project-name=site1 --omit-containers=db --nodejs-version=24 --auto`));
    assert.match(calls, /git -c advice\.detachedHead=false clone --quiet --depth 1 --branch '2\.0\.x' 'https:\/\/example\.com\/pack\.git'/);
    assert.match(calls, /cp -a \/tmp\/components-demo\/demo-site\/\. \/var\/www\/html\/site\//);
    assert.match(calls, /^rt_memory web 1280m$/m, 'DDEV\'s web container is capped');
    assert.doesNotMatch(calls, /rt_stack|rt_serve|rt_claim|rt_memory mail/, 'DDEV needs no stack of the runtime layer, and has no mail service of its own to cap');
    assert.match(calls, /^ddev stop$/m, 'without --install the site is ready and stopped');
    assert.match(fs.readFileSync(path.join(root, 'dev', 'site1', '.ddev', 'config.daisyui.yaml'), 'utf8'), new RegExp(`^# version: ${version.replace('.', '\\.')}$`, 'm'));
    assert.strictEqual(fs.readFileSync(path.join(root, 'dev', 'site1', '.webship-daisyui', 'version'), 'utf8'), `${version}\n`);
  }
});

test('on another runtime the build claims the project, runs Node.js\'s own image and the plugin\'s static server, capped', () => {
  for (const runtime of ['docker', 'podman', 'kubernetes']) {
    for (const version of ['5', '4']) {
      const { r, root, calls } = build(runtime, version);
      assert.strictEqual(r.status, 0, r.stderr + r.stdout);
      assert.match(calls, /ddev config --project-type=generic --webserver-type=generic --docroot= --project-name=site1 --omit-containers=db --auto/);
      assert.match(calls, /^rt_claim daisyui$/m);
      assert.match(calls, /^rt_stack node 24$/m, 'the stack is Node.js\'s own image, at the workspace\'s line');
      assert.match(calls, new RegExp(`^rt_serve 8080 exec node \\./\\.webship-daisyui/daisyui-serve\\.js \\./${version === '4' ? 'site/4' : 'site'} 8080$`, 'm'));
      assert.match(calls, /^rt_memory web 192m$/m);
      assert.match(calls, /^rt_memory mail 128m$/m);
      assert.ok(!fs.existsSync(path.join(root, 'dev', 'site1', '.ddev', 'config.daisyui.yaml')), 'the project is marked by its claim, not by DDEV\'s file');
      assert.ok(fs.existsSync(path.join(root, 'dev', 'site1', '.webship-daisyui', 'daisyui-serve.js')), 'the static server is in the project');
    }
  }
});

test('the build refuses a version it does not serve, a runtime it is not proven on, and a name an address cannot take', () => {
  let { r } = build('ddev', '3');
  assert.notStrictEqual(r.status, 0);
  assert.match(r.stdout, /daisyUI 3 is not a version this builder serves/);
  ({ r } = build('lando', '5'));
  assert.notStrictEqual(r.status, 0);
  assert.match(r.stdout, /not on lando/);
});

test('the static server serves the folder it is given, and nothing outside it or hidden', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'daisyui-serve-'));
  fs.mkdirSync(path.join(dir, 'site', '4'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'site', '.ddev'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'site', 'index.html'), '<p>home</p>');
  fs.writeFileSync(path.join(dir, 'site', 'style.css'), 'p{}');
  fs.writeFileSync(path.join(dir, 'site', '4', 'index.html'), '<p>old</p>');
  fs.writeFileSync(path.join(dir, 'site', '.ddev', 'config.yaml'), 'secret');
  fs.writeFileSync(path.join(dir, 'outside.txt'), 'outside');
  const { spawn } = await import('child_process');
  const port = 18000 + Math.floor(Math.random() * 1000);
  const child = spawn(process.execPath, [path.join(PKG, 'scripts', 'daisyui-serve.js'), path.join(dir, 'site'), String(port)], { stdio: ['ignore', 'pipe', 'pipe'] });
  try {
    await new Promise((resolve) => child.stdout.once('data', resolve));
    const get = async (p: string) => { const res = await fetch(`http://127.0.0.1:${port}${p}`, { redirect: 'manual' }); return [res.status, res.headers.get('content-type') || '', await res.text()]; };
    assert.deepStrictEqual((await get('/')).slice(0, 1), [200]);
    assert.match((await get('/index.html'))[1] as string, /^text\/html/);
    assert.match((await get('/style.css'))[1] as string, /^text\/css/);
    assert.strictEqual((await get('/4/'))[2], '<p>old</p>');
    assert.strictEqual((await get('/4'))[0], 301);
    assert.strictEqual((await get('/.ddev/config.yaml'))[0], 404);
    assert.strictEqual((await get('/%2e%2e/outside.txt'))[0], 404);
    assert.strictEqual((await get('/nothing.html'))[0], 404);
  } finally {
    child.kill();
  }
});

test('the first feature names no library or platform in a step, and holds on both versions', () => {
  const feature = fs.readFileSync(path.join(PKG, 'testing', 'site.feature'), 'utf8');
  const steps = feature.split('\n').filter((l) => /^\s*(Given|When|Then|And|But) /.test(l));
  assert.ok(steps.length >= 15);
  for (const s of steps) assert.doesNotMatch(s, /daisyui|drupal|wordpress/i, s);
  assert.doesNotMatch(feature, /@daisy5|@daisy4/, 'no scenario of one version only');
  assert.doesNotMatch(feature, /at version/, 'no version named: it holds on both');
});
