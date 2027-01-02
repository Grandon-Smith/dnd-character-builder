<script setup>
import { computed, nextTick, ref, watch } from "vue";

const props = defineProps({
  currentHP: Number,
  maxHP: Number,
  tempHP: Number,
  isSaving: Boolean,
});

const emit = defineEmits(["save-hit-points"]);

// Local draft tracks the slider value without immediately persisting.
const draftCurrentHP = ref(props.currentHP ?? 0);
const isEditingCurrentHP = ref(false);
const currentHpInputRef = ref(null);
const sliderShellRef = ref(null);
const isDraggingHandle = ref(false);

// Keep draft in sync when the parent pushes new data (e.g. after server save).
watch(
  () => props.currentHP,
  (value) => {
    draftCurrentHP.value = value ?? 0;
  },
);

const barWidthPercent = computed(() => {
  if (!props.maxHP) return 0;
  return Math.min(100, Math.floor((draftCurrentHP.value / props.maxHP) * 100));
});

const handleLeftPercent = computed(() => {
  if (!props.maxHP) return 0;
  return Math.min(100, Math.max(0, (draftCurrentHP.value / props.maxHP) * 100));
});

function clampCurrentHP(value) {
  const parsed = Number.parseInt(value, 10);

  if (!Number.isFinite(parsed)) {
    return 0;
  }

  return Math.min(props.maxHP ?? 0, Math.max(0, parsed));
}

// Emit only on mouseup / touchend so we don't hammer the server on every tick.
function onSliderChange() {
  draftCurrentHP.value = clampCurrentHP(draftCurrentHP.value);

  emit("save-hit-points", {
    current: draftCurrentHP.value,
    max: props.maxHP,
    temporary: props.tempHP ?? 0,
  });
}

async function startEditCurrentHP() {
  if (props.isSaving) {
    return;
  }

  isEditingCurrentHP.value = true;
  await nextTick();
  currentHpInputRef.value?.focus();
  currentHpInputRef.value?.select();
}

function finishEditCurrentHP() {
  isEditingCurrentHP.value = false;
  onSliderChange();
}

function onCurrentHpInputKeydown(event) {
  if (event.key === "Enter") {
    finishEditCurrentHP();
  }
}

function setCurrentFromPointer(clientX) {
  if (!sliderShellRef.value || !props.maxHP) {
    return;
  }

  const rect = sliderShellRef.value.getBoundingClientRect();
  const relativeX = Math.min(rect.width, Math.max(0, clientX - rect.left));
  const percent = rect.width ? relativeX / rect.width : 0;
  const nextValue = Math.round(percent * props.maxHP);
  draftCurrentHP.value = clampCurrentHP(nextValue);
}

function onHandlePointerMove(event) {
  if (!isDraggingHandle.value) {
    return;
  }

  setCurrentFromPointer(event.clientX);
}

function stopHandleDrag() {
  if (!isDraggingHandle.value) {
    return;
  }

  isDraggingHandle.value = false;
  window.removeEventListener("pointermove", onHandlePointerMove);
  window.removeEventListener("pointerup", stopHandleDrag);
  window.removeEventListener("pointercancel", stopHandleDrag);
  onSliderChange();
}

function startHandleDrag(event) {
  if (props.isSaving) {
    return;
  }

  isDraggingHandle.value = true;
  setCurrentFromPointer(event.clientX);
  window.addEventListener("pointermove", onHandlePointerMove);
  window.addEventListener("pointerup", stopHandleDrag);
  window.addEventListener("pointercancel", stopHandleDrag);
}
</script>

<template>
  <div class="health-bar">
    <h3>Health</h3>

    <div ref="sliderShellRef" class="health-bar__slider">
      <div class="health-bar__track">
        <div
          class="health-bar__fill"
          :style="{ width: barWidthPercent + '%' }"
        />

        <div class="health-bar__overlay">
          <template v-if="isEditingCurrentHP">
            <input
              ref="currentHpInputRef"
              v-model.number="draftCurrentHP"
              class="health-bar__input"
              type="number"
              :min="0"
              :max="maxHP"
              :disabled="isSaving"
              @blur="finishEditCurrentHP"
              @keydown="onCurrentHpInputKeydown"
            />
          </template>
          <template v-else>
            <button
              type="button"
              class="health-bar__edit"
              :disabled="isSaving"
              @click="startEditCurrentHP"
            >
              {{ draftCurrentHP }}
            </button>
          </template>
          <span> / {{ maxHP }}</span>
          <span v-if="tempHP"> (+{{ tempHP }} temp)</span>
        </div>
      </div>

      <button
        type="button"
        class="health-bar__handle"
        aria-label="Drag to adjust health"
        :style="{ left: handleLeftPercent + '%' }"
        :disabled="isSaving"
        @pointerdown.prevent="startHandleDrag"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
.health-bar {
  padding: 0 0.25rem;
}

.health-bar__slider {
  position: relative;
  margin-top: 0.5rem;
  width: 100%;
  padding-bottom: 1rem;
}

.health-bar__track {
  background-color: #4c362d;
  position: relative;
  height: 1.75rem;
  width: 100%;
  border-radius: 0.25rem;
  overflow: hidden;

  .health-bar__fill {
    background: linear-gradient(#ac3829, var(--red));
    height: 100%;
    transition: width 0.15s ease;
  }
}

.health-bar__overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.2rem;
  color: #fff;
  font-weight: 700;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);
  z-index: 1;
  pointer-events: none;
}

.health-bar__edit {
  background: transparent;
  border: 0;
  color: inherit;
  font: inherit;
  font-weight: inherit;
  cursor: pointer;
  text-decoration: underline;
  pointer-events: auto;
  padding: 0;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.7;
  }
}

.health-bar__input {
  width: 4rem;
  text-align: center;
  border: 1px solid rgba(255, 255, 255, 0.8);
  border-radius: 0.25rem;
  background: rgba(0, 0, 0, 0.35);
  color: #fff;
  font: inherit;
  pointer-events: auto;
  padding: 0.05rem 0.2rem;
}

.health-bar__handle {
  position: absolute;
  top: 1.45rem;
  touch-action: none;
  width: 0.8rem;
  height: 0.8rem;
  border-radius: 50%;
  background: #fff;
  border: 2px solid var(--red);
  transform: translateX(-50%);
  cursor: grab;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.25);
  z-index: 2;

  &:active {
    cursor: grabbing;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.7;
  }
}
</style>
