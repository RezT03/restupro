<script setup>
import { computed, reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { areas } from '@/data/areas'
import { whatsappLink, useSettings } from '../utils/settings'
import {
  GUEST_PRESETS,
  SIMULATOR_EVENTS,
  SIMULATOR_VENUES,
  recommendPackage,
} from '../utils/simulator'

const props = defineProps({
  initialAreaSlug: { type: String, default: '' },
  eyebrow: { type: String, default: 'Simulator paket · 3 langkah' },
  heading: { type: String, default: 'Belum yakin perlengkapan apa saja yang dibutuhkan?' },
})

const { settings } = useSettings()
const defaultArea = areas.some((a) => a.slug === props.initialAreaSlug)
  ? props.initialAreaSlug
  : 'wonosobo'

const step = ref(1)
const form = reactive({
  eventType: '',
  guests: 300,
  venue: 'outdoor',
  areaSlug: defaultArea,
  includeLed: false,
  includeDecor: false,
  includeEo: false,
})

const steps = [
  { n: 1, label: 'Jenis acara' },
  { n: 2, label: 'Tamu & venue' },
  { n: 3, label: 'Kota acara' },
]

const result = computed(() =>
  recommendPackage(
    {
      eventType: form.eventType || 'hajatan',
      guests: form.guests,
      venue: form.venue,
      areaSlug: form.areaSlug,
      includeLed: form.includeLed,
      includeDecor: form.includeDecor,
      includeEo: form.includeEo,
    },
    areas,
  ),
)

const waHref = computed(() => whatsappLink(settings.value, result.value.waMessage))

function selectEvent(id) {
  form.eventType = id
}

function goTo(next) {
  step.value = Math.min(Math.max(next, 1), 3)
}

function goNextFromStep1() {
  if (!form.eventType) form.eventType = 'hajatan'
  goTo(2)
}
</script>

<template>
  <section class="simulator section" id="simulator-paket" data-block="simulator">
    <div class="wrap">
      <div class="simulator__head" v-reveal>
        <p class="eyebrow">{{ eyebrow }}</p>
        <h2 class="h2">{{ heading }}</h2>
        <p class="simulator__lead">
          Jawab tiga pertanyaan singkat berikut untuk melihat perkiraan kombinasi perlengkapan yang
          cocok. Hasilnya langsung bisa dikirim ke tim kami via WhatsApp sebagai brief awal.
        </p>
      </div>

      <div class="simulator__box">
        <ol class="simulator__steps" aria-label="Langkah simulator">
          <li
            v-for="s in steps"
            :key="s.n"
            :class="{ 'is-active': step === s.n, 'is-done': step > s.n }"
          >
            <button type="button" @click="goTo(s.n)">
              <span class="simulator__step-num">{{ s.n }}</span>
              <span>{{ s.label }}</span>
            </button>
          </li>
        </ol>

        <!-- LANGKAH 1 -->
        <div v-show="step === 1" class="simulator__panel" data-step="1">
          <h3 class="simulator__q">1. Acara apa yang akan Anda selenggarakan?</h3>
          <div class="simulator__choices simulator__choices--3">
            <button
              v-for="ev in SIMULATOR_EVENTS"
              :key="ev.id"
              type="button"
              class="simulator__choice"
              :class="{ 'is-selected': form.eventType === ev.id }"
              :aria-pressed="form.eventType === ev.id ? 'true' : 'false'"
              @click="selectEvent(ev.id)"
            >
              <strong>{{ ev.label }}</strong>
            </button>
          </div>
          <div class="simulator__nav">
            <span class="simulator__hint">Pilih satu jenis acara untuk melanjutkan.</span>
            <button type="button" class="btn btn--primary" @click="goNextFromStep1">
              Lanjut ke langkah 2 <span class="btn__arrow" aria-hidden="true">→</span>
            </button>
          </div>
        </div>

        <!-- LANGKAH 2 -->
        <div v-show="step === 2" class="simulator__panel" data-step="2">
          <h3 class="simulator__q">2. Berapa jumlah tamu dan bagaimana venue-nya?</h3>
          <div class="simulator__grid2">
            <div>
              <label class="simulator__label" for="sim-guests">Perkiraan jumlah tamu</label>
              <input
                id="sim-guests"
                v-model.number="form.guests"
                type="number"
                min="20"
                max="10000"
                step="10"
                class="simulator__input"
              />
              <div class="simulator__chips">
                <button
                  v-for="preset in GUEST_PRESETS"
                  :key="preset"
                  type="button"
                  class="simulator__chip"
                  :class="{ 'is-selected': Number(form.guests) === preset }"
                  @click="form.guests = preset"
                >
                  {{ preset }}
                </button>
              </div>
            </div>
            <div>
              <span class="simulator__label">Lokasi acara (venue)</span>
              <div class="simulator__venues">
                <label
                  v-for="v in SIMULATOR_VENUES"
                  :key="v.id"
                  class="simulator__venue"
                  :class="{ 'is-selected': form.venue === v.id }"
                >
                  <input v-model="form.venue" type="radio" name="sim-venue" :value="v.id" />
                  <span>{{ v.label }}</span>
                </label>
              </div>
            </div>
          </div>
          <fieldset class="simulator__extras">
            <legend class="simulator__label">Kebutuhan tambahan (opsional)</legend>
            <label class="simulator__extra">
              <input v-model="form.includeLed" type="checkbox" /> LED screen / videotron
            </label>
            <label class="simulator__extra">
              <input v-model="form.includeDecor" type="checkbox" /> Dekorasi custom
            </label>
            <label class="simulator__extra">
              <input v-model="form.includeEo" type="checkbox" /> Tim Event Organizer (EO)
            </label>
          </fieldset>
          <div class="simulator__nav">
            <button type="button" class="btn btn--ghost" @click="goTo(1)">← Kembali</button>
            <button type="button" class="btn btn--primary" @click="goTo(3)">
              Lanjut pilih kota <span class="btn__arrow" aria-hidden="true">→</span>
            </button>
          </div>
        </div>

        <!-- LANGKAH 3 + HASIL -->
        <div v-show="step === 3" class="simulator__panel" data-step="3">
          <h3 class="simulator__q">3. Di kota atau kabupaten mana acara berlangsung?</h3>
          <div class="simulator__choices simulator__choices--3 simulator__areas">
            <button
              v-for="area in areas"
              :key="area.slug"
              type="button"
              class="simulator__choice"
              :class="{ 'is-selected': form.areaSlug === area.slug }"
              :aria-pressed="form.areaSlug === area.slug ? 'true' : 'false'"
              @click="form.areaSlug = area.slug"
            >
              <strong>{{ area.name }}</strong>
            </button>
          </div>

          <div class="simulator__result" aria-live="polite">
            <div class="simulator__result-head">
              <p class="eyebrow">Rekomendasi awal</p>
              <h3>{{ result.summary }}</h3>
              <p class="simulator__disclaimer">
                Perkiraan ini adalah panduan awal kebutuhan, bukan penawaran harga final. Jumlah unit
                & ukuran pasti dikonfirmasi tim kami setelah mengetahui tanggal, layout venue, dan
                durasi acara.
              </p>
            </div>
            <ul class="simulator__list">
              <li v-for="spec in result.specs" :key="spec.itemSlug" class="simulator__item">
                <div class="simulator__item-body">
                  <div class="simulator__item-title">
                    <h4>{{ spec.label }}</h4>
                    <span class="simulator__level" :class="{ 'is-main': spec.level === 'Utama' }">
                      {{ spec.level }}
                    </span>
                  </div>
                  <p>{{ spec.detail }}</p>
                </div>
                <RouterLink :to="spec.to" class="text-link simulator__item-link">
                  Detail {{ result.areaName }} <span aria-hidden="true">→</span>
                </RouterLink>
              </li>
            </ul>

            <div class="simulator__cta">
              <a
                :href="waHref"
                target="_blank"
                rel="noopener noreferrer"
                data-wa-placement="simulator"
                class="btn btn--primary"
              >
                Kirim brief ini ke WhatsApp <span class="btn__arrow" aria-hidden="true">↗</span>
              </a>
              <RouterLink to="/pricelist" class="btn btn--ghost">
                Lihat pricelist paket
              </RouterLink>
            </div>
          </div>

          <div class="simulator__nav">
            <button type="button" class="btn btn--ghost" @click="goTo(2)">← Ubah tamu & venue</button>
            <button type="button" class="simulator__reset" @click="goTo(1)">Ulangi dari awal</button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped src="./css/PackageSimulator.css"></style>
