<script setup>
  import { useReferenceStore } from '../../store/referenceStore.js';

  const references = useReferenceStore();
  const props = defineProps({
    character: {
      type: Object,
      required: true,
    },
    background: Object,
    isSubmitting: {
      type: Boolean,
      default: false,
    },
  });

  function formatLabel(key) {
    return key.replaceAll('_', ' ').replace(/^./, first => first.toUpperCase());
  }

  function subclasses(cls) {
    return references.subclasses.filter(option => option.classKey === cls.name);
  }

  function canSpecialize(cls) {
    return cls.level >= references.classByKey(cls.name)?.subclassLevel;
  }

  function addClass() {
    props.character.classes.push({ name: '', subclass: '', level: 1 });
  }

  function removeClass(index) {
    props.character.classes.splice(index, 1);
  }
</script>

<template>
  <fieldset class="defining-traits__identity form-section">
    <legend>Identity</legend>
    <label>Character Name
      <input id="name" v-model="character.name" required maxlength="50" />
    </label>
    <label>Race
      <select id="race" v-model="character.race" @change="character.subrace = ''" required>
        <option v-for="race in references.races" :value="race.key" :key="race.key">
          {{ race.name }}
        </option>
      </select>
    </label>
    <label v-if="references.raceByKey(character.race)?.subraces?.length">Subrace (optional)
      <select id="subrace" v-model="character.subrace">
        <option value="">Select subrace</option>
        <option v-for="subrace in references.raceByKey(character.race).subraces" :key="subrace.key" :value="subrace.key">{{ subrace.name }}</option>
      </select>
    </label>
    <label>Background
      <select id="background" v-model="character.background" required>
        <option v-for="option in references.backgrounds" :value="option.key" :key="option.key">
          {{ option.name }}
        </option>
      </select>
    </label>
    <div v-if="background" class="defining-traits__benefits" aria-live="polite">
      <p>{{ background.description }}</p>
      <p><strong>Skills:</strong> {{ background.autoProficiencies.join(', ') }}</p>
      <p v-if="background.tool_proficiencies.length">
        <strong>Tools:</strong> {{ background.tool_proficiencies.map(formatLabel).join(', ') }}
      </p>
      <p v-if="background.languages.choose"><strong>Languages:</strong> Choose {{ background.languages.choose }}</p>
      <p v-for="gold in background.equipment.filter(item => item.item === 'gold')" :key="gold.item">
        <strong>Starting gold:</strong> {{ gold.amount }} {{ gold.unit }}
      </p>
      <p><strong>Feature:</strong> {{ formatLabel(background.feature) }}</p>
      <p><strong>Equipment:</strong> {{ background.equipment.filter(item => typeof item === 'string').map(formatLabel).join(', ') }}</p>
    </div>
  </fieldset>

  <slot />

  <fieldset class="defining-traits__classes form-section">
    <legend>Classes</legend>
    <div class="defining-traits__class-row" v-for="(cls, index) in character.classes" :key="index">
      <label :for="`class-name-${index}`">Class Name</label>
      <select :id="`class-name-${index}`" v-model="cls.name" required @change="cls.subclass = ''">
        <option value="" disabled>Select class</option>
        <option
          v-for="charClass in references.classes"
          :key="charClass.key"
          :value="charClass.key"
        >
          {{ charClass.name }}
        </option>
      </select>

      <label :for="`class-level-${index}`">Class Level</label>
      <input
        :id="`class-level-${index}`"
        v-model.number="cls.level"
        @input="!canSpecialize(cls) && (cls.subclass = '')"
        type="number"
        min="1"
        required
      />

      <template v-if="canSpecialize(cls)">
        <label :for="`class-subclass-${index}`">Subclass (optional)</label>
        <select :id="`class-subclass-${index}`" v-model="cls.subclass">
          <option value="">Select subclass</option>
          <option v-if="cls.subclass && !subclasses(cls).some(s => s.name === cls.subclass)">{{ cls.subclass }}</option>
          <option v-for="option in subclasses(cls)" :key="option.key" :value="option.name">
            {{ option.name }}
          </option>
        </select>
      </template>

      <button
        v-if="character.classes.length > 1"
        :disabled="isSubmitting"
        class="button button--secondary button--compact"
        type="button"
        @click="removeClass(index)"
      >
        Remove
      </button>
    </div>
    <button :disabled="isSubmitting" class="button button--secondary button--compact" type="button" @click="addClass">
      Add Class
    </button>
  </fieldset>
</template>

<style scoped>
  .defining-traits__identity label { min-width: 0; }
  .defining-traits__identity :is(select, input) { margin-top: .25rem; font-weight: normal; }
  .defining-traits__benefits {
    grid-column: 1 / -1;
    margin-top: .65rem;
    padding: .75rem 1rem;
    background: var(--sage);
    border-left: 3px solid var(--gold);
    display: flex;
    flex-wrap: wrap;
    gap: .2rem 1.4rem;
  }
  .defining-traits__benefits p:is(:first-child, :last-child) { flex-basis: 100%; }
  .defining-traits__class-row { margin-bottom: .75rem; }
  @media (min-width: 45rem) {
    .defining-traits__identity, .defining-traits__class-row { display: grid; gap: 0 1rem; align-items: end; }
    .defining-traits__identity { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .defining-traits__class-row { grid-template-columns: 1fr 7rem 1.35fr auto; }
    .defining-traits__class-row label { grid-row: 1; }
    .defining-traits__class-row :is(input, select, button) { grid-row: 2; }
    .defining-traits__class-row button { grid-column: -2; }
  }
</style>
