window.__ModuleLoader__.load({
  id: 'dsh-time-guard',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const NS = 'time-guard';
    const PANEL_ID = 'time-guard';
    const POLL_MS = 5000;
    const BEIJING_OFFSET_MS = 8 * 60 * 60 * 1000;
    const BUILTIN_RANGES = [[540, 720], [840, 1080]];

    const zh = {
      'nav.title': '定时发送',
      'settings.title': '时间段提示',
      'settings.subtitle': '管理高峰时段提示与定时发送。',
      'settings.enableTitle': '启用定时发送',
      'settings.enableDesc': '关闭后，尚未到期的定时任务会被取消；重新开启不会自动恢复。',
      'settings.enableNote': '高峰时段发送确认始终开启，不受这个开关影响。',
      'settings.updateFailed': '更新设置失败：{message}',
      'panel.title': '定时发送',
      'panel.subtitle': '把当前对话输入框里的草稿留到指定时间，再发送给 AI。',
      'panel.loading': '正在加载定时发送…',
      'panel.loadFailed': '无法读取定时发送数据：{message}',
      'panel.enabled': '已开启',
      'panel.disabled': '已关闭',
      'panel.noSession': '当前没有选中的对话。请先在左侧打开一个对话并输入消息。',
      'panel.subagent': '子对话暂不支持定时发送，请选择普通对话。',
      'panel.removed': '当前对话已不在会话列表中，无法创建定时发送。',
      'panel.attachments': '当前草稿带有附件。定时发送目前只支持文本，请先移除附件。',
      'panel.busyComposer': '当前对话正在发送消息或处理命令，请稍后再试。',
      'panel.draftEmpty': '当前对话的输入框是空的。先在输入框里输入要发送的内容，再回到这里。',
      'panel.draftPlaceholder': '在聊天框输入消息后，这里会显示草稿。',
      'panel.composeTitle': '安排一条消息',
      'panel.composeDesc': '读取当前输入框的草稿，并记录这条对话的工作区、模型和权限预设。',
      'panel.draftTitle': '当前输入框草稿',
      'panel.charCount': '{count} 字',
      'panel.capturedTitle': '将一并记录',
      'panel.sessionLabel': '对话',
      'panel.workspaceLabel': '工作区',
      'panel.modelLabel': '模型',
      'panel.permissionLabel': '权限',
      'panel.workspaceUnknown': '未读取到工作区',
      'panel.whenLabel': '发送时间（本机时间）',
      'panel.whenHint': '最早可以设置到下一分钟。DSH 需要保持运行。',
      'panel.schedule': '添加定时发送',
      'panel.scheduling': '正在添加…',
      'panel.created': '已添加定时发送。到点后会发送到所选对话。',
      'panel.createdKept': '已添加定时发送；输入框内容在此期间发生变化，已保留当前草稿。',
      'panel.cancelled': '已取消这条定时发送。',
      'panel.cleared': '已清除已结束的记录。',
      'panel.createFailed': '添加失败：{message}',
      'panel.timeInvalid': '请选择一个未来的发送时间。',
      'panel.timeTooFar': '发送时间不能超过一年。',
      'panel.queueTitle': '即将发送',
      'panel.historyTitle': '最近记录',
      'panel.queueEmpty': '还没有定时发送任务。输入草稿后，在这里设定时间即可。',
      'panel.clearHistory': '清除记录',
      'panel.clearing': '正在清除…',
      'panel.cancelFailed': '取消失败：{message}',
      'panel.clearFailed': '清除失败：{message}',
      'panel.offNotice': '定时发送已在设置中关闭。你可以在“设置 → 时间段提示”中重新开启。',
      'panel.textOnlyNote': '目前仅支持文字；@ 引用和引用文本会作为普通文字发送。',
      'action.cancel': '取消',
      'action.confirm': '是',
      'action.retry': '重试',
      'common.untitled': '未命名对话',
      'common.notRecorded': '未记录',
      'common.defaultModel': '默认模型',
      'common.beijing': '北京时间',
      'modal.title': '高峰时段提示',
      'modal.now': '现在是【{time}】',
      'modal.isPeak': '是高峰时段',
      'modal.confirm': '确定发送？',
      'modal.note': '高峰时段的价格更高。取消不会清空输入框里的草稿。',
      'status.title': '当前时间段',
      'status.loading': '正在获取时间段…',
      'status.peak': '高峰时段',
      'status.offpeak': '空闲时段',
      'status.now': '{date} {time} {weekday}',
      'status.nextPeak': '下一次进入高峰时段：{relative}（{time}）',
      'status.nextFree': '进入空闲时段：{relative}（{time}）',
      'status.official': '高峰时段：北京时间周一至周五 09:00–12:00、14:00–18:00；其余时段为半价空闲时段，周末及中国法定节假日全天空闲。',
      'status.holidayToday': '今天是中国法定节假日：{name}。',
      'status.rule.online': '规则：官方价格页（已联网）',
      'status.rule.cache': '规则：官方价格页（缓存）',
      'status.rule.bundled': '规则：内置官方规则快照',
      'status.clock.network': '时间：网络校准',
      'status.clock.local': '时间：本机时钟',
      'status.fallback': '部分联网数据获取失败，已改用可用缓存或本机时钟。',
      'weekday.1': '周一',
      'weekday.2': '周二',
      'weekday.3': '周三',
      'weekday.4': '周四',
      'weekday.5': '周五',
      'weekday.6': '周六',
      'weekday.7': '周日',
      'time.soon': '即将',
      'time.underMinute': '不到 1 分钟',
      'time.minutes': '{n} 分钟后',
      'time.hours': '{h} 小时后',
      'time.hoursMinutes': '{h} 小时 {m} 分钟后',
      'time.days': '{d} 天后',
      'time.daysHours': '{d} 天 {h} 小时后',
      'job.status.scheduled': '等待发送',
      'job.status.sending': '发送中',
      'job.status.sent': '已发送',
      'job.status.failed': '发送失败',
      'job.status.cancelled': '已取消',
      'job.status.disabled': '已取消（功能关闭）',
      'job.status.missed': '已错过',
      'job.remaining': '{time}',
      'job.sentAt': '发送于 {time}',
      'job.failedAt': '失败于 {time}',
      'job.cancelledAt': '取消于 {time}',
      'job.error': '失败原因：{message}',
      'job.missedNote': '应用在预定时间没有运行。超过补发时限后，这条消息不会自动发送。',
      'job.cancelAria': '取消 {time} 发给 {title} 的定时发送',
    };

    const en = {
      'nav.title': 'Scheduled send',
      'settings.title': 'Time-window guard',
      'settings.subtitle': 'Manage peak-time warnings and scheduled sends.',
      'settings.enableTitle': 'Enable scheduled send',
      'settings.enableDesc': 'When turned off, pending scheduled sends are cancelled. Turning it back on does not restore them.',
      'settings.enableNote': 'The peak-time send confirmation always stays on and is not affected by this switch.',
      'settings.updateFailed': 'Could not update settings: {message}',
      'panel.title': 'Scheduled send',
      'panel.subtitle': 'Keep the draft in the current composer and send it to the AI at a chosen time.',
      'panel.loading': 'Loading scheduled send…',
      'panel.loadFailed': 'Could not load scheduled send data: {message}',
      'panel.enabled': 'On',
      'panel.disabled': 'Off',
      'panel.noSession': 'No conversation is selected. Open one in the sidebar and type a message first.',
      'panel.subagent': 'Scheduled send is not available for subagent conversations. Choose an ordinary conversation.',
      'panel.removed': 'The current conversation is no longer listed, so a scheduled send cannot be created.',
      'panel.attachments': 'The draft has attachments. Scheduled send currently supports text only, so remove them first.',
      'panel.busyComposer': 'This conversation is sending or handling a command. Try again shortly.',
      'panel.draftEmpty': 'The current composer is empty. Type the message there, then come back here.',
      'panel.draftPlaceholder': 'Type a message in the chat composer to see the draft here.',
      'panel.composeTitle': 'Schedule a message',
      'panel.composeDesc': 'Reads the current composer draft and captures this conversation’s workspace, model, and permission preset.',
      'panel.draftTitle': 'Draft in the current composer',
      'panel.charCount': '{count} characters',
      'panel.capturedTitle': 'Also captured',
      'panel.sessionLabel': 'Conversation',
      'panel.workspaceLabel': 'Workspace',
      'panel.modelLabel': 'Model',
      'panel.permissionLabel': 'Permissions',
      'panel.workspaceUnknown': 'Workspace unavailable',
      'panel.whenLabel': 'Send time (local time)',
      'panel.whenHint': 'The earliest time is the next minute. DSH must stay running.',
      'panel.schedule': 'Schedule send',
      'panel.scheduling': 'Scheduling…',
      'panel.created': 'Scheduled. It will be sent to the chosen conversation at the selected time.',
      'panel.createdKept': 'Scheduled. The draft changed meanwhile, so the current draft was kept.',
      'panel.cancelled': 'The scheduled send was cancelled.',
      'panel.cleared': 'Finished records were cleared.',
      'panel.createFailed': 'Could not schedule: {message}',
      'panel.timeInvalid': 'Choose a time in the future.',
      'panel.timeTooFar': 'The send time cannot be more than one year away.',
      'panel.queueTitle': 'Upcoming',
      'panel.historyTitle': 'Recent',
      'panel.queueEmpty': 'No scheduled sends yet. Type a draft and set a time here.',
      'panel.clearHistory': 'Clear records',
      'panel.clearing': 'Clearing…',
      'panel.cancelFailed': 'Could not cancel: {message}',
      'panel.clearFailed': 'Could not clear records: {message}',
      'panel.offNotice': 'Scheduled send is off. Turn it on again in Settings → Time-window guard.',
      'panel.textOnlyNote': 'Text only for now; @ references and quoted text are sent as ordinary text.',
      'action.cancel': 'Cancel',
      'action.confirm': 'Send anyway',
      'action.retry': 'Retry',
      'common.untitled': 'Untitled conversation',
      'common.notRecorded': 'Not recorded',
      'common.defaultModel': 'Default model',
      'common.beijing': 'Beijing time',
      'modal.title': 'Peak-time reminder',
      'modal.now': 'It is now [{time}]',
      'modal.isPeak': 'This is a peak period',
      'modal.confirm': 'Send anyway?',
      'modal.note': 'Peak rates are higher. Cancelling keeps the draft in the composer.',
      'status.title': 'Current time window',
      'status.loading': 'Checking the current time window…',
      'status.peak': 'Peak',
      'status.offpeak': 'Off-peak',
      'status.now': '{date} {time} {weekday}',
      'status.nextPeak': 'Next peak starts {relative} ({time})',
      'status.nextFree': 'Off-peak starts {relative} ({time})',
      'status.official': 'Peak hours: Monday–Friday, 09:00–12:00 and 14:00–18:00 Beijing time. All other times are off-peak at half price, including weekends and Chinese public holidays.',
      'status.holidayToday': 'Today is a Chinese public holiday: {name}.',
      'status.rule.online': 'Rule: official pricing page (online)',
      'status.rule.cache': 'Rule: official pricing page (cached)',
      'status.rule.bundled': 'Rule: bundled official snapshot',
      'status.clock.network': 'Time: network-calibrated',
      'status.clock.local': 'Time: this computer’s clock',
      'status.fallback': 'Some online data could not be refreshed; using available caches or this computer’s clock.',
      'weekday.1': 'Mon',
      'weekday.2': 'Tue',
      'weekday.3': 'Wed',
      'weekday.4': 'Thu',
      'weekday.5': 'Fri',
      'weekday.6': 'Sat',
      'weekday.7': 'Sun',
      'time.soon': 'soon',
      'time.underMinute': 'in under a minute',
      'time.minutes': 'in {n} min',
      'time.hours': 'in {h} hr',
      'time.hoursMinutes': 'in {h} hr {m} min',
      'time.days': 'in {d} days',
      'time.daysHours': 'in {d} days {h} hr',
      'job.status.scheduled': 'Scheduled',
      'job.status.sending': 'Sending',
      'job.status.sent': 'Sent',
      'job.status.failed': 'Failed',
      'job.status.cancelled': 'Cancelled',
      'job.status.disabled': 'Cancelled (feature off)',
      'job.status.missed': 'Missed',
      'job.remaining': '{time}',
      'job.sentAt': 'Sent at {time}',
      'job.failedAt': 'Failed at {time}',
      'job.cancelledAt': 'Cancelled at {time}',
      'job.error': 'Reason: {message}',
      'job.missedNote': 'The app was not running at the scheduled time. After the grace period, this message is not sent automatically.',
      'job.cancelAria': 'Cancel the scheduled send at {time} to {title}',
    };

    const CSS = `
.dsh-tg-page, .dsh-tg-settingsRoot, .dsh-tg-modalRoot { font-family: inherit; color: var(--dsw-alias-label-primary); }
.dsh-tg-page *, .dsh-tg-settingsRoot *, .dsh-tg-modalRoot * { box-sizing: border-box; }
.dsh-tg-page { width: 100%; height: 100%; min-height: 0; overflow: auto; background: var(--dsw-alias-bg-base); font-size: 14px; line-height: 1.6; }
.dsh-tg-settingsRoot { width: 100%; height: 100%; overflow: auto; background: var(--dsw-alias-bg-base); font-size: 14px; line-height: 1.6; }
.dsh-tg-container { width: 100%; max-width: 1040px; margin: 0 auto; padding: 28px clamp(20px, 4vw, 48px) 56px; }
.dsh-tg-settingsInner { width: 100%; max-width: 800px; margin: 0 auto; padding: 28px clamp(20px, 4vw, 48px) 56px; }
.dsh-tg-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 20px; }
.dsh-tg-h1 { margin: 0; font-size: 20px; line-height: 28px; font-weight: 500; letter-spacing: 0; }
.dsh-tg-subtitle { max-width: 700px; margin: 4px 0 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; }
.dsh-tg-featureState { display: inline-flex; flex: none; align-items: center; min-height: 26px; padding: 0 10px; border-radius: 999px; font-size: 12px; line-height: 18px; white-space: nowrap; }
.dsh-tg-featureState.isOn { color: var(--dsw-alias-label-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent); }
.dsh-tg-featureState.isOff { color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); }
.dsh-tg-grid { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(280px, .9fr); gap: 16px; align-items: start; }
.dsh-tg-side { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.dsh-tg-card { min-width: 0; padding: 20px; border: .5px solid var(--dsw-alias-border-l1); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); }
.dsh-tg-cardHead { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.dsh-tg-h2 { margin: 0; font-size: 15px; line-height: 22px; font-weight: 600; }
.dsh-tg-cardDesc { margin: 4px 0 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; }
.dsh-tg-cardIcon { flex: none; margin-top: 1px; color: var(--dsw-alias-label-tertiary); }
.dsh-tg-labelRow { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 6px; }
.dsh-tg-label { color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; font-weight: 500; }
.dsh-tg-count { color: var(--dsw-alias-label-tertiary); font-size: 12px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.dsh-tg-preview { min-height: 76px; max-height: 212px; overflow: auto; padding: 10px 12px; border: .5px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 21px; white-space: pre-wrap; overflow-wrap: anywhere; }
.dsh-tg-preview.isEmpty { color: var(--dsw-alias-label-tertiary); }
.dsh-tg-meta { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 20px; margin: 16px 0 0; padding: 14px 0 0; border-top: .5px solid var(--dsw-alias-border-l1); }
.dsh-tg-metaItem { min-width: 0; }
.dsh-tg-metaLabel { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; }
.dsh-tg-metaValue { margin: 2px 0 0; color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 19px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dsh-tg-field { display: flex; flex-direction: column; gap: 6px; margin-top: 16px; }
.dsh-tg-input { width: 100%; height: 36px; padding: 0 10px; border: .5px solid var(--dsw-alias-border-l2); border-radius: 8px; color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-base); font: inherit; font-size: 13px; color-scheme: light dark; }
.dsh-tg-input:hover:not(:disabled) { border-color: var(--dsw-alias-border-l3, var(--dsw-alias-border-l2)); }
.dsh-tg-input:focus { outline: none; border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent); }
.dsh-tg-input:disabled { opacity: .55; cursor: not-allowed; }
.dsh-tg-help { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; }
.dsh-tg-inlineNotice { margin-top: 12px; padding: 8px 10px; border-radius: 8px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.dsh-tg-formActions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 14px; }
.dsh-tg-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 36px; padding: 0 14px; border: .5px solid transparent; border-radius: 8px; font: inherit; font-size: 13px; line-height: 20px; font-weight: 500; white-space: nowrap; cursor: pointer; transition: background .12s, border-color .12s, opacity .12s; }
.dsh-tg-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.dsh-tg-btn:disabled { opacity: .45; cursor: not-allowed; }
.dsh-tg-btnPrimary { color: var(--dsw-alias-label-primary-foreground); background: var(--dsw-alias-button-primary-fill, var(--dsw-alias-brand-primary)); }
.dsh-tg-btnPrimary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover, var(--dsw-alias-brand-primary)); }
.dsh-tg-btnSecondary { color: var(--dsw-alias-label-primary); background: transparent; border-color: var(--dsw-alias-border-l2); }
.dsh-tg-btnSecondary:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
.dsh-tg-btnGhost { min-height: 28px; padding: 0 9px; color: var(--dsw-alias-label-secondary); background: transparent; font-size: 12px; font-weight: 400; }
.dsh-tg-btnGhost:hover:not(:disabled) { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-interactive-bg-hover); }
.dsh-tg-btnSmall { min-height: 28px; padding: 0 10px; font-size: 12px; }
.dsh-tg-statusTop { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; }
.dsh-tg-statusBadge { display: inline-flex; align-items: center; gap: 7px; padding: 2px 9px; border-radius: 999px; font-size: 12px; line-height: 20px; font-weight: 500; }
.dsh-tg-statusBadge.isPeak { color: var(--dsw-alias-label-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 13%, transparent); }
.dsh-tg-statusBadge.isFree { color: var(--dsw-alias-label-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 13%, transparent); }
.dsh-tg-statusBadge.isPeak .dsh-tg-statusDot { background: var(--dsw-alias-state-warn-primary); }
.dsh-tg-statusBadge.isFree .dsh-tg-statusDot { background: var(--dsw-alias-state-success-primary); }
.dsh-tg-statusDot { width: 6px; height: 6px; border-radius: 50%; }
.dsh-tg-statusTime { font-size: 16px; line-height: 24px; font-weight: 500; font-variant-numeric: tabular-nums; }
.dsh-tg-next { margin: 12px 0 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; }
.dsh-tg-rule { margin: 14px 0 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 19px; }
.dsh-tg-source { margin: 8px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; }
.dsh-tg-warnText { margin: 8px 0 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.dsh-tg-banner { margin: 0 0 16px; padding: 10px 12px; border: .5px solid transparent; border-radius: 8px; font-size: 13px; line-height: 20px; }
.dsh-tg-banner.is-error { color: var(--dsw-alias-label-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 9%, transparent); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 24%, transparent); box-shadow: inset 2px 0 0 var(--dsw-alias-state-error-primary); }
.dsh-tg-banner.is-success { color: var(--dsw-alias-label-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 9%, transparent); border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 24%, transparent); box-shadow: inset 2px 0 0 var(--dsw-alias-state-success-primary); }
.dsh-tg-section { margin-top: 24px; }
.dsh-tg-sectionHead { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 28px; margin-bottom: 10px; }
.dsh-tg-sectionTitleRow { display: flex; align-items: center; gap: 8px; min-width: 0; }
.dsh-tg-sectionHead .dsh-tg-h2 { margin: 0; }
.dsh-tg-countBadge { display: inline-flex; align-items: center; justify-content: center; min-width: 20px; height: 20px; padding: 0 6px; border-radius: 999px; color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); font-size: 12px; line-height: 18px; font-variant-numeric: tabular-nums; }
.dsh-tg-jobList { display: flex; flex-direction: column; gap: 10px; }
.dsh-tg-job { display: flex; align-items: flex-start; gap: 16px; padding: 16px 18px; border: .5px solid var(--dsw-alias-border-l1); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); }
.dsh-tg-job.isFinished { background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 78%, transparent); }
.dsh-tg-jobMain { display: flex; flex: 1; flex-direction: column; gap: 8px; min-width: 0; }
.dsh-tg-jobTop { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 10px; }
.dsh-tg-jobTime { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; font-variant-numeric: tabular-nums; }
.dsh-tg-jobRemaining { margin-left: auto; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; white-space: nowrap; }
.dsh-tg-jobTitle { color: var(--dsw-alias-label-primary); font-size: 14px; line-height: 22px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dsh-tg-jobText { display: -webkit-box; overflow: hidden; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; white-space: pre-wrap; overflow-wrap: anywhere; -webkit-box-orient: vertical; -webkit-line-clamp: 3; }
.dsh-tg-jobMeta { display: flex; flex-wrap: wrap; gap: 6px 14px; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; }
.dsh-tg-jobMeta span { max-width: 100%; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-tg-jobError { color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 18px; overflow-wrap: anywhere; }
.dsh-tg-jobNote { color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; }
.dsh-tg-statusPill { display: inline-flex; flex: none; align-items: center; height: 22px; padding: 0 8px; border-radius: 999px; font-size: 12px; line-height: 18px; font-weight: 500; white-space: nowrap; }
.dsh-tg-statusPill.is-scheduled, .dsh-tg-statusPill.is-sending { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); }
.dsh-tg-statusPill.is-sent { color: var(--dsw-alias-label-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent); }
.dsh-tg-statusPill.is-failed { color: var(--dsw-alias-label-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent); }
.dsh-tg-statusPill.is-cancelled, .dsh-tg-statusPill.is-missed { color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); }
.dsh-tg-empty { display: flex; align-items: center; gap: 12px; padding: 20px; border: .5px dashed var(--dsw-alias-border-l2); border-radius: 12px; color: var(--dsw-alias-label-tertiary); }
.dsh-tg-emptyIcon { flex: none; opacity: .8; }
.dsh-tg-empty p { margin: 0; font-size: 13px; line-height: 20px; }
.dsh-tg-settingRow { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; }
.dsh-tg-settingCopy { min-width: 0; }
.dsh-tg-settingCopy p { margin: 4px 0 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; }
.dsh-tg-settingCopy .dsh-tg-settingNote { color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; }
.dsh-tg-switch { position: relative; flex: none; width: 38px; height: 22px; padding: 0; border: .5px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-layer-2); cursor: pointer; transition: background .15s, border-color .15s; }
.dsh-tg-switch.isOn { background: var(--dsw-alias-brand-primary); border-color: var(--dsw-alias-brand-primary); }
.dsh-tg-switch:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.dsh-tg-switch:disabled { opacity: .5; cursor: not-allowed; }
.dsh-tg-switchKnob { position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: var(--dsw-alias-bg-layer-1); box-shadow: 0 1px 2px rgba(0, 0, 0, .2); transition: transform .15s; }
.dsh-tg-switch.isOn .dsh-tg-switchKnob { transform: translateX(16px); background: var(--dsw-alias-label-primary-foreground); }
.dsh-tg-settingsGap { margin-top: 16px; }
.dsh-tg-modalRoot { position: fixed; inset: 0; z-index: 1200; display: flex; align-items: center; justify-content: center; padding: 24px; background: var(--dsw-alias-bg-mask-1, rgba(0, 0, 0, .36)); backdrop-filter: var(--dsw-mask-blur, blur(2px)); animation: dsh-tg-fade .12s ease-out; }
.dsh-tg-dialog { width: min(420px, 100%); max-height: 100%; overflow: auto; padding: 22px 24px 20px; border: .5px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-panel, 14px); background: var(--dsw-alias-bg-layer-2, var(--dsw-alias-bg-overlay)); color: var(--dsw-alias-label-primary); box-shadow: var(--dsw-elevation-prominent, 0 12px 48px rgba(0, 0, 0, .25)); outline: none; animation: dsh-tg-fade .12s ease-out; }
.dsh-tg-dialogHeader { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; }
.dsh-tg-warnIcon { flex: none; color: var(--dsw-alias-label-primary); }
.dsh-tg-dialogTitle { margin: 0; font-size: 16px; line-height: 24px; font-weight: 600; }
.dsh-tg-dialogBody p { margin: 0; }
.dsh-tg-dialogWhen { color: var(--dsw-alias-label-primary); font-size: 15px; line-height: 24px; font-weight: 500; }
.dsh-tg-dialogPeak { margin-top: 8px !important; color: var(--dsw-alias-label-primary); font-size: 15px; line-height: 24px; font-weight: 600; }
.dsh-tg-dialogQuestion { margin-top: 10px !important; color: var(--dsw-alias-label-primary); font-size: 14px; line-height: 22px; }
.dsh-tg-dialogNote { margin-top: 10px !important; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 19px; }
.dsh-tg-dialogActions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; }
.dsh-tg-dialogActions .dsh-tg-btn { min-width: 76px; }
.dsh-tg-settingsGap .dsh-tg-card + .dsh-tg-card { margin-top: 16px; }
@keyframes dsh-tg-fade { from { opacity: 0; } to { opacity: 1; } }
@media (max-width: 860px) { .dsh-tg-grid { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 520px) { .dsh-tg-meta { grid-template-columns: minmax(0, 1fr); } .dsh-tg-card { padding: 16px; } .dsh-tg-job { flex-direction: column; gap: 10px; padding: 14px; } .dsh-tg-jobRemaining { margin-left: 0; } .dsh-tg-settingRow { gap: 16px; } .dsh-tg-dialog { padding: 20px; } }
@media (prefers-reduced-motion: reduce) { .dsh-tg-modalRoot, .dsh-tg-dialog { animation: none; } .dsh-tg-switch, .dsh-tg-switchKnob, .dsh-tg-input { transition: none; } }
`;

    const FALLBACK_RANGES = {
      2026: [
        ['01-01', '01-03', '元旦'], ['02-15', '02-23', '春节'], ['04-04', '04-06', '清明节'],
        ['05-01', '05-05', '劳动节'], ['06-19', '06-21', '端午节'], ['09-25', '09-27', '中秋节'],
        ['10-01', '10-07', '国庆节'],
      ],
      2027: [
        ['01-01', '01-03', '元旦'], ['02-05', '02-13', '春节'], ['04-03', '04-05', '清明节'],
        ['05-01', '05-05', '劳动节'], ['06-09', '06-09', '端午节'], ['09-15', '09-15', '中秋节'],
        ['10-01', '10-07', '国庆节'],
      ],
    };
    const FALLBACK_HOLIDAYS = {};
    for (const [yearText, ranges] of Object.entries(FALLBACK_RANGES)) {
      const year = Number(yearText);
      for (const [start, end, name] of ranges) {
        const [startMonth, startDay] = start.split('-').map(Number);
        const [endMonth, endDay] = end.split('-').map(Number);
        let current = Date.UTC(year, startMonth - 1, startDay);
        const last = Date.UTC(year, endMonth - 1, endDay);
        while (current <= last) {
          FALLBACK_HOLIDAYS[new Date(current).toISOString().slice(0, 10)] = name;
          current += 24 * 60 * 60 * 1000;
        }
      }
    }

    function pad2(value) {
      return String(value).padStart(2, '0');
    }

    function beijingParts(ms) {
      const date = new Date(ms + BEIJING_OFFSET_MS);
      const year = date.getUTCFullYear();
      const month = date.getUTCMonth() + 1;
      const day = date.getUTCDate();
      const hour = date.getUTCHours();
      const minute = date.getUTCMinutes();
      const weekday = date.getUTCDay() === 0 ? 7 : date.getUTCDay();
      return {
        year, month, day, hour, minute, weekday,
        date: `${year}-${pad2(month)}-${pad2(day)}`,
        time: `${pad2(hour)}:${pad2(minute)}`,
        minutes: hour * 60 + minute,
      };
    }

    function localStatus() {
      const now = Date.now();
      const bj = beijingParts(now);
      const holidayName = FALLBACK_HOLIDAYS[bj.date] || null;
      const isPeak = bj.weekday <= 5 && holidayName === null
        && BUILTIN_RANGES.some(([start, end]) => bj.minutes >= start && bj.minutes < end);
      return {
        now, isPeak, beijing: bj, holidayName, nextTransition: null,
        timeZone: 'Asia/Shanghai', ranges: BUILTIN_RANGES,
        ruleSource: 'bundled', holidaySource: 'bundled', clockSource: 'local',
        networkIssue: 'offline', pricingUrl: 'https://api-docs.deepseek.com/zh-cn/quick_start/pricing.md',
      };
    }

    function toLocalInput(ms) {
      const date = new Date(ms);
      return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
    }

    function defaultWhen() {
      return toLocalInput(Math.ceil((Date.now() + 5 * 60_000) / 60_000) * 60_000);
    }

    function formatLocalTime(ms) {
      if (!Number.isFinite(ms)) return '';
      const date = new Date(ms);
      return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
    }

    function basenameOf(value) {
      const parts = String(value || '').split(/[\\/]/).filter(Boolean);
      return parts.length > 0 ? parts[parts.length - 1] : '';
    }

    function relativeTime(diffMs, t) {
      if (!Number.isFinite(diffMs) || diffMs <= 0) return t('time.soon');
      if (diffMs < 60_000) return t('time.underMinute');
      const totalMinutes = Math.floor(diffMs / 60_000);
      if (totalMinutes < 60) return t('time.minutes', { n: totalMinutes });
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;
      if (hours < 24) {
        return minutes > 0 ? t('time.hoursMinutes', { h: hours, m: minutes }) : t('time.hours', { h: hours });
      }
      const days = Math.floor(hours / 24);
      const remainingHours = hours % 24;
      return remainingHours > 0 ? t('time.daysHours', { d: days, h: remainingHours }) : t('time.days', { d: days });
    }

    function modelName(model, catalog, t) {
      if (!model) return t('common.defaultModel');
      const group = catalog?.groups?.find((candidate) => candidate.id === model.provider);
      const info = group?.models?.find((candidate) => candidate.id === model.model);
      return info?.name || model.model || `${model.provider}/${model.model}`;
    }

    function permissionName(value, catalog, t) {
      if (!value) return t('common.notRecorded');
      return catalog?.options?.find((option) => option.value === value)?.name || value;
    }

    function createStore(initial) {
      let value = initial;
      const listeners = new Set();
      return {
        getSnapshot() { return value; },
        subscribe(listener) {
          listeners.add(listener);
          return () => { listeners.delete(listener); };
        },
        set(next) {
          value = next;
          for (const listener of listeners) listener();
        },
      };
    }

    function useStore(store) {
      const subscribe = React.useCallback((listener) => store.subscribe(listener), [store]);
      const getSnapshot = React.useCallback(() => store.getSnapshot(), [store]);
      return React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
    }

    function useObservable(source) {
      const subscribe = React.useCallback((listener) => (source ? source.subscribe(listener) : () => {}), [source]);
      const getSnapshot = React.useCallback(() => (source ? source.getSnapshot() : undefined), [source]);
      return React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
    }

    function NoticeBanner({ notice }) {
      if (!notice) return null;
      return h('div', {
        className: `dsh-tg-banner is-${notice.kind}`,
        role: notice.kind === 'error' ? 'alert' : 'status',
      }, notice.text);
    }

    function ToggleSwitch({ checked, disabled, label, onChange, describedBy }) {
      return h('button', {
        type: 'button', role: 'switch', 'aria-checked': checked, 'aria-label': label, disabled,
        'aria-describedby': describedBy,
        className: `dsh-tg-switch${checked ? ' isOn' : ''}`,
        onClick: () => onChange(!checked),
      }, h('span', { className: 'dsh-tg-switchKnob', 'aria-hidden': true }));
    }

    function MetaItem({ label, value, title }) {
      return h('div', { className: 'dsh-tg-metaItem' },
        h('dt', { className: 'dsh-tg-metaLabel' }, label),
        h('dd', { className: 'dsh-tg-metaValue', title: title || value }, value),
      );
    }

    function ClockSendGlyph({ size = 24, className }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, className,
      },
        h('circle', { cx: 10, cy: 13, r: 7 }),
        h('path', { d: 'M10 9.2v4l2.7 1.6' }),
        h('path', { d: 'M20.4 4.1 12.1 12.4' }),
        h('path', { d: 'M20.4 4.1h-5.2M20.4 4.1v5.2' }),
      );
    }

    function WarnGlyph({ size = 22, className }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, className,
      },
        h('circle', { cx: 12, cy: 12, r: 9 }),
        h('path', { d: 'M12 7.5v5.2' }),
        h('path', { d: 'M12 16.2h.01' }),
      );
    }

    function selectSessions(state) {
      return state;
    }

    return {
      inject: ['slots', 'locale', 'sessions', 'conversation', 'remote', 'remote.permissionPresets', 'remote.models'],
      apply(ctx) {
        const translate = ctx.locale.bind(NS);
        const subscribeLocale = (listener) => ctx.locale.subscribe(listener);
        const getLocale = () => ctx.locale.getSnapshot();
        const useLocale = () => React.useSyncExternalStore(subscribeLocale, getLocale, getLocale);
        const baseStore = createStore({ loading: true, state: null, status: null, error: null });
        const catalogStore = createStore({ models: null, permissions: null });
        const pendingStore = createStore(null);
        let refreshRunning = false;
        let disposed = false;

        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'time-guard: dictionaries');

        async function refreshBootstrap() {
          if (refreshRunning || disposed) return;
          refreshRunning = true;
          try {
            const response = await fetch('/api/time-guard.bootstrap', { cache: 'no-store', signal: AbortSignal.timeout(8000) });
            let data = null;
            try { data = await response.json(); } catch {}
            if (!response.ok || !data?.ok) throw new Error(data?.error?.message || `HTTP ${response.status}`);
            baseStore.set({ loading: false, state: data.state, status: data.status, error: null });
          } catch (error) {
            const current = baseStore.getSnapshot();
            baseStore.set({ ...current, loading: false, error: error instanceof Error ? error.message : String(error) });
          } finally {
            refreshRunning = false;
          }
        }

        function acceptState(data) {
          const current = baseStore.getSnapshot();
          baseStore.set({
            ...current,
            loading: false,
            state: data.state || current.state,
            status: data.status || current.status,
            error: null,
          });
        }

        async function action(name, payload) {
          const response = await fetch(`/api/time-guard.${name}`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(payload || {}),
            signal: AbortSignal.timeout(12000),
          });
          let data = null;
          try { data = await response.json(); } catch {}
          if (!response.ok || !data?.ok) {
            const error = new Error(data?.error?.message || `HTTP ${response.status}`);
            error.code = data?.error?.code;
            throw error;
          }
          return data;
        }

        async function statusForGuard() {
          try {
            const response = await fetch('/api/time-guard.status', { cache: 'no-store', signal: AbortSignal.timeout(2000) });
            if (!response.ok) return localStatus();
            const data = await response.json();
            if (!data?.ok || !data.status) return localStatus();
            const current = baseStore.getSnapshot();
            baseStore.set({ ...current, status: data.status });
            return data.status;
          } catch {
            return localStatus();
          }
        }

        ctx.effect(() => {
          let stopped = false;
          const refresh = () => { if (!stopped) void refreshBootstrap(); };
          refresh();
          const interval = setInterval(refresh, POLL_MS);
          window.addEventListener('focus', refresh);
          return () => {
            stopped = true;
            clearInterval(interval);
            window.removeEventListener('focus', refresh);
          };
        }, 'time-guard: bootstrap polling');

        ctx.effect(() => {
          let stopped = false;
          const remote = ctx.get('remote') || ctx.remote;
          if (!remote) return undefined;
          void Promise.allSettled([
            remote.permissionPresets?.catalog?.(),
            remote.models?.catalog?.(),
          ]).then((results) => {
            if (stopped) return;
            const next = { ...catalogStore.getSnapshot() };
            if (results[0].status === 'fulfilled' && results[0].value?.ok) next.permissions = results[0].value.value;
            if (results[1].status === 'fulfilled' && results[1].value?.ok) next.models = results[1].value.value;
            catalogStore.set(next);
          }).catch(() => {});
          return () => { stopped = true; };
        }, 'time-guard: permission and model catalogs');

        const conversation = ctx.get('conversation') || ctx.conversation;

        function confirmPending(token) {
          const pending = pendingStore.getSnapshot();
          if (!pending || pending.token !== token) return;
          pendingStore.set(null);
          pending.originalSubmit.apply(pending.shell, pending.args);
        }

        function cancelPending(token) {
          const pending = pendingStore.getSnapshot();
          if (pending?.token === token) pendingStore.set(null);
        }

        ctx.effect(() => {
          disposed = false;
          const input = conversation?.input;
          if (!input || typeof input.shellFor !== 'function') {
            console.warn('[time-guard] conversation input is unavailable; peak-time confirmation is disabled');
            return undefined;
          }
          const originalShellFor = input.shellFor;
          const patchedShells = new Map();
          const checking = new WeakSet();
          function patchShell(shell) {
            if (!shell || patchedShells.has(shell) || typeof shell.submit !== 'function') return shell;
            const originalSubmit = shell.submit;
            const wrappedSubmit = function (...args) {
              let snapshot;
              try { snapshot = shell.state?.getSnapshot?.() ?? shell.snapshot; } catch { snapshot = undefined; }
              const draft = typeof snapshot?.draft === 'string' ? snapshot.draft : '';
              const hasAttachments = Array.isArray(snapshot?.attachmentIds) && snapshot.attachmentIds.length > 0;
              const isOrdinaryDraft = snapshot?.phase === 'plain' && !snapshot?.claim
                && (draft.trim() !== '' || hasAttachments) && !draft.trimStart().startsWith('/');
              if (!isOrdinaryDraft) return originalSubmit.apply(this, args);
              if (pendingStore.getSnapshot() !== null || checking.has(shell)) return;
              checking.add(shell);
              void statusForGuard().then((status) => {
                checking.delete(shell);
                if (disposed) return;
                if (status?.isPeak) {
                  if (pendingStore.getSnapshot() === null) {
                    pendingStore.set({
                      token: Symbol('peak-send'), shell, args, originalSubmit, status,
                    });
                  }
                } else {
                  originalSubmit.apply(shell, args);
                }
              }).catch(() => {
                checking.delete(shell);
                if (!disposed) originalSubmit.apply(shell, args);
              });
            };
            shell.submit = wrappedSubmit;
            patchedShells.set(shell, { originalSubmit, wrappedSubmit });
            return shell;
          }
          const patchedShellFor = function (binding) {
            return patchShell(originalShellFor.call(this, binding));
          };
          input.shellFor = patchedShellFor;
          try {
            for (const id of Object.keys(ctx.sessions.list.getSnapshot().byId)) {
              const binding = ctx.sessions.binding(id);
              if (binding) input.shellFor(binding);
            }
          } catch (error) {
            console.warn('[time-guard] could not attach to existing composers:', error);
          }
          return () => {
            if (input.shellFor === patchedShellFor) input.shellFor = originalShellFor;
            for (const [shell, entry] of patchedShells) {
              if (shell.submit === entry.wrappedSubmit) shell.submit = entry.originalSubmit;
            }
            patchedShells.clear();
            pendingStore.set(null);
          };
        }, 'time-guard: peak-time submit guard');

        function PeakConfirmOverlay() {
          useLocale();
          const t = translate;
          const pending = useStore(pendingStore);
          const dialogRef = React.useRef(null);
          const cancelRef = React.useRef(null);
          const confirmRef = React.useRef(null);
          const restoreRef = React.useRef(null);
          const token = pending?.token;
          React.useEffect(() => {
            if (!pending) return undefined;
            restoreRef.current = document.activeElement;
            const frame = requestAnimationFrame(() => cancelRef.current?.focus());
            const onKeyDown = (event) => {
              if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                cancelPending(pending.token);
                return;
              }
              if (event.key !== 'Tab') return;
              const cancelButton = cancelRef.current;
              const confirmButton = confirmRef.current;
              if (!cancelButton || !confirmButton) return;
              const active = document.activeElement;
              if (event.shiftKey) {
                if (active === cancelButton || active === dialogRef.current) {
                  event.preventDefault();
                  confirmButton.focus();
                }
              } else if (active === confirmButton || active === dialogRef.current) {
                event.preventDefault();
                cancelButton.focus();
              }
            };
            const onFocusIn = (event) => {
              if (dialogRef.current && !dialogRef.current.contains(event.target)) cancelRef.current?.focus();
            };
            document.addEventListener('keydown', onKeyDown, true);
            document.addEventListener('focusin', onFocusIn, true);
            return () => {
              cancelAnimationFrame(frame);
              document.removeEventListener('keydown', onKeyDown, true);
              document.removeEventListener('focusin', onFocusIn, true);
              const previous = restoreRef.current;
              if (previous && previous.isConnected) {
                try { previous.focus(); } catch {}
              }
            };
          }, [token]);
          if (!pending) return null;
          const bj = pending.status.beijing;
          const when = `${bj.date} ${bj.time} ${t('common.beijing')}`;
          return h(React.Fragment, null,
            h('style', { key: 'style' }, CSS),
            h('div', {
              className: 'dsh-tg-modalRoot', role: 'presentation',
              onMouseDown: (event) => { if (event.target === event.currentTarget) cancelPending(pending.token); },
            },
              h('div', {
                ref: dialogRef, className: 'dsh-tg-dialog', role: 'dialog', 'aria-modal': 'true',
                'aria-labelledby': 'dsh-tg-dialog-title', 'aria-describedby': 'dsh-tg-dialog-desc', tabIndex: -1,
              },
                h('div', { className: 'dsh-tg-dialogHeader' },
                  h(WarnGlyph, { className: 'dsh-tg-warnIcon', size: 22 }),
                  h('h2', { id: 'dsh-tg-dialog-title', className: 'dsh-tg-dialogTitle' }, t('modal.title')),
                ),
                h('div', { id: 'dsh-tg-dialog-desc', className: 'dsh-tg-dialogBody' },
                  h('p', { className: 'dsh-tg-dialogWhen' }, t('modal.now', { time: when })),
                  h('p', { className: 'dsh-tg-dialogPeak' }, t('modal.isPeak')),
                  h('p', { className: 'dsh-tg-dialogQuestion' }, t('modal.confirm')),
                  h('p', { className: 'dsh-tg-dialogNote' }, t('modal.note')),
                ),
                h('div', { className: 'dsh-tg-dialogActions' },
                  h('button', {
                    ref: cancelRef, type: 'button', className: 'dsh-tg-btn dsh-tg-btnSecondary',
                    onClick: () => cancelPending(pending.token),
                  }, t('action.cancel')),
                  h('button', {
                    ref: confirmRef, type: 'button', className: 'dsh-tg-btn dsh-tg-btnPrimary',
                    onClick: () => confirmPending(pending.token),
                  }, t('action.confirm')),
                ),
              ),
            ),
          );
        }

        function TimeStatusCard() {
          useLocale();
          const t = translate;
          const snapshot = useStore(baseStore);
          const status = snapshot.status;
          if (!status) {
            return h('section', { className: 'dsh-tg-card', 'aria-live': 'polite' },
              h('p', { className: 'dsh-tg-cardDesc' }, t('status.loading')),
            );
          }
          const peak = Boolean(status.isPeak);
          const bj = status.beijing;
          const next = status.nextTransition;
          let nextText = null;
          if (next?.at) {
            const nextBeijing = beijingParts(next.at);
            const exact = nextBeijing.date === bj.date ? nextBeijing.time : `${nextBeijing.date} ${nextBeijing.time}`;
            nextText = t(next.isPeak ? 'status.nextPeak' : 'status.nextFree', {
              relative: relativeTime(next.at - status.now, t), time: exact,
            });
          }
          const ruleKey = status.ruleSource === 'online' ? 'status.rule.online'
            : status.ruleSource === 'cache' ? 'status.rule.cache' : 'status.rule.bundled';
          const clockKey = status.clockSource === 'network' ? 'status.clock.network' : 'status.clock.local';
          return h('section', { className: 'dsh-tg-card', 'aria-label': t('status.title') },
            h('div', { className: 'dsh-tg-statusTop' },
              h('span', { className: `dsh-tg-statusBadge ${peak ? 'isPeak' : 'isFree'}` },
                h('span', { className: 'dsh-tg-statusDot', 'aria-hidden': true }),
                t(peak ? 'status.peak' : 'status.offpeak'),
              ),
              h('span', { className: 'dsh-tg-statusTime' },
                t('status.now', { date: bj.date, time: bj.time, weekday: t(`weekday.${bj.weekday}`) }),
              ),
            ),
            nextText ? h('p', { className: 'dsh-tg-next' }, nextText) : null,
            status.holidayName ? h('p', { className: 'dsh-tg-next' }, t('status.holidayToday', { name: status.holidayName })) : null,
            h('p', { className: 'dsh-tg-rule' }, t('status.official')),
            h('p', { className: 'dsh-tg-source' }, `${t(ruleKey)} · ${t(clockKey)}`),
            status.networkIssue ? h('p', { className: 'dsh-tg-warnText', role: 'status' }, t('status.fallback')) : null,
          );
        }

        function TimeGuardSettings() {
          useLocale();
          const t = translate;
          const snapshot = useStore(baseStore);
          const [busy, setBusy] = React.useState(false);
          const [failure, setFailure] = React.useState(null);
          const known = snapshot.state !== null && snapshot.state !== undefined;
          const enabled = known && snapshot.state.settings.scheduleEnabled === true;
          const toggle = async (next) => {
            setBusy(true);
            setFailure(null);
            try {
              const data = await action('settings', { scheduleEnabled: next });
              acceptState(data);
            } catch (error) {
              setFailure(t('settings.updateFailed', { message: error instanceof Error ? error.message : String(error) }));
            } finally {
              setBusy(false);
            }
          };
          return h('div', { className: 'dsh-tg-settingsRoot' },
            h('style', null, CSS),
            h('div', { className: 'dsh-tg-settingsInner' },
              h('header', { className: 'dsh-tg-header' },
                h('div', null,
                  h('h1', { className: 'dsh-tg-h1' }, t('settings.title')),
                  h('p', { className: 'dsh-tg-subtitle' }, t('settings.subtitle')),
                ),
              ),
              snapshot.error && !snapshot.state ? h('div', { className: 'dsh-tg-banner is-error', role: 'alert' },
                t('panel.loadFailed', { message: snapshot.error }),
                ' ',
                h('button', {
                  type: 'button', className: 'dsh-tg-btn dsh-tg-btnSecondary dsh-tg-btnSmall',
                  onClick: () => void refreshBootstrap(),
                }, t('action.retry')),
              ) : null,
              failure ? h('div', { className: 'dsh-tg-banner is-error', role: 'alert' }, failure) : null,
              h('section', { className: 'dsh-tg-card' },
                h('div', { className: 'dsh-tg-settingRow' },
                  h('div', { className: 'dsh-tg-settingCopy' },
                    h('h2', { className: 'dsh-tg-h2', id: 'dsh-tg-enable-title' }, t('settings.enableTitle')),
                    h('p', { id: 'dsh-tg-enable-desc' }, t('settings.enableDesc')),
                    h('p', { className: 'dsh-tg-settingNote' }, t('settings.enableNote')),
                  ),
                  h(ToggleSwitch, {
                    checked: enabled, disabled: busy || snapshot.loading || !known,
                    label: t('settings.enableTitle'), onChange: toggle, describedBy: 'dsh-tg-enable-desc',
                  }),
                ),
              ),
              h('div', { className: 'dsh-tg-settingsGap' }, h(TimeStatusCard)),
            ),
          );
        }

        function JobCard({ job, now, busy, onCancel, t, catalogs }) {
          const finished = ['sent', 'failed', 'cancelled', 'missed'].includes(job.status);
          const cancelledForDisabled = job.status === 'cancelled' && job.reason === 'disabled';
          const statusText = cancelledForDisabled ? t('job.status.disabled') : t(`job.status.${job.status}`);
          const statusClass = `is-${job.status}`;
          const model = modelName(job.model, catalogs.models, t);
          const permission = job.permissionName || job.permissionPreset || t('common.notRecorded');
          const workspace = basenameOf(job.workspaceCwd) || t('common.notRecorded');
          let timeLine = null;
          if (job.status === 'sent' && job.sentAt) timeLine = t('job.sentAt', { time: formatLocalTime(job.sentAt) });
          else if (job.status === 'failed' && job.failedAt) timeLine = t('job.failedAt', { time: formatLocalTime(job.failedAt) });
          else if (job.status === 'cancelled' && job.cancelledAt && job.reason !== 'disabled') timeLine = t('job.cancelledAt', { time: formatLocalTime(job.cancelledAt) });
          const showRemaining = job.status === 'scheduled';
          return h('article', { className: `dsh-tg-job${finished ? ' isFinished' : ''}` },
            h('div', { className: 'dsh-tg-jobMain' },
              h('div', { className: 'dsh-tg-jobTop' },
                h('span', { className: `dsh-tg-statusPill ${statusClass}` }, statusText),
                h('time', { className: 'dsh-tg-jobTime', dateTime: new Date(job.deliverAt).toISOString() }, formatLocalTime(job.deliverAt)),
                showRemaining ? h('span', { className: 'dsh-tg-jobRemaining' }, t('job.remaining', { time: relativeTime(job.deliverAt - now, t) })) : null,
                timeLine ? h('span', { className: 'dsh-tg-jobRemaining' }, timeLine) : null,
              ),
              h('div', { className: 'dsh-tg-jobTitle', title: job.sessionTitle || job.sessionId }, job.sessionTitle || t('common.untitled')),
              h('div', { className: 'dsh-tg-jobText' }, job.text),
              h('div', { className: 'dsh-tg-jobMeta' },
                h('span', { title: job.workspaceCwd || undefined }, `${t('panel.workspaceLabel')} · ${workspace}`),
                h('span', { title: model }, `${t('panel.modelLabel')} · ${model}`),
                h('span', { title: job.permissionPreset || undefined }, `${t('panel.permissionLabel')} · ${permission}`),
              ),
              job.status === 'failed' && job.error ? h('div', { className: 'dsh-tg-jobError' }, t('job.error', { message: job.error })) : null,
              job.status === 'missed' ? h('div', { className: 'dsh-tg-jobNote' }, t('job.missedNote')) : null,
            ),
            job.status === 'scheduled' ? h('button', {
              type: 'button', className: 'dsh-tg-btn dsh-tg-btnSecondary dsh-tg-btnSmall',
              disabled: busy === `cancel:${job.id}`,
              'aria-label': t('job.cancelAria', { time: formatLocalTime(job.deliverAt), title: job.sessionTitle || t('common.untitled') }),
              onClick: () => onCancel(job),
            }, t('action.cancel')) : null,
          );
        }

        function TimeGuardPanel(props) {
          useLocale();
          const t = translate;
          const snapshot = useStore(baseStore);
          const catalogs = useStore(catalogStore);
          const sessionsState = props.useSessions(selectSessions);
          const current = React.useMemo(() => Object.values(sessionsState.byId)
            .find((session) => (session.retainedBy?.mainView ?? 0) > 0), [sessionsState.byId]);
          const currentId = current?.id;
          const binding = currentId ? ctx.sessions.binding(currentId) : undefined;
          const session = binding?.session;
          const sessionSnap = useObservable(session);
          const modelProj = useObservable(session?.projections?.faceOf?.('modelSelection'));
          const permProj = useObservable(session?.projections?.faceOf?.('permissions'));
          const wdProj = useObservable(session?.projections?.faceOf?.('workingDirectory'));
          const shell = React.useMemo(() => {
            if (!currentId) return undefined;
            try { return conversation?.input?.shell?.(currentId); } catch { return undefined; }
          }, [currentId]);
          const inputState = useObservable(shell?.state);
          const [when, setWhen] = React.useState(defaultWhen);
          const [notice, setNotice] = React.useState(null);
          const [busy, setBusy] = React.useState(null);

          const enabled = snapshot.state?.settings?.scheduleEnabled !== false;
          const state = snapshot.state;
          const draft = typeof inputState?.draft === 'string' ? inputState.draft : '';
          const attachCount = Array.isArray(inputState?.attachmentIds) ? inputState.attachmentIds.length : 0;
          const phase = inputState?.phase || 'plain';
          const isSubagent = Boolean(sessionSnap?.subagent);
          const isRemoved = Boolean(sessionSnap?.removed);
          const sessionTitle = current?.displayTitle || current?.title || t('common.untitled');
          const cwd = typeof wdProj === 'string' && wdProj !== '' ? wdProj : (current?.cwd || '');
          const selection = modelProj?.next ?? modelProj?.lastUsed ?? catalogs.models?.default ?? null;
          const modelDisplay = modelName(selection, catalogs.models, t);
          const permission = permProj?.currentValue ?? null;
          const permissionDisplay = permissionName(permission, catalogs.permissions, t);
          const deliverAt = new Date(when).getTime();
          let blocked = null;
          if (!enabled) blocked = t('panel.offNotice');
          else if (!currentId || !current) blocked = t('panel.noSession');
          else if (!shell || !inputState) blocked = t('panel.noSession');
          else if (isSubagent) blocked = t('panel.subagent');
          else if (isRemoved) blocked = t('panel.removed');
          else if (phase !== 'plain') blocked = t('panel.busyComposer');
          else if (attachCount > 0) blocked = t('panel.attachments');
          else if (draft.trim() === '') blocked = t('panel.draftEmpty');
          if (!blocked && (!Number.isFinite(deliverAt) || deliverAt <= Date.now() + 1000)) blocked = t('panel.timeInvalid');
          if (!blocked && deliverAt > Date.now() + 366 * 24 * 60 * 60 * 1000) blocked = t('panel.timeTooFar');

          const create = async () => {
            if (blocked || busy) return;
            setBusy('create');
            setNotice(null);
            const snapshotText = draft;
            const payload = {
              sessionId: currentId,
              sessionTitle,
              text: snapshotText,
              workspaceCwd: cwd || null,
              model: selection ? {
                provider: selection.provider,
                model: selection.model,
                ...(selection.reasoningEffort ? { reasoningEffort: selection.reasoningEffort } : {}),
              } : null,
              permissionPreset: permission,
              permissionName: permission ? permissionDisplay : null,
              deliverAt,
            };
            try {
              const data = await action('schedule.create', payload);
              acceptState(data);
              let cleared = false;
              try {
                if (shell?.state?.getSnapshot()?.draft === snapshotText) {
                  shell.actions.setDraft('');
                  cleared = true;
                }
              } catch {}
              setNotice({ kind: 'success', text: cleared ? t('panel.created') : t('panel.createdKept') });
              setWhen(defaultWhen());
            } catch (error) {
              setNotice({ kind: 'error', text: t('panel.createFailed', { message: error instanceof Error ? error.message : String(error) }) });
            } finally {
              setBusy(null);
            }
          };

          const cancelJob = async (job) => {
            setBusy(`cancel:${job.id}`);
            setNotice(null);
            try {
              const data = await action('schedule.cancel', { id: job.id });
              acceptState(data);
              setNotice({ kind: 'success', text: t('panel.cancelled') });
            } catch (error) {
              setNotice({ kind: 'error', text: t('panel.cancelFailed', { message: error instanceof Error ? error.message : String(error) }) });
            } finally {
              setBusy(null);
            }
          };

          const clearFinished = async () => {
            setBusy('clear');
            setNotice(null);
            try {
              const data = await action('schedule.clear-finished', {});
              acceptState(data);
              setNotice({ kind: 'success', text: t('panel.cleared') });
            } catch (error) {
              setNotice({ kind: 'error', text: t('panel.clearFailed', { message: error instanceof Error ? error.message : String(error) }) });
            } finally {
              setBusy(null);
            }
          };

          if (snapshot.loading && !state) {
            return h('div', { className: 'dsh-tg-page' },
              h('style', null, CSS),
              h('div', { className: 'dsh-tg-container' }, h('p', { className: 'dsh-tg-subtitle' }, t('panel.loading'))),
            );
          }
          if (!state) {
            return h('div', { className: 'dsh-tg-page' },
              h('style', null, CSS),
              h('div', { className: 'dsh-tg-container' },
                h('div', { className: 'dsh-tg-banner is-error', role: 'alert' },
                  t('panel.loadFailed', { message: snapshot.error || '' }),
                  ' ',
                  h('button', { type: 'button', className: 'dsh-tg-btn dsh-tg-btnSecondary dsh-tg-btnSmall', onClick: () => void refreshBootstrap() }, t('action.retry')),
                ),
              ),
            );
          }

          const jobs = Array.isArray(state.jobs) ? state.jobs : [];
          const activeJobs = jobs.filter((job) => job.status === 'scheduled' || job.status === 'sending')
            .sort((left, right) => left.deliverAt - right.deliverAt);
          const history = jobs.filter((job) => !['scheduled', 'sending'].includes(job.status))
            .sort((left, right) => (right.sentAt || right.failedAt || right.cancelledAt || right.updatedAt || right.deliverAt) - (left.sentAt || left.failedAt || left.cancelledAt || left.updatedAt || left.deliverAt));
          const now = snapshot.status?.now || Date.now();
          const cancelDisabled = busy === 'clear';

          return h('div', { className: 'dsh-tg-page' },
            h('style', null, CSS),
            h('div', { className: 'dsh-tg-container' },
              h('header', { className: 'dsh-tg-header' },
                h('div', null,
                  h('h1', { className: 'dsh-tg-h1' }, t('panel.title')),
                  h('p', { className: 'dsh-tg-subtitle' }, t('panel.subtitle')),
                ),
                h('span', { className: `dsh-tg-featureState ${enabled ? 'isOn' : 'isOff'}` }, t(enabled ? 'panel.enabled' : 'panel.disabled')),
              ),
              snapshot.error ? h('div', { className: 'dsh-tg-banner is-error', role: 'alert' },
                t('panel.loadFailed', { message: snapshot.error }),
              ) : null,
              h(NoticeBanner, { notice }),
              h('div', { className: 'dsh-tg-grid' },
                h('section', { className: 'dsh-tg-card' },
                  h('div', { className: 'dsh-tg-cardHead' },
                    h('div', null,
                      h('h2', { className: 'dsh-tg-h2' }, t('panel.composeTitle')),
                      h('p', { className: 'dsh-tg-cardDesc' }, t('panel.composeDesc')),
                    ),
                    h(ClockSendGlyph, { size: 22, className: 'dsh-tg-cardIcon' }),
                  ),
                  h('div', { className: 'dsh-tg-labelRow' },
                    h('span', { className: 'dsh-tg-label' }, t('panel.draftTitle')),
                    h('span', { className: 'dsh-tg-count' }, t('panel.charCount', { count: draft.length })),
                  ),
                  h('div', { className: `dsh-tg-preview${draft.trim() === '' ? ' isEmpty' : ''}`, role: 'group', 'aria-label': t('panel.draftTitle') },
                    draft.trim() === '' ? t('panel.draftPlaceholder') : draft,
                  ),
                  h('dl', { className: 'dsh-tg-meta' },
                    h(MetaItem, { label: t('panel.sessionLabel'), value: sessionTitle }),
                    h(MetaItem, { label: t('panel.workspaceLabel'), value: cwd || t('panel.workspaceUnknown'), title: cwd }),
                    h(MetaItem, { label: t('panel.modelLabel'), value: modelDisplay }),
                    h(MetaItem, { label: t('panel.permissionLabel'), value: permissionDisplay, title: permission || undefined }),
                  ),
                  h('div', { className: 'dsh-tg-field' },
                    h('label', { htmlFor: 'dsh-tg-when', className: 'dsh-tg-label' }, t('panel.whenLabel')),
                    h('input', {
                      id: 'dsh-tg-when', type: 'datetime-local', className: 'dsh-tg-input', value: when,
                      min: toLocalInput(Math.ceil((Date.now() + 30_000) / 60_000) * 60_000),
                      onChange: (event) => setWhen(event.target.value), disabled: !enabled || busy === 'create',
                    }),
                    h('p', { className: 'dsh-tg-help' }, t('panel.whenHint')),
                  ),
                  blocked ? h('div', { className: 'dsh-tg-inlineNotice', id: 'dsh-tg-blocked' }, blocked) : null,
                  h('div', { className: 'dsh-tg-formActions' },
                    h('button', {
                      type: 'button', className: 'dsh-tg-btn dsh-tg-btnPrimary', disabled: Boolean(blocked) || Boolean(busy),
                      'aria-describedby': blocked ? 'dsh-tg-blocked' : undefined, onClick: () => void create(),
                    }, busy === 'create' ? t('panel.scheduling') : t('panel.schedule')),
                  ),
                  h('p', { className: 'dsh-tg-help', style: { marginTop: 10 } }, t('panel.textOnlyNote')),
                ),
                h('div', { className: 'dsh-tg-side' }, h(TimeStatusCard)),
              ),
              h('section', { className: 'dsh-tg-section' },
                h('div', { className: 'dsh-tg-sectionHead' },
                  h('div', { className: 'dsh-tg-sectionTitleRow' },
                    h('h2', { className: 'dsh-tg-h2' }, t('panel.queueTitle')),
                    h('span', { className: 'dsh-tg-countBadge' }, activeJobs.length),
                  ),
                ),
                activeJobs.length === 0
                  ? h('div', { className: 'dsh-tg-empty' },
                    h(ClockSendGlyph, { size: 28, className: 'dsh-tg-emptyIcon' }),
                    h('p', null, t('panel.queueEmpty')),
                  )
                  : h('div', { className: 'dsh-tg-jobList' },
                    activeJobs.map((job) => h(JobCard, {
                      key: job.id, job, now, busy, onCancel: cancelJob, t, catalogs,
                    })),
                  ),
              ),
              history.length > 0 ? h('section', { className: 'dsh-tg-section' },
                h('div', { className: 'dsh-tg-sectionHead' },
                  h('div', { className: 'dsh-tg-sectionTitleRow' },
                    h('h2', { className: 'dsh-tg-h2' }, t('panel.historyTitle')),
                    h('span', { className: 'dsh-tg-countBadge' }, history.length),
                  ),
                  h('button', {
                    type: 'button', className: 'dsh-tg-btn dsh-tg-btnGhost', disabled: busy === 'clear' || cancelDisabled,
                    onClick: () => void clearFinished(),
                  }, busy === 'clear' ? t('panel.clearing') : t('panel.clearHistory')),
                ),
                h('div', { className: 'dsh-tg-jobList' },
                  history.map((job) => h(JobCard, {
                    key: job.id, job, now, busy, onCancel: cancelJob, t, catalogs,
                  })),
                ),
              ) : null,
            ),
          );
        }

        function SidebarIcon(props) {
          return h(ClockSendGlyph, { size: props.size || 16, className: 'dsh-tg-navIcon' });
        }

        ctx.effect(() => ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay', id: 'time-guard-peak-confirm', order: -100,
        }, PeakConfirmOverlay)), 'time-guard: peak confirmation slot');

        ctx.effect(() => ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main', key: PANEL_ID,
        }, TimeGuardPanel)), 'time-guard: panel slot');

        ctx.effect(() => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: PANEL_ID, order: 15,
          label: () => translate('nav.title'),
        }, SidebarIcon)), 'time-guard: sidebar icon');

        ctx.effect(() => ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section', id: PANEL_ID, order: 26,
          label: () => translate('settings.title'),
        }, TimeGuardSettings)), 'time-guard: settings section');

        ctx.effect(() => ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
          name: 'settings.section.icon', id: PANEL_ID, order: 26,
        }, SidebarIcon)), 'time-guard: settings icon');

        ctx.effect(() => () => {
          disposed = true;
          pendingStore.set(null);
        }, 'time-guard: dispose');
      },
    };
  },
});
