<script setup>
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

  function addFeat() {
    props.character.feats.push('');
  }

  function removeFeat(index) {
    props.character.feats.splice(index, 1);
  }
</script>

<template>
  <fieldset>
    <legend>Feats</legend>
    <div class="feat-row" v-for="(feat, index) in character.feats" :key="`feat-${index}`">
      <label :for="`feat-${index}`">Feat</label>
      <select :id="`feat-${index}`" v-model="character.feats[index]" required>
        <option value="" disabled>Select feat</option>
        <option
          v-for="featOption in featOptions"
          :key="featOption.key"
          :value="featOption.key"
        >
          {{ featOption.name }}
        </option>
      </select>
      <button
        :disabled="isSubmitting"
        class="secondary"
        type="button"
        @click="removeFeat(index)"
      >
        Remove
      </button>
    </div>
    <button :disabled="isSubmitting" class="secondary" type="button" @click="addFeat">
      Add Feat
    </button>
  </fieldset>

  <fieldset class="skills">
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

    <div v-for="skill in availableSkills" :key="skill" class="skill">
      <label>
        <input
          type="checkbox"
          :value="skill"
          v-model="character.skillProficiencies"
          :disabled="
            disableUnselected && !character.skillProficiencies.includes(skill)
          "
        />
        {{ skill }}
      </label>
    </div>
  </fieldset>
</template>
