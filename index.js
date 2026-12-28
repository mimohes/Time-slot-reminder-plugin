import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';

export const inject = ['connection'];

const PRICING_URL = 'https://api-docs.deepseek.com/zh-cn/quick_start/pricing.md';
const HOLIDAY_URLS = (year) => [
  `https://raw.githubusercontent.com/NateScarlet/holiday-cn/master/${year}.json`,
  `https://cdn.jsdelivr.net/gh/NateScarlet/holiday-cn@master/${year}.json`,
];
const DEFAULT_RANGES = [[540, 720], [840, 1080]];
const RULE_FRESH_MS = 6 * 60 * 60 * 1000;
const HOLIDAY_FRESH_MS = 12 * 60 * 60 * 1000;
const CHECK_COOLDOWN_MS = 2 * 60 * 1000;
const MISSED_GRACE_MS = 5 * 60 * 1000;
const PROMPT_TIMEOUT_MS = 30 * 1000;
const MAX_TEXT_LENGTH = 100_000;
const STATUSES = new Set(['scheduled', 'sending', 'sent', 'failed', 'cancelled', 'missed']);
const TERMINAL = new Set(['sent', 'failed', 'cancelled', 'missed']);
const TIME_ZONE = 'Asia/Shanghai';
const BEIJING_OFFSET_MS = 8 * 60 * 60 * 1000;
const profile = (process.env.DSH_PROFILE || 'default').replace(/[^a-zA-Z0-9._-]+/g, '_');
const dataDirectory = process.env.DSH_TIME_GUARD_DIR
  ? path.resolve(process.env.DSH_TIME_GUARD_DIR)
  : path.join(process.env.DSH_HOME || path.join(homedir(), '.dsh'), 'time-guard');
const stateFile = path.join(dataDirectory, `${profile}.json`);

const HOLIDAY_RANGES = {
  2026: [
    ['01-01', '01-03', '元旦'],
    ['02-15', '02-23', '春节'],
    ['04-04', '04-06', '清明节'],
    ['05-01', '05-05', '劳动节'],
    ['06-19', '06-21', '端午节'],
    ['09-25', '09-27', '中秋节'],
    ['10-01', '10-07', '国庆节'],
  ],
  2027: [
    ['01-01', '01-03', '元旦'],
    ['02-05', '02-13', '春节'],
    ['04-03', '04-05', '清明节'],
    ['05-01', '05-05', '劳动节'],
    ['06-09', '06-09', '端午节'],
    ['09-15', '09-15', '中秋节'],
    ['10-01', '10-07', '国庆节'],
  ],
};

function expandHolidayRanges(year, ranges) {
  const days = {};
  for (const [start, end, name] of ranges) {
    const [startMonth, startDay] = start.split('-').map(Number);
    const [endMonth, endDay] = end.split('-').map(Number);
    let current = Date.UTC(year, startMonth - 1, startDay);
    const last = Date.UTC(year, endMonth - 1, endDay);
    while (current <= last) {
      days[new Date(current).toISOString().slice(0, 10)] = name;
      current += 24 * 60 * 60 * 1000;
    }
  }
  return days;
}

const BUNDLED_HOLIDAYS = Object.fromEntries(
  Object.entries(HOLIDAY_RANGES).map(([year, ranges]) => [year, expandHolidayRanges(Number(year), ranges)]),
);

function pad2(value) {
  return String(value).padStart(2, '0');
}

export function beijingParts(ms) {
  const date = new Date(ms + BEIJING_OFFSET_MS);
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  const hour = date.getUTCHours();
  const minute = date.getUTCMinutes();
  const weekday = date.getUTCDay() === 0 ? 7 : date.getUTCDay();
  return {
    year,
    month,
    day,
    hour,
    minute,
    second: date.getUTCSeconds(),
    weekday,
    date: `${year}-${pad2(month)}-${pad2(day)}`,
    time: `${pad2(hour)}:${pad2(minute)}`,
    minutes: hour * 60 + minute,
  };
}

export function parseOfficialRule(markdown) {
  const flat = String(markdown).replace(/\s+/g, ' ');
  const sentence = flat.split('。').find((part) => (
    part.includes('北京时间') && part.includes('周一至周五') && part.includes('高峰时段') && part.includes('空闲时段')
  ));
  if (sentence === undefined) return null;
  const ranges = [];
  for (const match of sentence.matchAll(/(\d{1,2})\s*[:：]\s*(\d{2})\s*[-~～—–至]\s*(\d{1,2})\s*[:：]\s*(\d{2})/g)) {
    const start = Number(match[1]) * 60 + Number(match[2]);
    const end = Number(match[3]) * 60 + Number(match[4]);
    if (Number.isFinite(start) && Number.isFinite(end) && end > start && end <= 1440 && start >= 0) ranges.push([start, end]);
  }
  return ranges.length > 0 ? ranges : null;
}

export function computeTimeStatus(now, ranges, holidays) {
  const parts = beijingParts(now);
  const holidayName = holidays[parts.date] || null;
  const isPeakAt = (at) => {
    const p = beijingParts(at);
    return p.weekday <= 5 && !holidays[p.date] && ranges.some(([start, end]) => p.minutes >= start && p.minutes < end);
  };
  const isPeak = parts.weekday <= 5 && holidayName === null
    && ranges.some(([start, end]) => parts.minutes >= start && parts.minutes < end);
  const start = Math.floor(now / 60_000) * 60_000 + 60_000;
  let nextTransition = null;
  for (let index = 0; index < 20 * 24 * 60; index += 1) {
    const at = start + index * 60_000;
    const nextIsPeak = isPeakAt(at);
    if (nextIsPeak !== isPeak) {
      nextTransition = { at, isPeak: nextIsPeak };
      break;
    }
  }
  return { now, isPeak, beijing: parts, holidayName, nextTransition };
}

function normalizePath(value) {
  let normalized = String(value).replace(/[\\/]+$/, '');
  if (process.platform === 'win32') normalized = normalized.toLowerCase();
  return normalized;
}

function describeError(error) {
  if (error && typeof error === 'object') {
    const code = typeof error.code === 'string' && error.code !== '' && !/^(ERR_|ABORT_)/.test(error.code)
      ? `（${error.code}）`
      : '';
    if (typeof error.message === 'string' && error.message !== '') return `${error.message}${code}`;
  }
  return String(error);
}

function normalizeState(raw) {
  const rawJobs = Array.isArray(raw?.jobs) ? raw.jobs : [];
  const jobs = [];
  for (const candidate of rawJobs) {
    if (!candidate || typeof candidate !== 'object') continue;
    if (typeof candidate.id !== 'string' || typeof candidate.sessionId !== 'string') continue;
    if (typeof candidate.text !== 'string' || !Number.isFinite(candidate.deliverAt)) continue;
    if (!STATUSES.has(candidate.status)) continue;
    jobs.push({ ...candidate });
  }
  return {
    version: 1,
    settings: { scheduleEnabled: raw?.settings?.scheduleEnabled !== false },
    jobs,
  };
}

function json(status, payload, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extraHeaders },
  });
}

class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function invalid(message) {
  return new HttpError(400, 'invalid_request', message);
}

async function readBody(request) {
  try {
    const body = await request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('body');
    return body;
  } catch {
    throw invalid('请求体必须是 JSON 对象');
  }
}

function optionalString(value, maxLength, field) {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string' || value.length > maxLength) throw invalid(`${field} 格式不正确`);
  return value;
}

function readModel(value) {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'object' || Array.isArray(value)) throw invalid('model 格式不正确');
  if (typeof value.provider !== 'string' || value.provider === '' || value.provider.length > 200) throw invalid('model.provider 格式不正确');
  if (typeof value.model !== 'string' || value.model === '' || value.model.length > 300) throw invalid('model.model 格式不正确');
  return {
    provider: value.provider,
    model: value.model,
    ...(typeof value.reasoningEffort === 'string' && value.reasoningEffort !== ''
      ? { reasoningEffort: value.reasoningEffort }
      : {}),
  };
}

export function apply(ctx) {
  const connection = ctx.connection || ctx.get('connection');
  if (!connection || !connection.fetch) throw new Error('时间段提示插件需要连接服务');

  let state = normalizeState(null);
  let rule = { ranges: DEFAULT_RANGES.map((range) => [...range]) };
  let ruleFetchedAt = 0;
  let ruleCheckedAt = 0;
  let ruleError = null;
  let clockOffsetMs = 0;
  let clockSource = 'local';
  let networkIssue = null;
  let refreshing = null;
  let timer = null;
  let ticking = false;
  let disposed = false;
  let ready = Promise.resolve();
  let writes = Promise.resolve();
  const lifetime = new AbortController();
  const activeDeliveries = new Set();
  const holidayYears = {};
  for (const [year, days] of Object.entries(BUNDLED_HOLIDAYS)) {
    holidayYears[year] = { days: { ...days }, fetchedAt: 0, checkedAt: 0, url: null, error: null, bundled: true };
  }

  function holidaySourceOf(year) {
    const entry = holidayYears[year];
    if (!entry) return 'unavailable';
    if (entry.fetchedAt > 0) {
      return Date.now() - entry.fetchedAt < HOLIDAY_FRESH_MS ? 'online' : 'cache';
    }
    return entry.bundled ? 'bundled' : 'unavailable';
  }

  function ruleSourceNow() {
    if (ruleFetchedAt === 0) return 'bundled';
    return Date.now() - ruleFetchedAt < RULE_FRESH_MS ? 'online' : 'cache';
  }

  function allHolidays() {
    const merged = {};
    for (const entry of Object.values(holidayYears)) Object.assign(merged, entry.days);
    return merged;
  }

  function buildStatus() {
    const effectiveNow = Date.now() + clockOffsetMs;
    const parts = beijingParts(effectiveNow);
    const computed = computeTimeStatus(effectiveNow, rule.ranges, allHolidays());
    return {
      ...computed,
      timeZone: TIME_ZONE,
      ranges: rule.ranges.map((range) => [...range]),
      ruleSource: ruleSourceNow(),
      ruleFetchedAt,
      ruleError,
      holidaySource: holidaySourceOf(parts.year),
      holidayFetchedAt: holidayYears[parts.year]?.fetchedAt || 0,
      clockSource,
      clockOffsetMs,
      networkIssue,
      pricingUrl: PRICING_URL,
    };
  }

  function snapshot() {
    return {
      settings: { ...state.settings },
      jobs: state.jobs.map((job) => ({ ...job, ...(job.model ? { model: { ...job.model } } : {}) })),
      serverTime: Date.now(),
      dataFile: stateFile,
    };
  }

  async function fetchText(url, timeoutMs) {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(timeoutMs),
      headers: { 'user-agent': 'dsh-time-guard/1.0', accept: 'text/plain, application/json, */*' },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const date = response.headers.get('date');
    const text = await response.text();
    return { text, date };
  }

  function noteNetworkTime(dateHeader) {
    if (!dateHeader) return false;
    const remote = Date.parse(dateHeader);
    if (!Number.isFinite(remote)) return false;
    clockOffsetMs = remote - Date.now();
    clockSource = 'network';
    return true;
  }

  function trimJobs() {
    const finished = state.jobs.filter((job) => TERMINAL.has(job.status))
      .sort((left, right) => (right.sentAt || right.failedAt || right.cancelledAt || right.updatedAt || right.deliverAt) - (left.sentAt || left.failedAt || left.cancelledAt || left.updatedAt || left.deliverAt));
    if (finished.length <= 40) return;
    const keep = new Set(finished.slice(0, 40).map((job) => job.id));
    state.jobs = state.jobs.filter((job) => !TERMINAL.has(job.status) || keep.has(job.id));
  }

  function persist() {
    trimJobs();
    const text = JSON.stringify(state, null, 2);
    const operation = writes.catch(() => {}).then(async () => {
      await mkdir(dataDirectory, { recursive: true });
      const temporary = `${stateFile}.${process.pid}.tmp`;
      await writeFile(temporary, text, 'utf8');
      await rename(temporary, stateFile);
    });
    writes = operation;
    return operation;
  }

  async function loadState() {
    try {
      const raw = await readFile(stateFile, 'utf8');
      state = normalizeState(JSON.parse(raw));
    } catch (error) {
      if (error?.code === 'ENOENT') {
        state = normalizeState(null);
      } else {
        console.warn('[time-guard] state read failed; starting with an empty state:', describeError(error));
        try { await rename(stateFile, `${stateFile}.broken-${Date.now()}`); } catch {}
        state = normalizeState(null);
      }
    }
    let cancelled = false;
    if (!state.settings.scheduleEnabled) {
      for (const job of state.jobs) {
        if (job.status === 'scheduled' || job.status === 'sending') {
          job.status = 'cancelled';
          job.reason = 'disabled';
          job.cancelledAt = Date.now();
          job.updatedAt = job.cancelledAt;
          cancelled = true;
        }
      }
    }
    if (cancelled) await persist().catch(() => {});
  }

  async function refreshNetwork() {
    const now = Date.now();
    const currentYear = beijingParts(now + clockOffsetMs).year;
    const years = [currentYear, currentYear + 1];
    const ruleDue = ruleFetchedAt === 0
      ? (ruleCheckedAt === 0 || now - ruleCheckedAt >= CHECK_COOLDOWN_MS)
      : (now - ruleFetchedAt >= RULE_FRESH_MS && now - ruleCheckedAt >= CHECK_COOLDOWN_MS);
    const holidayDue = years.filter((year) => {
      const entry = holidayYears[year];
      if (entry?.fetchedAt > 0) {
        return now - entry.fetchedAt >= HOLIDAY_FRESH_MS && now - (entry.checkedAt || 0) >= CHECK_COOLDOWN_MS;
      }
      return !entry || now - (entry.checkedAt || 0) >= CHECK_COOLDOWN_MS;
    });
    if (!ruleDue && holidayDue.length === 0) return;

    const jobs = [];
    if (ruleDue) {
      jobs.push({
        kind: 'rule',
        run: async () => {
          const result = await fetchText(PRICING_URL, 7000);
          const ranges = parseOfficialRule(result.text);
          if (ranges === null) throw new Error('官方价格页未匹配到高峰时段规则');
          return { ranges, date: result.date };
        },
      });
    }
    for (const year of holidayDue) {
      jobs.push({
        kind: 'holiday',
        year,
        run: async () => {
          const attempts = HOLIDAY_URLS(year).map((url) => fetchText(url, 7000).then((result) => ({ ...result, url })));
          const result = await Promise.any(attempts);
          let parsed;
          try { parsed = JSON.parse(result.text); } catch { throw new Error('节假日数据不是 JSON'); }
          if (!Array.isArray(parsed.days)) throw new Error('节假日数据缺少 days');
          const days = {};
          for (const item of parsed.days) {
            if (item && item.isOffDay === true && typeof item.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.date)) {
              days[item.date] = typeof item.name === 'string' ? item.name : '节假日';
            }
          }
          return { days, date: result.date, url: result.url };
        },
      });
    }

    const completedAt = Date.now();
    try {
      const results = await Promise.allSettled(jobs.map((job) => job.run()));
      let gotNetworkTime = false;
      const issues = [];
      for (let index = 0; index < jobs.length; index += 1) {
        const job = jobs[index];
        const result = results[index];
        if (job.kind === 'rule') {
          ruleCheckedAt = completedAt;
          if (result.status === 'fulfilled') {
            rule = { ranges: result.value.ranges };
            ruleFetchedAt = Date.now();
            ruleError = null;
            if (noteNetworkTime(result.value.date)) gotNetworkTime = true;
          } else {
            ruleError = describeError(result.reason);
            issues.push(`价格规则：${ruleError}`);
          }
          continue;
        }
        const year = job.year;
        const prior = holidayYears[year];
        if (result.status === 'fulfilled') {
          holidayYears[year] = {
            days: result.value.days,
            fetchedAt: Date.now(),
            checkedAt: Date.now(),
            url: result.value.url,
            error: null,
            bundled: Boolean(BUNDLED_HOLIDAYS[year]),
          };
          if (noteNetworkTime(result.value.date)) gotNetworkTime = true;
        } else {
          const message = describeError(result.reason?.errors?.[0] ?? result.reason);
          holidayYears[year] = {
            days: prior?.days || { ...(BUNDLED_HOLIDAYS[year] || {}) },
            fetchedAt: prior?.fetchedAt || 0,
            checkedAt: Date.now(),
            url: prior?.url || null,
            error: message,
            bundled: Boolean(BUNDLED_HOLIDAYS[year]),
          };
          issues.push(`${year} 年节假日：${message}`);
        }
      }
      if (!gotNetworkTime) {
        clockOffsetMs = 0;
        clockSource = 'local';
      }
      networkIssue = issues.length > 0 ? issues.join('；') : null;
    } catch (error) {
      networkIssue = describeError(error);
    }
  }

  async function ensureFresh() {
    if (refreshing !== null) return refreshing;
    const run = refreshNetwork().catch((error) => {
      networkIssue = describeError(error);
    }).finally(() => {
      if (refreshing === run) refreshing = null;
    });
    refreshing = run;
    return run;
  }

  function armTimer() {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    if (disposed || !state.settings.scheduleEnabled) return;
    const pending = state.jobs.filter((job) => job.status === 'scheduled' || job.status === 'sending');
    if (pending.length === 0) return;
    const next = Math.min(...pending.map((job) => job.deliverAt));
    const delay = Math.max(0, Math.min(next - Date.now(), 2 ** 31 - 1));
    timer = setTimeout(() => {
      timer = null;
      void tick();
    }, delay);
    timer.unref?.();
  }

  async function deliverJob(job) {
    try {
      job.status = 'sending';
      job.attempts = (job.attempts || 0) + 1;
      job.requestId = job.requestId || randomUUID();
      job.updatedAt = Date.now();
      await persist();
      if (disposed) return;
      const sessionController = ctx.get('sessionController');
      if (!sessionController) throw new Error('当前实例没有会话发送服务');
      const resolved = await sessionController.resolveAgent(job.sessionId);
      if (disposed) return;
      if (resolved?.error) throw new Error(describeError(resolved.error));
      const agent = resolved?.agent;
      if (!agent) throw new Error('找不到目标对话');
      if (job.model && agent.model?.select) {
        agent.model.select({
          provider: job.model.provider,
          model: job.model.model,
          ...(job.model.reasoningEffort ? { reasoningEffort: job.model.reasoningEffort } : {}),
        });
      }
      if (job.permissionPreset && job.permissionPreset !== 'custom') {
        const permissionPresets = ctx.get('permissionPresets');
        if (!permissionPresets) throw new Error('当前实例没有权限预设服务');
        permissionPresets.set(agent.session, job.permissionPreset);
      }
      if (job.workspaceCwd) {
        const workingDirectory = ctx.get('workingDirectory');
        if (workingDirectory) {
          const current = workingDirectory.get(agent.session);
          if (typeof current === 'string' && current !== '' && normalizePath(current) !== normalizePath(job.workspaceCwd)) {
            throw new Error('目标对话的工作区已更改，已取消本次定时发送');
          }
        }
      }
      if (disposed) return;
      const signal = AbortSignal.any([lifetime.signal, AbortSignal.timeout(PROMPT_TIMEOUT_MS)]);
      await sessionController.prompt({
        requestId: job.requestId,
        sessionId: job.sessionId,
        mode: 'queue',
        content: [{ type: 'text', text: job.text }],
        clientTimeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || TIME_ZONE,
      }, signal);
      if (disposed) return;
      job.status = 'sent';
      job.sentAt = Date.now();
      job.updatedAt = job.sentAt;
      job.error = null;
      await persist().catch((persistError) => {
        console.error('[time-guard] failed to persist delivery success:', describeError(persistError));
      });
    } catch (error) {
      if (disposed || lifetime.signal.aborted) return;
      job.status = 'failed';
      job.failedAt = Date.now();
      job.updatedAt = job.failedAt;
      job.error = describeError(error);
      await persist().catch((persistError) => {
        console.error('[time-guard] failed to persist delivery failure:', describeError(persistError));
      });
    }
  }

  async function tick() {
    if (ticking || disposed) return;
    ticking = true;
    try {
      await ready;
      if (disposed || !state.settings.scheduleEnabled) return;
      const now = Date.now();
      const due = state.jobs
        .filter((job) => (job.status === 'scheduled' || job.status === 'sending') && job.deliverAt <= now)
        .sort((left, right) => left.deliverAt - right.deliverAt);
      for (const job of due) {
        if (disposed || !state.settings.scheduleEnabled) return;
        if (job.status === 'scheduled' && Date.now() - job.deliverAt > MISSED_GRACE_MS) {
          job.status = 'missed';
          job.reason = 'missed';
          job.updatedAt = Date.now();
          await persist();
          continue;
        }
        if (job.status === 'scheduled' || job.status === 'sending') {
          const delivery = deliverJob(job);
          activeDeliveries.add(delivery);
          try { await delivery; } finally { activeDeliveries.delete(delivery); }
        }
      }
    } catch (error) {
      console.error('[time-guard] scheduler tick failed:', describeError(error));
    } finally {
      ticking = false;
      if (!disposed) armTimer();
    }
  }

  function route(name, methods, handler) {
    const routePath = `/api/time-guard.${name}`;
    ctx.effect(() => connection.fetch.register({
      path: routePath,
      methods,
      requestBody: 'buffered',
      fetch: async (request) => {
        try {
          return await handler(request);
        } catch (error) {
          if (error instanceof HttpError) return json(error.status, { ok: false, error: { code: error.code, message: error.message } });
          console.error(`[time-guard] ${name} failed:`, describeError(error));
          return json(500, { ok: false, error: { code: 'internal_error', message: describeError(error) } });
        }
      },
    }), `time-guard: ${routePath}`);
  }

  route('bootstrap', ['GET'], async () => {
    await ready;
    void ensureFresh();
    return json(200, { ok: true, state: snapshot(), status: buildStatus() });
  });

  route('status', ['GET'], async () => {
    await ready;
    void ensureFresh();
    return json(200, { ok: true, status: buildStatus() });
  });

  route('settings', ['POST'], async (request) => {
    await ready;
    const body = await readBody(request);
    if (typeof body.scheduleEnabled !== 'boolean') throw invalid('scheduleEnabled 必须是布尔值');
    if (state.settings.scheduleEnabled !== body.scheduleEnabled) {
      state.settings.scheduleEnabled = body.scheduleEnabled;
      if (!body.scheduleEnabled) {
        const now = Date.now();
        for (const job of state.jobs) {
          if (job.status !== 'scheduled') continue;
          job.status = 'cancelled';
          job.reason = 'disabled';
          job.cancelledAt = now;
          job.updatedAt = now;
        }
      }
      await persist();
    }
    armTimer();
    return json(200, { ok: true, state: snapshot() });
  });

  route('schedule.create', ['POST'], async (request) => {
    await ready;
    if (!state.settings.scheduleEnabled) {
      throw new HttpError(409, 'scheduling_disabled', '定时发送已在设置中关闭');
    }
    const body = await readBody(request);
    if (typeof body.sessionId !== 'string' || body.sessionId.trim() === '' || body.sessionId.length > 256) throw invalid('sessionId 格式不正确');
    if (typeof body.text !== 'string' || body.text.trim() === '') throw invalid('发送内容不能为空');
    if (body.text.length > MAX_TEXT_LENGTH) throw invalid('发送内容过长');
    if (!Number.isSafeInteger(body.deliverAt) || body.deliverAt <= Date.now() + 1000) throw invalid('发送时间必须晚于当前时间');
    if (body.deliverAt > Date.now() + 366 * 24 * 60 * 60 * 1000) throw invalid('发送时间不能超过一年');
    const model = readModel(body.model);
    const now = Date.now();
    const job = {
      id: randomUUID(),
      sessionId: body.sessionId,
      sessionTitle: optionalString(body.sessionTitle, 300, 'sessionTitle') || '',
      text: body.text,
      workspaceCwd: optionalString(body.workspaceCwd, 4096, 'workspaceCwd'),
      model,
      permissionPreset: optionalString(body.permissionPreset, 200, 'permissionPreset'),
      permissionName: optionalString(body.permissionName, 300, 'permissionName'),
      deliverAt: body.deliverAt,
      createdAt: now,
      updatedAt: now,
      status: 'scheduled',
      requestId: randomUUID(),
      attempts: 0,
    };
    state.jobs.push(job);
    await persist();
    armTimer();
    return json(200, { ok: true, state: snapshot(), job: { ...job } });
  });

  route('schedule.cancel', ['POST'], async (request) => {
    await ready;
    const body = await readBody(request);
    if (typeof body.id !== 'string' || body.id === '') throw invalid('id 格式不正确');
    const job = state.jobs.find((candidate) => candidate.id === body.id);
    if (!job) throw new HttpError(404, 'not_found', '没有找到这条定时发送记录');
    if (job.status === 'sending') throw new HttpError(409, 'not_cancellable', '这条消息正在发送，无法取消');
    if (job.status === 'scheduled') {
      job.status = 'cancelled';
      job.reason = 'user';
      job.cancelledAt = Date.now();
      job.updatedAt = job.cancelledAt;
      await persist();
      armTimer();
    }
    return json(200, { ok: true, state: snapshot() });
  });

  route('schedule.clear-finished', ['POST'], async () => {
    await ready;
    const before = state.jobs.length;
    state.jobs = state.jobs.filter((job) => !TERMINAL.has(job.status));
    if (state.jobs.length !== before) await persist();
    armTimer();
    return json(200, { ok: true, state: snapshot() });
  });

  ready = loadState();
  ctx.effect(() => async () => {
    disposed = true;
    lifetime.abort();
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    await Promise.allSettled([...activeDeliveries]);
    await writes.catch(() => {});
  }, 'time-guard: scheduler lifetime');
  void ready.then(() => {
    if (disposed) return;
    void tick();
    void ensureFresh();
  });
}
