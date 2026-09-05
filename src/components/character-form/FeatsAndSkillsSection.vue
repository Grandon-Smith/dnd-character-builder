<script setup>
  import { Button } from '@/components/ui/button';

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
    <div v-for="(feat, index) in character.feats" :key="`feat-${index}`">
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
      <Button
        :disabled="isSubmitting"
        variant="outline"
        size="sm"
        type="button"
        @click="removeFeat(index)"
      >
        Remove
      </Button>
    </div>

    <Button :disabled="isSubmitting" variant="outline" type="button" @click="addFeat">
      Add Feat
    </Button>
  </fieldset>

  <fieldset>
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
          {{ skill }} (granted by class)
        </li>
      </ul>
    </div>

    <div v-for="skill in availableSkills" :key="skill" class="skill-choice-row">
      <label>
        <input
          type="checkbox"
          :value="skill"
          v-model="character.skillProficiencies"
          :disabled="disableUnselected && !character.skillProficiencies.includes(skill)"
        />
        {{ skill }}
      </label>
    </div>
  </fieldset>
</template>

<style scoped>
  .skill-choice-row {
    margin-bottom: 0.375rem;
  }
</style>
