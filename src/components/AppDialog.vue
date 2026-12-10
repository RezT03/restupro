<script setup>
import { nextTick, ref, watch } from 'vue'
import { dialogState, settleDialog } from '@/utils/dialog'

const card = ref(null)
const input = ref(null)

function cancel() {
  settleDialog(null)
}

function confirm() {
  if (dialogState.mode === 'prompt') {
    const value = String(dialogState.value ?? '')
    const message = dialogState.validate ? dialogState.validate(value) : ''
    if (message) {
      dialogState.error = message
      return
    }
    settleDialog(value)
    return
  }
  settleDialog(true)
}

function onInput() {
  if (dialogState.error) dialogState.error = ''
}

function onKeydown(event) {
  if (event.key === 'Escape') {
    event.preventDefault()
    cancel()
  }
}

watch(
  () => dialogState.open,
  async (open) => {
    if (!open) return
    await nextTick()
    if (dialogState.mode === 'prompt') {
      input.value?.focus()
      input.value?.select()
    } else {
      card.value?.focus()
    }
  },
)
</script>

<template>
  <Teleport v-if="dialogState.open" to="body">
    <div class="app-dialog" @click.self="cancel" @keydown="onKeydown">
      <div
        ref="card"
        class="app-dialog__card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="app-dialog-title"
        tabindex="-1"
      >
        <div class="app-dialog__icon" :class="{ 'is-danger': dialogState.danger }">
          <i
            class="fa-solid"
            :class="dialogState.danger ? 'fa-triangle-exclamation' : 'fa-circle-question'"
            aria-hidden="true"
          ></i>
        </div>

        <h2 id="app-dialog-title" class="app-dialog__title">{{ dialogState.title }}</h2>
        <p v-if="dialogState.message" class="app-dialog__message">{{ dialogState.message }}</p>

        <label v-if="dialogState.mode === 'prompt'" class="app-dialog__field">
          <span>{{ dialogState.label }}</span>
          <input
            ref="input"
            v-model="dialogState.value"
            type="text"
            :placeholder="dialogState.placeholder"
            @input="onInput"
            @keydown.enter.prevent="confirm"
          />
        </label>
        <p v-if="dialogState.error" class="app-dialog__error" role="alert">
          {{ dialogState.error }}
        </p>

        <div class="app-dialog__actions">
          <button
            v-if="dialogState.cancelLabel"
            type="button"
            class="app-dialog__btn"
            @click="cancel"
          >
            {{ dialogState.cancelLabel }}
          </button>
          <button
            type="button"
            class="app-dialog__btn"
            :class="dialogState.danger ? 'is-danger' : 'is-primary'"
            @click="confirm"
          >
            {{ dialogState.confirmLabel }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped src="./css/AppDialog.css"></style>
