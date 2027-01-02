<script setup>
  import { computed } from 'vue';
  const props = defineProps({
    character: {
      type: Object,
      required: true,
    },
    featOptions: {
      type: Array,
      required: true,
    },
    autoSkills: {
      type: Array,
      required: true,
    },
    availableSkills: {
      type: Array,
      required: true,
    },
    maxSkillChoices: {
      type: Number,
      required: true,
    },
    selectedSkillCount: {
      type: Number,
      required: true,
    },
    disableUnselected: {
      type: Boolean,
      required: true,
    },
    isSubmitting: {
      type: Boolean,
      default: false,
    },
  });

  const selected = computed(() => props.character.feats.map(key =>
    props.featOptions.find(feat => feat.key === key) || { key, name: key }));

  function addFeat(event) {
    const key = event.target.value;
    event.target.value = '';
    const feat = props.featOptions.find(option => option.key === key);
    if (!feat?.eligible || props.character.feats.includes(key)) return;
    props.character.feats.push(key);
    const choices = feat.bonuses?.abilities?.choices;
    if (choices?.length === 1) props.character.featAbilityChoices[key] = choices[0];
  }

  function removeFeat(key) {
    props.character.feats = props.character.feats.filter(feat => feat !== key);
    delete props.character.featAbilityChoices[key];
  }
</script>

<template>
  <fieldset class="feat-picker form-section">
    <legend>Feats</legend>
    <label for="add-feat">Add a feat</label>
    <select class="feat-picker__select" id="add-feat" :disabled="isSubmitting" @change="addFeat">
      <option value="">Select feat</option>
      <option v-for="feat in featOptions" :key="feat.key" :value="feat.key" :disabled="!feat.eligible || character.feats.includes(feat.key)">
        {{ feat.name }}{{ feat.requirement ? ` (requires ${feat.requirement})` : '' }}
      </option>
    </select>
    <article v-for="feat in selected" :key="feat.key" class="feat-card">
      <button type="button" class="feat-card__remove" :aria-label="`Remove ${feat.name}`" :disabled="isSubmitting" @click="removeFeat(feat.key)">×</button>
      <h3>{{ feat.name }}</h3>
      <p v-if="feat.eligible === false" role="alert">Requires {{ feat.requirement }}. Meet the requirement or remove this feat before saving.</p>
      <p>{{ feat.description }}</p>
      <details v-if="feat.details?.length"><summary>Feat details</summary><ul><li v-for="detail in feat.details" :key="detail">{{ detail }}</li></ul></details>
      <template v-if="feat.bonuses?.abilities">
        <template v-if="feat.bonuses.abilities.choices.length > 1">
          <label :for="`bonus-${feat.key}`">Ability increase (+{{ feat.bonuses.abilities.amount }}, up to 20)</label>
          <select class="feat-card__ability" :id="`bonus-${feat.key}`" v-model="character.featAbilityChoices[feat.key]" required>
            <option :value="undefined" disabled>Choose ability</option>
            <option v-for="ability in feat.bonuses.abilities.choices" :key="ability" :value="ability">{{ ability }}</option>
          </select>
        </template>
        <p v-else>+{{ feat.bonuses.abilities.amount }} {{ feat.bonuses.abilities.choices[0] }} (up to 20)</p>
      </template>
    </article>
  </fieldset>

  <fieldset class="skill-picker form-section">
    <legend>Skill Proficiencies</legend>

    <p>
      Choose {{ maxSkillChoices }} skills
      <strong>{{ selectedSkillCount }}/{{ maxSkillChoices }}</strong>
      selected
    </p>

    <div v-if="autoSkills.length">
      <p><strong>Automatic Proficiencies:</strong></p>
      <ul>
        <li v-for="skill in autoSkills" :key="`auto-${skill}`">
          {{ skill }}
        </li>
      </ul>
    </div>

    <div class="skill-picker__choices u-auto-grid">
      <label v-for="skill in availableSkills" :key="skill" class="skill-picker__choice">
        <input
          class="skill-picker__input u-visually-hidden"
          type="checkbox"
          :value="skill"
          v-model="character.skillProficiencies"
          :disabled="
            disableUnselected && !character.skillProficiencies.includes(skill)
          "
        />
        <span class="skill-picker__button">
          <span aria-hidden="true" class="skill-picker__check">✓</span>{{ skill }}
        </span>
      </label>
    </div>
  </fieldset>
</template>

<style scoped>
.feat-picker__select { max-width: 28rem; }
.feat-card { position: relative; margin-top: .75rem; padding: .85rem 3rem .85rem 1rem; border: 1px solid var(--line); border-radius: .4rem; }
.feat-card__remove { position: absolute; right: .5rem; top: .5rem; width: 2rem; height: 2rem; }
.feat-card__ability { max-width: 15rem; }
.skill-picker__choices { --column-min: 11rem; margin-top: .75rem; }
.skill-picker__choice { position: relative; margin: 0; }
.skill-picker__button {
  display: flex;
  align-items: center;
  gap: .5rem;
  min-height: 2.75rem;
  padding: .45rem .75rem;
  background: #eee2c5;
  border: 1px solid var(--line);
  border-radius: .4rem;
  cursor: pointer;
}
.skill-picker__check { visibility: hidden; }
.skill-picker__input:enabled + .skill-picker__button:hover { border-color: var(--red); }
.skill-picker__input:checked + .skill-picker__button { background: var(--red); color: #fff6dc; }
.skill-picker__input:checked + .skill-picker__button .skill-picker__check { visibility: visible; }
.skill-picker__input:focus-visible + .skill-picker__button { outline: var(--focus-ring); outline-offset: 2px; }
.skill-picker__input:disabled + .skill-picker__button { opacity: .6; cursor: not-allowed; }
</style>
