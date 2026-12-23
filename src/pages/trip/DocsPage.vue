<template>
  <q-page class="docs-page">
    <header class="docs-header">
      <div class="docs-header__title">
        <span class="docs-header__label">{{ t('docs.heading') }}</span>
      </div>
      <button
        type="button"
        class="docs-add-btn"
        :aria-label="t('docs.uploadCta')"
        @click="showUpload = true"
      >
        <span class="ms ms--sm" aria-hidden="true">upload</span>
        {{ t('docs.uploadCta') }}
      </button>
    </header>

    <!-- Caveat banner — CLAUDE.md hard rule 5 -->
    <div class="docs-caveat" role="status">
      <span class="ms ms--sm" aria-hidden="true">lock</span>
      {{ t('docs.caveat') }}
    </div>

    <!-- Loading -->
    <div v-if="loading && docs.length === 0" class="docs-loading" role="status">
      <span class="ms ms--sm" aria-hidden="true">hourglass_top</span>
      {{ t('docs.loading') }}
    </div>

    <!-- Error -->
    <p v-else-if="error" class="docs-error" role="alert">{{ error }}</p>

    <!-- Empty -->
    <div v-else-if="docs.length === 0" class="docs-empty" role="status">
      <span class="ms ms--lg" aria-hidden="true">folder_open</span>
      <h2 class="docs-empty__title">{{ t('docs.empty.title') }}</h2>
      <p class="docs-empty__hint">{{ t('docs.empty.hint') }}</p>
      <button
        type="button"
        class="gala-btn gala-btn--primary"
        @click="showUpload = true"
        >{{ t('docs.uploadCta') }}</button
      >
    </div>

    <!-- Grouped list -->
    <template v-else>
      <section
        v-for="group in groupedDocs"
        :key="group.kind"
        class="docs-group"
        :aria-label="t(`docs.kind.${group.kind}`)"
      >
        <h2 class="docs-group__title">
          <span class="ms ms--sm" aria-hidden="true">{{
            kindIcon(group.kind)
          }}</span>
          {{ t(`docs.kind.${group.kind}`) }}
          <span class="docs-group__count">{{ group.docs.length }}</span>
        </h2>
        <ul role="list" class="docs-list">
          <li v-for="doc in group.docs" :key="doc.id" class="docs-item">
            <button
              type="button"
              class="docs-item__open"
              :aria-label="t('docs.openAria', { title: doc.title })"
              :disabled="openingId === doc.id"
              @click="openDoc(doc)"
            >
              <span
                class="docs-item__thumb"
                :class="`docs-item__thumb--${doc.kind}`"
                aria-hidden="true"
              >
                <span class="ms">{{
                  isImage(doc) ? 'image' : 'description'
                }}</span>
              </span>
              <div class="docs-item__text">
                <span class="docs-item__title">{{ doc.title }}</span>
                <span class="docs-item__meta">
                  {{ formatSize(doc.size_bytes) }} · {{ doc.uploader_name }}
                </span>
              </div>
              <span class="ms docs-item__chev" aria-hidden="true"
                >chevron_right</span
              >
            </button>
            <button
              type="button"
              class="docs-item__delete"
              :aria-label="t('docs.deleteAria', { title: doc.title })"
              @click="initiateDelete(doc)"
            >
              <span class="ms ms--sm" aria-hidden="true">delete</span>
            </button>
          </li>
        </ul>
      </section>
    </template>

    <!-- 10s undo bar -->
    <transition name="undo">
      <div v-if="undoDoc" class="undo-bar" role="status">
        <span>{{ t('docs.deleted', { title: undoDoc.title }) }}</span>
        <button type="button" class="undo-bar__btn" @click="undoDelete">
          {{ t('docs.undo') }}
        </button>
      </div>
    </transition>

    <!-- Upload sheet -->
    <q-dialog v-model="showUpload">
      <q-card class="docs-upload-sheet">
        <div class="docs-upload-sheet__handle" aria-hidden="true" />
        <h2 class="docs-upload-sheet__title">{{ t('docs.upload.title') }}</h2>

        <!-- Kind chips -->
        <span class="docs-field-label" id="docs-kind-label">{{
          t('docs.upload.kind')
        }}</span>
        <div
          class="docs-kind-chips"
          role="group"
          aria-labelledby="docs-kind-label"
        >
          <button
            v-for="k in KINDS"
            :key="k"
            type="button"
            class="docs-kind-chip"
            :class="{ 'docs-kind-chip--active': uploadForm.kind === k }"
            :aria-pressed="uploadForm.kind === k"
            @click="uploadForm.kind = k"
          >
            <span class="ms ms--sm" aria-hidden="true">{{ kindIcon(k) }}</span>
            {{ t(`docs.kind.${k}`) }}
          </button>
        </div>

        <!-- Title -->
        <div class="docs-field">
          <label class="docs-field-label" for="docs-title">{{
            t('docs.upload.docTitle')
          }}</label>
          <input
            id="docs-title"
            v-model="uploadForm.title"
            type="text"
            class="gala-input"
            :placeholder="t('docs.upload.titlePlaceholder')"
            :disabled="uploading"
            maxlength="100"
          />
        </div>

        <!-- Note -->
        <div class="docs-field">
          <label class="docs-field-label" for="docs-note">{{
            t('docs.upload.note')
          }}</label>
          <input
            id="docs-note"
            v-model="uploadForm.note"
            type="text"
            class="gala-input"
            :placeholder="t('docs.upload.notePlaceholder')"
            :disabled="uploading"
            maxlength="200"
          />
        </div>

        <!-- File picker -->
        <div class="docs-field">
          <span class="docs-field-label" id="docs-file-label">
            {{ uploadForm.file ? uploadForm.file.name : t('docs.upload.file') }}
          </span>
          <button
            type="button"
            class="docs-pick-btn"
            :aria-labelledby="'docs-file-label'"
            :disabled="uploading"
            @click="fileInput?.click()"
          >
            <span class="ms ms--sm" aria-hidden="true">attach_file</span>
            {{
              uploadForm.file ? t('docs.upload.replace') : t('docs.upload.pick')
            }}
          </button>
          <input
            ref="fileInput"
            type="file"
            accept="image/*,application/pdf"
            class="docs-file-hidden"
            tabindex="-1"
            aria-hidden="true"
            @change="onFilePick"
          />
          <p v-if="uploadForm.file" class="docs-file-meta">
            {{ formatSize(uploadForm.file.size) }} ·
            {{ uploadForm.file.type || t('docs.upload.unknownType') }}
          </p>
        </div>

        <p v-if="uploadError" class="docs-error" role="alert">{{
          uploadError
        }}</p>

        <div class="docs-upload-sheet__actions">
          <button
            type="button"
            class="gala-btn gala-btn--outline"
            :disabled="uploading"
            @click="showUpload = false"
            >{{ t('trip.create.cancel') }}</button
          >
          <button
            type="button"
            class="gala-btn gala-btn--primary"
            :disabled="uploading || !canUpload"
            @click="handleUpload"
          >
            {{ uploading ? t('docs.upload.uploading') : t('docs.upload.cta') }}
          </button>
        </div>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  useTripDocs,
  type TripDoc,
  type DocKind
} from '@/composables/useTripDocs'

const { t } = useI18n()
const route = useRoute()
const tripId = route.params['id'] as string

const KINDS: DocKind[] = ['passport', 'booking', 'waiver', 'insurance', 'other']

const {
  docs,
  loading,
  error,
  listDocs,
  uploadDoc,
  getSignedUrl,
  softDeleteDoc,
  restoreDoc,
  hardDeleteDoc
} = useTripDocs()

const showUpload = ref(false)
const uploading = ref(false)
const uploadError = ref('')
const fileInput = ref<HTMLInputElement | null>(null)

const uploadForm = reactive({
  kind: 'booking' as DocKind,
  title: '',
  note: '',
  file: null as File | null
})

// 10s undo state
const undoDoc = ref<TripDoc | null>(null)
let undoTimer: ReturnType<typeof setTimeout> | null = null
const openingId = ref<string | null>(null)

const canUpload = computed(
  () => uploadForm.title.trim().length > 0 && uploadForm.file !== null
)

const visibleDocs = computed(() => docs.value.filter(d => !d.is_deleted))

const groupedDocs = computed(() => {
  const groups: Record<DocKind, TripDoc[]> = {
    passport: [],
    booking: [],
    waiver: [],
    insurance: [],
    other: []
  }
  for (const d of visibleDocs.value) groups[d.kind].push(d)
  return KINDS.map(kind => ({ kind, docs: groups[kind] })).filter(
    g => g.docs.length > 0
  )
})

function kindIcon(kind: DocKind): string {
  switch (kind) {
    case 'passport':
      return 'badge'
    case 'booking':
      return 'confirmation_number'
    case 'waiver':
      return 'edit_document'
    case 'insurance':
      return 'health_and_safety'
    case 'other':
      return 'folder'
  }
}

function isImage(doc: TripDoc): boolean {
  return doc.mime_type.startsWith('image/')
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function onFilePick(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  uploadForm.file = file
  if (!uploadForm.title.trim()) {
    // Auto-fill title with filename (minus extension) if empty
    const dot = file.name.lastIndexOf('.')
    uploadForm.title = dot > 0 ? file.name.slice(0, dot) : file.name
  }
  uploadError.value = ''
}

async function handleUpload() {
  if (!uploadForm.file || !canUpload.value) return
  // Compress images before upload. PDFs go through unchanged.
  const toUpload = uploadForm.file.type.startsWith('image/')
    ? await compressImage(uploadForm.file)
    : uploadForm.file

  uploading.value = true
  uploadError.value = ''

  const result = await uploadDoc(
    tripId,
    toUpload,
    uploadForm.kind,
    uploadForm.title,
    uploadForm.note.trim() || undefined
  )

  uploading.value = false
  if (!result.ok) {
    uploadError.value =
      result.reason === 'too_large'
        ? t('docs.upload.tooLarge')
        : result.reason === 'empty_file'
          ? t('docs.upload.emptyFile')
          : result.reason === 'not_signed_in'
            ? t('docs.upload.notSignedIn')
            : t('docs.upload.saveError')
    return
  }

  // Reset form, close sheet
  uploadForm.title = ''
  uploadForm.note = ''
  uploadForm.file = null
  showUpload.value = false
}

async function openDoc(doc: TripDoc) {
  openingId.value = doc.id
  const url = await getSignedUrl(doc.file_path)
  openingId.value = null
  if (!url) {
    error.value = t('docs.openError')
    return
  }
  window.open(url, '_blank', 'noopener,noreferrer')
}

function initiateDelete(doc: TripDoc) {
  // Soft delete + 10s undo (CLAUDE.md UX rule)
  undoDoc.value = doc
  void softDeleteDoc(doc.id)
  if (undoTimer) clearTimeout(undoTimer)
  undoTimer = setTimeout(() => {
    if (undoDoc.value) {
      // Permanent purge after window expires
      void hardDeleteDoc(undoDoc.value.id, undoDoc.value.file_path)
      undoDoc.value = null
    }
  }, 10_000)
}

async function undoDelete() {
  if (!undoDoc.value) return
  const ok = await restoreDoc(undoDoc.value.id)
  undoDoc.value = null
  if (undoTimer) {
    clearTimeout(undoTimer)
    undoTimer = null
  }
  if (!ok) error.value = t('docs.undoError')
}

// Shared image compressor — matches AddExpenseSheet's approach so tap-to-
// upload-from-camera works consistently.
function compressImage(file: File, maxDim = 1600): Promise<File> {
  return new Promise(resolve => {
    const img = new Image()
    const src = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(src)
      let { width, height } = img
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width)
          width = maxDim
        } else {
          width = Math.round((width * maxDim) / height)
          height = maxDim
        }
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      canvas.getContext('2d')!.drawImage(img, 0, 0, width, height)
      canvas.toBlob(
        blob => {
          if (!blob) {
            resolve(file)
            return
          }
          resolve(
            new File(
              [blob],
              file.name.replace(/\.(heic|heif|png|webp)$/i, '.jpg'),
              {
                type: 'image/jpeg',
                lastModified: Date.now()
              }
            )
          )
        },
        'image/jpeg',
        0.85
      )
    }
    img.onerror = () => {
      URL.revokeObjectURL(src)
      resolve(file)
    }
    img.src = src
  })
}

onMounted(async () => {
  await listDocs(tripId)
})

onBeforeUnmount(() => {
  // On nav-away, finalise any in-flight undo immediately so the storage
  // object + row are purged without leaving an orphan.
  if (undoDoc.value && undoTimer) {
    clearTimeout(undoTimer)
    void hardDeleteDoc(undoDoc.value.id, undoDoc.value.file_path)
    undoDoc.value = null
  }
})
</script>

<style scoped lang="scss">
.docs-page {
  padding: 16px 20px 96px;
  min-height: 100vh;
  background: var(--gala-papel);
}

.docs-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}
.docs-header__label {
  font-family: var(--gala-font-title);
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--gala-tinta);
  letter-spacing: 0.02em;
}
.docs-add-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 99px;
  border: 1.5px solid var(--gala-tinta);
  background: var(--gala-tinta);
  color: #fff;
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.docs-caveat {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: 8px;
  background: var(--gala-canvas);
  color: var(--gala-muted);
  font-size: 0.75rem;
  margin-bottom: 16px;

  .ms {
    color: var(--gala-muted);
  }
}

.docs-loading,
.docs-error {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px;
  color: var(--gala-muted);
  font-size: 0.875rem;
}
.docs-error {
  color: var(--gala-danger-text);
}

.docs-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 48px 20px;
  text-align: center;

  .ms {
    color: var(--gala-muted);
    font-size: 48px !important;
  }
}
.docs-empty__title {
  font-family: var(--gala-font-title);
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}
.docs-empty__hint {
  font-size: 0.875rem;
  color: var(--gala-muted);
  margin: 0;
}

.docs-group {
  margin-bottom: 20px;
}
.docs-group__title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin: 0 0 8px;
}
.docs-group__count {
  margin-left: 4px;
  font-size: 0.6875rem;
  padding: 2px 6px;
  border-radius: 99px;
  background: var(--gala-card-border);
  color: var(--gala-muted);
}

.docs-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.docs-item {
  position: relative;
  display: flex;
  align-items: stretch;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  overflow: hidden;
}

.docs-item__open {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 6px 10px 10px;
  background: none;
  border: none;
  cursor: pointer;
  text-align: left;
  min-height: 56px;
  min-width: 0;

  &:hover {
    background: var(--gala-papel);
  }
  &:disabled {
    opacity: 0.5;
    cursor: wait;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: -2px;
    border-radius: inherit;
  }
}

.docs-item__thumb {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: var(--gala-papel);
  color: var(--gala-muted);

  .ms {
    font-size: 20px !important;
  }

  &--passport {
    background: rgba(200, 64, 47, 0.1);
    color: var(--gala-jeep);
  }
  &--booking {
    background: rgba(42, 111, 191, 0.1);
    color: var(--gala-dagat);
  }
  &--waiver {
    background: rgba(242, 178, 27, 0.15);
    color: var(--gala-tinta);
  }
  &--insurance {
    background: rgba(38, 122, 76, 0.1);
    color: var(--gala-dahon-text);
  }
}

.docs-item__text {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.docs-item__title {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--gala-tinta);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.docs-item__meta {
  font-size: 0.75rem;
  color: var(--gala-muted);
}
.docs-item__chev {
  color: var(--gala-muted);
  flex-shrink: 0;
  margin-right: 2px;
}

.docs-item__delete {
  width: 44px;
  background: none;
  border: none;
  border-left: 1px solid var(--gala-card-border);
  color: var(--gala-muted);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    color: var(--gala-danger-text);
    background: var(--gala-papel);
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: -2px;
  }
}

// Undo bar
.undo-bar {
  position: fixed;
  bottom: 90px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  background: var(--gala-tinta);
  color: #fff;
  border-radius: 12px;
  font-size: 0.875rem;
  font-weight: 500;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
  white-space: nowrap;
  z-index: 100;
  max-width: calc(100vw - 32px);
  overflow: hidden;
  text-overflow: ellipsis;
}
.undo-bar__btn {
  border: none;
  background: none;
  color: var(--gala-araw);
  font-weight: 700;
  font-size: 0.875rem;
  cursor: pointer;
  min-height: 44px;
  padding: 0 4px;
}
.undo-enter-active,
.undo-leave-active {
  transition:
    opacity 0.2s,
    transform 0.2s;
}
.undo-enter-from,
.undo-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(16px);
}

// Upload sheet
.docs-upload-sheet {
  border-radius: 24px !important;
  padding: 12px 20px 32px;
  background: var(--gala-papel);
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-height: 92vh;
  overflow-y: auto;
}
.docs-upload-sheet__handle {
  width: 36px;
  height: 4px;
  border-radius: 2px;
  background: var(--gala-card-border);
  align-self: center;
}
.docs-upload-sheet__title {
  font-family: var(--gala-font-title);
  font-size: 1.375rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.docs-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.docs-field-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--gala-tinta);
}

.docs-kind-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.docs-kind-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 44px;
  padding: 0 12px;
  border-radius: 99px;
  border: 1.5px solid var(--gala-card-border);
  background: #fff;
  color: var(--gala-muted);
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &--active {
    border-color: var(--gala-tinta);
    background: var(--gala-tinta);
    color: #fff;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.docs-pick-btn {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 10px;
  border: 1.5px dashed var(--gala-card-border);
  background: #fff;
  color: var(--gala-muted);
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:hover {
    border-color: var(--gala-tinta);
    color: var(--gala-tinta);
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.docs-file-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}
.docs-file-meta {
  font-size: 0.75rem;
  color: var(--gala-muted);
  margin: 0;
}

.docs-upload-sheet__actions {
  display: flex;
  gap: 10px;
  margin-top: 4px;
  .gala-btn {
    flex: 1;
  }
}
</style>
