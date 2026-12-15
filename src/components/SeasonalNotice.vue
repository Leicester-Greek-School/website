<template>
  <dialog
    ref="dialog"
    class="notice-overlay"
    aria-labelledby="seasonal-greeting"
    @cancel.prevent="dismiss"
    @keydown.tab.prevent="cycleFocus"
    @pointerdown="pressedBackdrop = $event.target === $event.currentTarget"
    @click.self="pressedBackdrop && dismiss()"
  >
    <template v-if="notice">
      <article class="notice-panel">
        <div ref="layout" class="notice-layout" tabindex="-1">
          <div class="notice-art" aria-hidden="true">
            <img :src="notice.artwork" :style="{ objectPosition: notice.artworkPosition }" alt="">
          </div>
          <div class="notice-copy">
            <img v-if="notice.logo" class="notice-logo" :src="notice.logo" alt="Leicester Greek School">
            <h2 id="seasonal-greeting">{{ notice.greeting }}</h2>
            <dl class="notice-dates">
              <div v-for="entry in notice.dates" :key="entry.label">
                <dt>{{ entry.label }}</dt>
                <dd><time :datetime="entry.date">{{ formatDate(entry.date) }}</time></dd>
              </div>
            </dl>
          </div>
        </div>
        <button ref="closeButton" class="notice-close" type="button" autofocus aria-label="Close notice" @click="dismiss">
          <span aria-hidden="true">&times;</span>
        </button>
      </article>
      <div v-if="notice.effect === 'snow'" class="notice-snow" aria-hidden="true"></div>
    </template>
  </dialog>
</template>

<script>
// Retain dismissals across route changes even if the browser blocks storage.
const dismissed = new Set();
const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'full', timeZone: 'UTC' });
</script>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = defineProps({ notices: { type: Array, required: true } });
const emit = defineEmits(['closed']);
const dialog = ref(null);
const layout = ref(null);
const closeButton = ref(null);
const notice = ref(null);
let timer;
let pressedBackdrop = false;

function cycleFocus() {
  // On short screens keyboard users also need to reach the scrollable content.
  if (document.activeElement === closeButton.value && layout.value.scrollHeight > layout.value.clientHeight) {
    layout.value.focus();
  } else {
    closeButton.value.focus();
  }
}

function formatDate(date) {
  return dateFormat.format(new Date(date)).replace(',', '');
}

function wasDismissed(id) {
  if (dismissed.has(id)) return true;
  try {
    return sessionStorage.getItem('home-notice:' + id) === 'dismissed';
  } catch {
    return false;
  }
}

function dismiss() {
  if (!notice.value) return;
  const { id } = notice.value;
  dismissed.add(id);
  try {
    sessionStorage.setItem('home-notice:' + id, 'dismissed');
  } catch {
    // The in-memory dismissal still applies.
  }
  notice.value = null;
}

function refresh() {
  clearTimeout(timer);
  const now = Date.now();
  let nextChange = Infinity;
  let current = null;
  for (const candidate of props.notices) {
    const start = candidate.startsAt ? Date.parse(candidate.startsAt) : -Infinity;
    const end = Date.parse(candidate.endsAt);
    if (start > now) nextChange = Math.min(nextChange, start);
    if (end > now) nextChange = Math.min(nextChange, end);
    if (!current && start <= now && now < end && !wasDismissed(candidate.id)) current = candidate;
  }
  notice.value = current;
  if (Number.isFinite(nextChange)) {
    timer = setTimeout(refresh, Math.min(nextChange - now, 2147483647));
  }
}

watch(notice, (current) => {
  if (current && !dialog.value.open) dialog.value.showModal();
  if (!current && dialog.value.open) {
    dialog.value.close();
    emit('closed');
  }
}, { flush: 'post' });

onMounted(() => {
  refresh();
  document.addEventListener('visibilitychange', refresh);
});

onBeforeUnmount(() => {
  clearTimeout(timer);
  document.removeEventListener('visibilitychange', refresh);
  if (dialog.value.open) dialog.value.close();
});
</script>

<style scoped>
:global(html:has(.notice-overlay[open])) { overflow: hidden; }

.notice-overlay {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 1rem;
  border: 0;
  background: transparent;
}
.notice-overlay[open] { display: grid; place-items: center; }
.notice-overlay::backdrop { background: rgb(9 21 19 / 80%); }

.notice-panel {
  position: relative;
  width: min(52rem, 100%);
  min-height: 0;
  overflow: hidden;
  border: 1px solid #d4bf91;
  border-radius: 1rem;
  background: #fffaf0;
  box-shadow: 0 1.5rem 5rem #0006;
}
.notice-layout {
  display: grid;
  grid-template-columns: 44% 1fr;
  max-height: calc(100dvh - 2rem - 2px);
  overflow-y: auto;
  overscroll-behavior: contain;
}
.notice-art { position: relative; background: #12271d; }
.notice-art img { position: absolute; width: 100%; height: 100%; object-fit: cover; object-position: center 8%; }
.notice-copy { padding: clamp(2rem, 4vw, 3.5rem); align-self: center; color: #352922; }
.notice-logo { width: 5.25rem; height: auto; margin-bottom: 1.25rem; mix-blend-mode: multiply; }
.notice-copy h2 {
  margin: 0;
  font: 500 clamp(2.4rem, 4vw, 3.5rem)/1.03 Georgia, serif;
  letter-spacing: -.045em;
  color: #590f32;
  text-wrap: balance;
}
.notice-dates { display: grid; gap: .85rem; margin: 1.5rem 0 0; }
.notice-dates > div { padding-top: .75rem; border-top: 1px solid #d8c8ac; }
.notice-dates dt { color: #605448; font-size: .78rem; font-weight: 600; }
.notice-dates dd { margin: .15rem 0 0; font: 500 clamp(1.13rem, 2vw, 1.4rem)/1.25 Georgia, serif; }
.notice-close {
  position: absolute;
  top: .55rem;
  right: .55rem;
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  padding: 0;
  border: 1px solid #c7bbab;
  border-radius: 50%;
  color: #493832;
  background: #fffcf6;
  font: 1.75rem/1 Arial, sans-serif;
}
.notice-close:hover { background: #f0e5d0; }
.notice-close:focus-visible { outline: 3px solid #590f32; outline-offset: 2px; }

.notice-snow { position: fixed; inset: 0; overflow: hidden; pointer-events: none; }
.notice-snow::before, .notice-snow::after {
  content: '';
  position: absolute;
  inset: -180px -30px 0;
  background-image: radial-gradient(circle at 13% 31%, #fff 1.5px, transparent 2px),
    radial-gradient(circle at 53% 73%, #fff 1px, transparent 1.6px),
    radial-gradient(circle at 82% 19%, #fff 2px, transparent 2.6px);
  background-size: 217px 180px;
  opacity: .55;
  animation: snowfall 8s linear infinite;
}
.notice-snow::after {
  background-position: 59px 43px;
  background-size: 293px 180px;
  opacity: .32;
  animation-duration: 13s;
  animation-delay: -5s;
}
@keyframes snowfall {
  from { transform: translateY(0); }
  to { transform: translateY(180px); }
}
@media (prefers-reduced-motion: reduce) {
  .notice-snow::before, .notice-snow::after { animation: none; }
}
@media (max-width: 600px) {
  .notice-panel { max-width: 26rem; }
  .notice-layout { grid-template-columns: 1fr; }
  .notice-art { aspect-ratio: 1.22; }
  .notice-art img { object-position: center top; }
  .notice-copy { padding: 1.25rem 1.5rem 1.5rem; }
  .notice-logo { width: 3.5rem; margin-bottom: .65rem; }
  .notice-copy h2 { font-size: clamp(2rem, 8.3vw, 2.6rem); }
  .notice-dates { gap: .6rem; margin-top: .9rem; }
}
</style>
