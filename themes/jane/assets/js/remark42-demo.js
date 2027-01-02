const root = document.getElementById('remark42-demo');
const controls = root.querySelector('.run-demo-controls');
const button = controls.querySelector('button');
const status = controls.querySelector('[role=status]');
const result = controls.nextElementSibling;
const out = result.querySelector('code');
const base = '/demo/remark42/';
const flags = ['--img-proxy', '--auth.email.host=mail.example.org'];
const versions = ['1.5.0', '1.20.0'];

const fetchBytes = async (name) => {
  const res = await fetch(base + name);
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}.`);
  return new Uint8Array(await res.arrayBuffer());
};

const script = (v) => `mkdir -p /tmp/${v} && cd /tmp/${v} && cp /r/${v} ./remark42 && chmod +x remark42
./remark42 server --secret=demo --url=http://127.0.0.1:8080 ${flags.join(' ')} >log 2>&1 &
end=$(($(date +%s)+45))
until wget -T 5 -qO ping http://127.0.0.1:8080/ping; do [ $(date +%s) -ge $end ] && break; sleep 0.25; done
grep 'is deprecated' log | sed 's/^[^[]*//; s/  */ /g'
[ -s ping ] || grep -E 'ERROR|FATAL|PANIC|^panic:|^fatal error:' log || tail -n 5 log
echo '$ wget -qO- http://127.0.0.1:8080/ping'
cat ping; echo
kill -9 $!; wait $! 2>/dev/null; true`;

const printOutput = (text) => {
  for (const part of text.split(/(--[\w.-]+)/)) {
    if (!part.startsWith('--')) {
      out.append(part);
      continue;
    }
    const option = document.createElement('span');
    option.textContent = part;
    out.append(option);
  }
};

async function run() {
  const started = performance.now();
  button.disabled = true;
  out.textContent = '';
  result.hidden = false;
  let vm;
  try {
    status.textContent = 'Downloading 23 MB…';
    const [{ createKernel, checkSupport }, ...bins] = await Promise.all([
      import(base + 'unkernel/web.mjs'),
      ...versions.map((v) => fetchBytes(`remark42-${v}`)),
    ]);
    status.textContent = 'Starting Linux…';
    const support = await checkSupport();
    if (!support.ok) throw new Error(support.problems.join(' ') || 'This browser cannot run it.');
    vm = await createKernel({
      memoryMiB: 512,
      mounts: { '/r': Object.fromEntries(versions.map((v, i) => [v, bins[i]])) },
    });
    for (const v of versions) {
      status.textContent = `Running remark42 v${v}…`;
      out.append(`${out.textContent ? '\n' : ''}$ remark42-${v} ${['server', ...flags].join(' \\\n  ')}\n`);
      const signal = AbortSignal.timeout(90000);
      const res = await vm.exec('sh', ['-c', script(v)], { signal }).catch((err) => {
        throw signal.aborted ? new Error(`remark42 v${v} did not finish in 90 seconds.`) : err;
      });
      printOutput(res.stdout);
      if (!res.stdout.includes('pong')) throw new Error(`remark42 v${v} did not answer the ping.`);
    }
    status.textContent = `Both versions answered the ping in ${((performance.now() - started) / 1000).toFixed(1)} s.`;
    button.textContent = 'Run again';
  } catch (err) {
    status.textContent = `Run failed. ${err.message}`;
    button.textContent = 'Try again';
  } finally {
    try {
      await vm?.stop();
    } finally {
      button.disabled = false;
    }
  }
}

if (typeof WebAssembly === 'object' && typeof WebAssembly.Suspending === 'function') {
  controls.hidden = false;
  button.addEventListener('click', run);
}
