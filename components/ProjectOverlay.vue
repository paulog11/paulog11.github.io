<template>
  <div class="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4 sm:p-6">

    <!-- Top Row: Inconspicuous Projects trigger + Atmosphere & Orbit controls -->
    <div class="flex items-start justify-between gap-4">
      <button
        type="button"
        @click="projectsOpen = !projectsOpen"
        class="pointer-events-auto inline-flex items-center gap-2 px-2.5 py-1 rounded border border-paper/15 bg-night/55 text-paper/55 hover:border-lantern/40 hover:text-lantern font-mono text-[11px] tracking-wide backdrop-blur-sm transition-colors"
      >
        <span class="text-lantern/70">≡</span>
        <span>{{ projectsOpen ? 'Close' : 'Projects' }}</span>
      </button>

      <div class="pointer-events-auto flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          @click="$emit('cycle-atmosphere')"
          class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-paper/15 bg-night/55 text-paper/65 hover:border-lantern/40 hover:text-lantern font-mono text-[11px] backdrop-blur-sm transition-colors"
          title="Switch Shinjuku time of day"
        >
          <span>{{ atmosphereIcon }}</span>
          <span>{{ atmosphereLabel }}</span>
        </button>

        <button
          type="button"
          @click="$emit('toggle-orbit')"
          :class="[
            'px-2.5 py-1 rounded border font-mono text-[11px] backdrop-blur-sm transition-colors',
            orbiting
              ? 'border-neon/60 bg-neon/15 text-neon'
              : 'border-paper/15 bg-night/55 text-paper/55 hover:border-paper/35 hover:text-paper',
          ]"
        >
          {{ orbiting ? '● Orbiting' : '○ Orbit' }}
        </button>
      </div>
    </div>

    <!-- On-demand Portfolio Panel -->
    <Transition name="panel">
      <div
        v-if="projectsOpen"
        class="pointer-events-auto fixed inset-0 z-20 flex items-start justify-start p-4 sm:p-6 bg-night/40 backdrop-blur-[2px]"
        @click.self="projectsOpen = false"
      >
        <aside class="w-full max-w-sm max-h-[calc(100vh-3rem)] flex flex-col rounded-lg border border-paper/15 bg-night/90 backdrop-blur-md shadow-2xl overflow-hidden">
          <header class="px-5 pt-5 pb-4 border-b border-paper/10 shrink-0">
            <div class="flex items-start justify-between gap-2">
              <div>
                <h1 class="font-display text-2xl text-lantern tracking-wide">Paulo Gonzales</h1>
                <p class="mt-1 text-xs text-paper/70 font-body">
                  Software engineer · project catalog
                </p>
              </div>
              <button
                type="button"
                @click="projectsOpen = false"
                aria-label="Close projects panel"
                class="px-2 py-0.5 rounded border border-paper/15 text-paper/55 hover:text-lantern hover:border-lantern/40 font-mono text-xs transition-colors"
              >
                ×
              </button>
            </div>
            <div class="mt-3 flex items-center gap-4 text-xs font-mono">
              <a
                href="./projects/profile/"
                class="text-lantern hover:underline underline-offset-4"
              >Profile ↗</a>
              <a
                href="./assets/Paulo_Gonzales_Resume_SoftwareEngineer.pdf"
                download="Paulo_Gonzales_Resume_SoftwareEngineer.pdf"
                class="text-lantern hover:underline underline-offset-4"
              >Resume (PDF) ↓</a>
            </div>
          </header>

          <ul class="flex-1 overflow-y-auto divide-y divide-paper/10 px-2 py-1">
            <li
              v-for="p in projects"
              :key="p.id"
              class="py-2.5 px-3 rounded transition-colors hover:bg-paper/5"
            >
              <a
                v-if="p.status !== 'coming-soon'"
                :href="p.url"
                class="block group"
              >
                <div class="flex items-baseline justify-between gap-2">
                  <span class="font-display text-sm text-paper group-hover:text-lantern transition-colors">
                    {{ p.title }}
                  </span>
                  <span class="font-mono text-[10px] text-paper/40 shrink-0">
                    {{ p.year }}
                  </span>
                </div>
                <p class="mt-0.5 text-xs text-paper/65 line-clamp-1">{{ p.tagline }}</p>
                <p class="mt-1 font-mono text-[10px] text-paper/40">
                  {{ p.category }} · {{ p.tools.join(', ') }}
                </p>
              </a>
            </li>
          </ul>
        </aside>
      </div>
    </Transition>

    <!-- Bottom Row: Camera Presets + Live Rail Legend -->
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div class="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-lg border border-paper/15 bg-night/70 backdrop-blur-md p-1.5">
        <span class="px-2 font-mono text-[10px] uppercase tracking-wider text-paper/45">
          View
        </span>
        <button
          v-for="preset in presets"
          :key="preset.id"
          type="button"
          @click="$emit('select-preset', preset)"
          :class="[
            'px-2.5 py-1 rounded font-mono text-xs transition-colors',
            activePresetId === preset.id
              ? 'bg-lantern/20 text-lantern border border-lantern/50'
              : 'text-paper/70 hover:text-paper hover:bg-paper/5 border border-transparent',
          ]"
        >
          {{ preset.label }}
        </button>
      </div>

      <div class="pointer-events-auto hidden md:flex items-center gap-3 rounded-lg border border-paper/15 bg-night/70 backdrop-blur-md px-3 py-2 font-mono text-[11px] text-paper/70">
        <span class="flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-[#8CE043]" />
          Yamanote
        </span>
        <span class="flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-[#FF7033]" />
          Chūō
        </span>
        <span class="flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-[#FFD447]" />
          Sōbu
        </span>
        <span class="flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-[#00E5FF]" />
          Odakyū / Seibu
        </span>
        <span class="flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-[#E83E8C]" />
          Keiō
        </span>
        <span class="flex items-center gap-1.5 text-paper/55">
          <span class="w-3 border-t border-dashed border-[#F62E36]" />
          Metro
        </span>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  projects: { type: Array, required: true },
  presets: { type: Array, required: true },
  activePresetId: { type: String, required: true },
  orbiting: { type: Boolean, default: false },
  atmosphereMode: { type: String, default: 'midnight' },
  jstLabel: { type: String, default: '' },
})

defineEmits(['select-preset', 'toggle-orbit', 'cycle-atmosphere'])

const projectsOpen = ref(false)

const atmosphereIcon = computed(() => {
  if (props.atmosphereMode === 'dusk') return '◐'
  if (props.atmosphereMode === 'jst') return '◷'
  return '☾'
})

const atmosphereLabel = computed(() => {
  if (props.atmosphereMode === 'dusk') return 'Dusk'
  if (props.atmosphereMode === 'jst') return props.jstLabel || 'Tokyo JST'
  return 'Midnight'
})
</script>

<style scoped>
.panel-enter-active,
.panel-leave-active {
  transition: opacity 0.18s ease;
}
.panel-enter-from,
.panel-leave-to {
  opacity: 0;
}
</style>
