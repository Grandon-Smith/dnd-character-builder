<script setup>

	import {
		calcProficiencyBonus,
		calcAbilityModifier,
	} from "../utils";

	const props = defineProps({
		infoArray: {
			default: () => [],
		},
		infoHeader: String,
		characterLevel: Number,
		savingThrowProfs: Array,
	});

	function calcSavingThrow(key) {
		const mod = calcAbilityModifier(props.infoArray[key]);
		const pb = calcProficiencyBonus(props.characterLevel);
		const proficient = props.savingThrowProfs?.includes(key);

		return proficient ? mod + pb : mod;
	}
</script>

<template>
	<section class="info-block-container panel">
		<h2>{{ infoHeader }}</h2>
		<div class="table-scroll">
			<table class="attacks-table">
				<thead>
					<tr>
						<th>Attack Name</th>
						<th>Attack Bonus</th>
						<th>Damage Roll</th>
					</tr>
				</thead>
				<tbody>
          <tr v-if="!infoArray.length"><td colspan="3">No attacks listed.</td></tr>
					<tr
						v-for="(value, key, i) in infoArray"
						:key="key + i">
						<td>{{ key }}</td>
						<td>{{ value }}</td>
						<td>
							<span>
								{{
									calcAbilityModifier(value) >= 0
										? "+" + calcAbilityModifier(value)
										: calcAbilityModifier(value)
								}}
							</span>
						</td>
						<td>
							{{
								calcSavingThrow(key) >= 0
									? "+" + calcSavingThrow(key)
									: calcSavingThrow(key)
							}}
						</td>
					</tr>
				</tbody>
			</table>
		</div>
	</section>
</template>
