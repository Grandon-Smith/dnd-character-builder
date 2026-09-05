<script setup>
  import { Button } from '@/components/ui/button';

  const props = defineProps({
    character: {
      type: Object,
      required: true,
    },
    classOptions: {
      type: Array,
      required: true,
    },
    raceOptions: {
      type: Array,
      required: true,
    },
    isSubmitting: {
      type: Boolean,
      default: false,
    },
  });

  function addClass() {
    props.character.classes.push({ name: '', subclass: '', level: 1 });
  }

  function removeClass(index) {
    props.character.classes.splice(index, 1);
  }
</script>

<template>
  <fieldset>
    <legend>Defining Traits</legend>

    <label for="name">Character Name</label>
    <input id="name" v-model="character.name" required maxlength="50" />

    <label for="race">Race</label>
    <select id="race" v-model="character.race" required>
      <option v-for="race in raceOptions" :value="race.key" :key="race.key">
        {{ race.name }}
      </option>
    </select>

    <div class="classes-group">
      <label>Classes</label>
      <div v-for="(cls, index) in character.classes" :key="index">
        <label :for="`class-name-${index}`">Class Name</label>
        <select :id="`class-name-${index}`" v-model="cls.name" required>
          <option
            v-for="charClass in classOptions"
            :key="charClass.key"
            :value="charClass.key"
          >
            {{ charClass.name }}
          </option>
        </select>

        <label :for="`class-subclass-${index}`">Subclass (optional)</label>
        <input
          :id="`class-subclass-${index}`"
          v-model="cls.subclass"
          type="text"
          maxlength="80"
        />

        <label :for="`class-level-${index}`">Class Level</label>
        <input
          :id="`class-level-${index}`"
          v-model.number="cls.level"
          type="number"
          min="1"
          required
        />

        <Button
          :disabled="isSubmitting"
          variant="outline"
          size="sm"
          type="button"
          @click="removeClass(index)"
        >
          Remove
        </Button>
      </div>

      <Button :disabled="isSubmitting" variant="outline" type="button" @click="addClass">
        Add Class
      </Button>
    </div>
  </fieldset>
</template>
