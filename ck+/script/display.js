const genderIcons = ["∅", "♀", "♂"];

var menuOpen;
var playerMoveVariants = [-1, -1, -1, -1];
var enemyMoveVariants = [-1, -1, -1, -1];
var playerAbilityVariant = -1;
var enemyAbilityVariant = -1;

function displayCalcPokemon(root, poke, opponent, right) {
	var player = !right;
	var p = pokemonByName.get(poke.name);
	var attackerStages = getStages("player-stages");
	var defenderStages = getStages("enemy-stages");
	if (!player) {
		var attackerStages = getStages("enemy-stages");
		var defenderStages = getStages("player-stages");
	}
	var attacker = BattlePoke.of(player, poke, attackerStages);
	var defender = BattlePoke.of(!player, opponent, defenderStages);

	root.getElementsByClassName("poke-name")[0].innerHTML = pokeLink(p);
	if (poke.transformStats) {
		root.getElementsByClassName("poke-name")[0].innerHTML = pokeLink(pokemonByName.get("ditto"));
	}
	root.getElementsByClassName("poke-level")[0].innerHTML = "Lvl " + poke.level;
	root.getElementsByClassName("poke-item")[0].innerHTML = itemLink(poke.item);
	root.getElementsByClassName("poke-icon")[0].innerHTML = '<img draggable="false" src="' + getPokeImage(poke, "large") + '">';
	root.getElementsByClassName("poke-gender")[0].innerHTML = genderIcons[getGender(poke)];
	if (right && root.getElementsByClassName("experience").length > 0) {
		var inner = `<center><div>Experience Split</div>`;
		for (var i = 2; i < 7; i++) {
			inner += `<div class="meek">` + getDroppedExperience(poke, i, true) + " exp to " + i + " Pokemon</div>";
		}
		inner += `<br><div class="meek">${getDroppedExperience(poke, 1, false)} exp from a wild</div>`;
		inner += `</center>`
		root.getElementsByClassName("experience")[0].innerHTML = `<span class="meek tooltip-container">(${getDroppedExperience(poke, 1, true)} exp)<div class="tooltip">${inner}</div></span>`;
	}
	var hp = 10;
	if (opponent) {
		hp = getPokeStat(opponent, "hp");
	}
	var status = "none";
	var enemyStatus = "none";
	var myHp = getPokeStat(poke, "hp");
	if (root.getElementsByClassName("status-select")[0]) {
		status = root.getElementsByClassName("status-select")[0].value;
		enemyStatus = document.getElementById("opponent").getElementsByClassName("status-select")[0].value;
		if (!player) {
			enemyStatus = document.getElementById("player").getElementsByClassName("status-select")[0].value;
		}
	}

	document.getElementById("player-current-level").value = myPoke.level;

	var cHp = document.getElementsByClassName("player-current-hp")[0];
	var oHp = document.getElementsByClassName("enemy-current-hp")[0];
	if (!player) {
		cHp = document.getElementsByClassName("enemy-current-hp")[0];
		oHp = document.getElementsByClassName("player-current-hp")[0];
	}
	if (cHp.value == "") {
		cHp.value = myHp;
	}

	var myCurrentHp = cHp.value;
	var opponentCurrentHp = oHp.value;

	displayCalcStat(root.getElementsByClassName("calc-hp")[0], attacker, "hp");
	displayCalcStat(root.getElementsByClassName("calc-atk")[0], attacker, "atk");
	displayCalcStat(root.getElementsByClassName("calc-def")[0], attacker, "def");
	displayCalcStat(root.getElementsByClassName("calc-spa")[0], attacker, "spa");
	displayCalcStat(root.getElementsByClassName("calc-spd")[0], attacker, "spd");
	displayCalcStat(root.getElementsByClassName("calc-spe")[0], attacker, "spe");
	if (opponent) {
		var mySpe = attacker.getEffectiveStat("spe");
		var theirSpe = defender.getEffectiveStat("spe");
		if (mySpe > theirSpe) {
			var prio = hasPriority(opponent) ? '<span class="has-priority">*</span>' : "";
			root.getElementsByClassName("speed-indicator")[0].innerHTML = '<div class="speed-faster">&laquo;</div>' + prio;
		} else if (mySpe == theirSpe) {
			var prio = (hasPriority(poke) || hasPriority(opponent)) ? '<span class="has-priority">*</span>' : "";
			root.getElementsByClassName("speed-indicator")[0].innerHTML = '<div class="speed-tied">-</div>' + prio;
		} else {
			var prio = hasPriority(poke) ? '<span class="has-priority">*</span>' : "";
			root.getElementsByClassName("speed-indicator")[0].innerHTML = '<div class="speed-slower">&laquo;</div>' + prio;
		}
	}
	var types = prettyType(p.types[0]);
	if (p.types.length > 1) {
		types += " " + prettyType(p.types[1]);
	}
	root.getElementsByClassName("poke-types")[0].innerHTML = types;
	if (game.name == "pk" || game.name == "ek") {
		var ability = abilities.byName(poke.ability);
		if (ability) {
			var variants = "";
			if (ability.variants) {
				variants += `<div class="move-calc-variants" style="width:128px;">`;
				for (var v = 0; v < ability.variants.length; v++) {
					var variantExtra = "";
					if ((player ? playerAbilityVariant : enemyAbilityVariant) == v) {
						variantExtra = "move-calc-variant-selected";
					}
					variants += `<div class="move-calc-variant ${variantExtra}" onclick="setAbilityVariant(${player}, ${v})"></div>`
				}
				variants += `</div>`;
			}
			root.getElementsByClassName("calc-ability")[0].innerHTML = `
				${abilityLink(ability)}
				${variants}
			`;;
		} else {
			root.getElementsByClassName("calc-ability")[0].innerHTML = "-";
		}
	}
	var moves = `<table class="move-calcs" drop-accept="box" drop="dropCopyMoves(${player}, from)">`;
	var variantArray = player ? playerMoveVariants : enemyMoveVariants;
	for (var i = 0; i < 4; i++) {
		if (i < poke.moves.length) {
			var move = movesByName.get(poke.moves[i]);
			var variants = "";
			if (move.variants && move.variants.length > 0) {
				var variantCount = move.variants.length;
				variants += `<div class="move-calc-variants">`;
				for (var vr = 0; vr < variantCount; vr++) {
					var varClasses = "move-calc-variant"
					if (vr == variantArray[i]) {
						varClasses += " move-calc-variant-selected";
					}
					variants += `<div title="${move.variants[vr].description}" onclick="setMoveVariant(${player}, ${i}, ${vr});" class="${varClasses}"></div>`;
				}
				variants += `</div>`;
			}
			var indicator = `<div class="move-calc-indicator" style="--type-color:${typeColors.get(move.type) ?? typeColors.get("curse")};"></div>`;
			var p1 = `<td class="move-calc">${moveLink(poke.moves[i])}${variants}</td>`;
			var result = engine.getDamage(attacker, defender, BattleMove.of(attacker, move, variantArray[i], false));
			var wideResult = result;
			if (variantArray[i] < 0 && move.roll_variants) {
				var results = move.variants.map((v, i) => engine.getDamage(attacker, defender, BattleMove.of(attacker, move, i, false)));
				wideResult = CalcResult.joined(results);
			}
			var p2 = rangeDisplay(wideResult, hp, false, prettyRolls(result.rolls, myHp, myCurrentHp, opponentCurrentHp, result), move.power);
			if (result.max == 0 && move.power == 0) {
				if (move.name == "transform") {
					p2 = '<td class="move-calc"><button onclick="transform(' + right + ')">Transform</button></td>';
				} else {
					p2 = '<td class="move-calc">Status</td>';
				}
			}
			if (opponent == undefined) {
				p2 = `<td class="move-calc">-</td>`;
			}
			var result = engine.getDamage(attacker, defender, BattleMove.of(attacker, move, variantArray[i], true));
			var wideResult = result;
			if (variantArray[i] < 0 && move.roll_variants) {
				var results = move.variants.map((v, i) => engine.getDamage(attacker, defender, BattleMove.of(attacker, move, i, true)));
				wideResult = CalcResult.joined(results);
			}
			var p3 = rangeDisplay(wideResult, hp, true, prettyRolls(result.rolls, myHp, myCurrentHp, opponentCurrentHp, result), move.power);
			moves += `<tr>`;
			if (right) {
				moves += p3 + p2 + p1;
			} else {
				moves += p1 + p2 + p3;
			}
			moves += "</tr>";
		} else {
			var blank = `<td class="move-calc"><ruby>-<rt>​</rt></ruby></td>`;
			moves += `<tr>${blank}${blank}${blank}</tr>`;
		}
	}
	moves += "</table>"
	root.getElementsByClassName("calc-moves")[0].innerHTML = moves;
	if (!right && opponent) {
		displayResiduals(root, attacker, defender);
	}
}

function rangeDisplay(result, hp, crit, tooltip, power) {
	if (result.max == 0 && power == 0) {
		return '<td class="move-calc"><ruby><rt>​</rt></ruby></td>';
	}

	return `
	<td class="calc-range tooltip-container ${crit ? "crit" : ""}">
		<div class="calc-range-percent">${percent(result.min, hp)}% - ${percent(result.max, hp)}%</div>
		${createRangeIndicator(result, hp)}
		<div class="calc-range-absolute">${result.min} - ${result.max}</div>
		${tooltip}
	</td>`;
}

function getDroppedExperience(poke, split, trainerBattle) {
	var p = pokemonByName.get(poke.name);
	var exp = p.base_experience;
	if (poke.transformStats) {
		exp = pokemonByName.get("ditto").base_experience;
	}
	exp = parseInt(exp * poke.level);
	exp = parseInt(exp / 7);
	exp = parseInt(exp / split);
	if (trainerBattle) {
		exp = parseInt(exp * 1.5);
	}
	return exp;
}

/**
 * @param {CalcResult} result 
 */
function createRangeIndicator(result, hp) {
	var minPercent = percent(result.min, hp);
	var maxPercent = percent(result.max, hp);
	var minWidth = Math.min(100, minPercent);
	var maxWidth = Math.min(100 - minWidth, maxPercent - minPercent);
	var minColor = "var(--nhko-bold)";
	if (minPercent >= 100) {
		minColor = "var(--ohko-bold)";
	} else if (minPercent >= 50) {
		minColor = "var(--thko-bold)";
	}
	var maxColor = "var(--nhko-lite)";
	if (maxPercent >= 100) {
		maxColor = "var(--ohko-lite)";
	} else if (maxPercent >= 50) {
		maxColor = "var(--thko-lite)";
	}
	return `
	<div class="range-indicator">
		<div class="range-always" style="--color:${minColor};--width:${minWidth}%;"></div>
		<div class="range-roll" style="--color:${maxColor};--width:${maxWidth}%;"></div>
	</div>`;
}

function prettyRolls(rolls, myHp, myCurrentHp, killHp, result) {
	if (!rolls.length) {
		rolls = [rolls];
	}
	if (rolls.length == 0) {
		return "";
	}

	var kills = 0;
	var rollText = "<table><tr>";
	for (var i = 0; i < rolls.length; i++) {
		if (rolls[i] >= killHp) {
			kills++;
			rollText += `<td class="crit">${rolls[i]}</td>`;
		} else {
			rollText += `<td>${rolls[i]}</td>`;
		}
		if ((i + 1) % 8 == 0 && i + 1 < rolls.length) {
			rollText += `</tr><tr>`;
		}
	}
	rollText += `</tr></table>`;

	var extras = "";
	if (result) {
		if (result.recoil > 0) {
			var min = parseInt(Math.min(killHp, rolls[0]) * result.recoil);
			var max = parseInt(Math.min(killHp, rolls[rolls.length - 1]) * result.recoil);
			extras += `<br>
			<div>
				<div>Recoil</div>
				<table>${rangeDisplay(CalcResult.of([min, max]), myHp, false, "", -1)}</table>
			</div>`;
		}
		if (result.drain > 0) {
			var min = parseInt(Math.min(killHp, rolls[0]) * result.drain);
			var max = parseInt(Math.min(killHp, rolls[rolls.length - 1]) * result.drain);
			extras += `<br>
			<div>
				<div>Drain</div>
				<table>${rangeDisplay(CalcResult.of([min, max]), myHp, false, "", -1)}</table>
			</div>`;
		}
	}

	return `
	<div class="tooltip">
		<center>
			<div>Rolls</div>
			<div class="rolls-list">
				${rollText}
			</div>
			<div class="meek">${Math.round(1000 * kills / rolls.length) / 10}% chance to OHKO</div>
			${extras}
		</center>
	</div>`;
}

function displayResiduals(root, left, right) {
	var move = {"name": "confusion-self-hit", "type": "curse", "power": 40};
	if (left && right) {
		var leftSelfHit = engine.getDamage(left, left, BattleMove.of(left, move, -1, false));
		var rightSelfHit = engine.getDamage(right, right, BattleMove.of(right, move, -1, false));
		document.getElementById("residual-damage").innerHTML = `
			<table>
				<tr>
					${residualRoll(left, leftSelfHit.max)}
					<td>Confusion self hit</td>
					${residualRoll(right, rightSelfHit.max)}
				</tr>
				<tr>
					${residualFractional(left, 1 / 16, residualToxicTooltip(left))}
					<td>
						<div class="residual-percent">6.25% (1/16)</div>
						Bind, Toxic, Leftovers, etc.
					</td>
					${residualFractional(right, 1 / 16, residualToxicTooltip(right))}
				</tr>
				<tr>
					${residualFractional(left, 1 / 8)}
					<td>
						<div class="residual-percent">12.5% (1/8)</div>
						Poison, Burn, Sandstorm, Spikes, Leech Seed, etc.
					</td>
					${residualFractional(right, 1 / 8)}
				</tr>
			</table>
		`;
	}
}

function residualFractional(battlePoke, fraction, tooltip) {
	var base = Math.max(1, parseInt(getPokeStat(battlePoke.poke, "hp") * fraction));
	return residualRoll(battlePoke, base, tooltip);
}

function residualRoll(battlePoke, damage, tooltip) {
	var percent = toPercent(damage / getPokeStat(battlePoke.poke, "hp"));
	return `<td><ruby>${damage}<rt>${percent}%</rt></ruby>${tooltip ?? ""}</td>`;
}

function residualToxicTooltip(battlePoke) {
	var base = Math.max(1, parseInt(getPokeStat(battlePoke.poke, "hp") * (1 / 16)));
	var v = `<div class="rolls">Toxic Turns<table><tr>`;
	for (var i = 1; i < 17; i++) {
		var damage = base * i;
		var percent = Math.round(1000 * damage / getPokeStat(battlePoke.poke, "hp")) / 10;
		v += `<td><ruby>${damage}<rt>${percent}%</rt></ruby></td>`;
		if ((i) % 4 == 0) {
			v += `</tr><tr>`;
		}
	}
	v += `</tr></table></div>`;
	return v;
}

function displayCalcStat(div, battlePoke, stat) {
	var s = battlePoke.getEffectiveStat(stat);
	div.getElementsByClassName("stat-num")[0].innerHTML = s;
	//div.getElementsByClassName("stat-num")[0].innerHTML = "<ruby>" + s + "<rt>" + o + "</rt></ruby>";
}

function getEvolutionDescription(evolution) {
	var desc;
	if (evolution.method == "item") {
		desc = itemLink(evolution.item);
	} else if (evolution.method == "level") {
		desc = "Level " + evolution.level;
	} else if (evolution.method == "hitmonlee" || evolution.method == "hitmonchan" || evolution.method == "hitmontop") {
		desc = "Level 25";
	} else if (evolution.method == "happiness") {
		desc = "Max happiness";
	} else if (evolution.method == "beauty") {
		desc = "Max beauty";
	} else if (evolution.method == "partner") {
		desc = "With " + pokeLink(evolution.partner);
	} else if (evolution.method == "move") {
		desc = "Knows " + pokeLink(evolution.move);
	} else {
		desc = evolution.method;
	}
	if (evolution.gender == "male") {
		desc += " " + genderIcons[2];
	} else if (evolution.gender == "female") {
		desc += " " + genderIcons[1];
	}
	if (evolution.location) {
		desc += ` (${areaLink(evolution.location)})`;
	}
	return desc;
}

function displayPokemon(root, i) {
	var p = pokemonByPokedex.get(i);
	root.getElementsByClassName("poke-name")[0].innerHTML = pokeLink(p);
	root.getElementsByClassName("poke-dex-num")[0].innerHTML = "#" + padNumber(p.pokedex);
	root.getElementsByClassName("poke-icon")[0].innerHTML = '<img draggable="false" src="' + getPokeImage(p, "large") + '">';
	var types = prettyType(p.types[0]);
	if (p.types.length > 1) {
		types += " " + prettyType(p.types[1]);
	}
	root.getElementsByClassName("poke-types")[0].innerHTML = types;
	displayStat(root.getElementsByClassName("poke-hp")[0], p.stats.hp);
	displayStat(root.getElementsByClassName("poke-atk")[0], p.stats.atk);
	displayStat(root.getElementsByClassName("poke-def")[0], p.stats.def);
	displayStat(root.getElementsByClassName("poke-spa")[0], p.stats.spa);
	displayStat(root.getElementsByClassName("poke-spd")[0], p.stats.spd);
	displayStat(root.getElementsByClassName("poke-spe")[0], p.stats.spe);
	if (p.abilities && p.abilities.length == 3) {
		var abil = `<table>
			<tr>
				<td>${abilityLink(p.abilities[0])}</td>
				<td>${abilityLink(p.abilities[1])}</td>
			</tr>
			<tr>
				<td colspan="2">${abilityLink(p.abilities[2])}</td>
			</tr>
		</table>`;
		root.getElementsByClassName("poke-abilities")[0].innerHTML = abil;
	} else if (p.abilities && p.abilities.length == 2) {
		var abil = `<table>
			<tr>
				<td>${abilityLink(p.abilities[0])}</td>
				<td>${abilityLink(p.abilities[1])}</td>
			</tr>
		</table>`;
		root.getElementsByClassName("poke-abilities")[0].innerHTML = abil;
	}
	if (p.gender.startsWith("f")) {
		var female = parseFloat(p.gender.substring(1));

		var m = parseInt(female * 16 / 100);
		document.getElementsByClassName("poke-genders")[0].innerHTML =
			'<div class="h6">Gender '
			+ '<div class="tooltip-container gender-bar" style="background: '
			+ 'linear-gradient(90deg, var(--gender-female) 0%, var(--gender-female) '
			+ female + '%, var(--gender-male) ' + female + '%, var(--gender-male) 100%)">'
			+ `<div class="tooltip">${m} Female : ${16 - m} Male</div>`
			+ '</div></div>'
	} else {
		document.getElementsByClassName("poke-genders")[0].innerHTML =
			`<div class="h6">Gender <div class="gender-bar unknown-gender tooltip-container ">
				<div class="tooltip">Gender Unknown</div>
			</div></div>`;
	}
	var items = "";
	if (p.items.length > 0) {
		items = "<h6>Wild Held Items</h6>";
		for (var i = 0; i < p.items.length; i++) {
			items += `<div>${itemLink(p.items[i].item)} ${p.items[i].chance * 100}%`;
		}
	}
	document.getElementsByClassName("poke-items")[0].innerHTML = items;
	var evo = "<h6>Evolutions</h6>";
	for (let index in data.pokemon) {
		var v = data.pokemon[index];
		if (!v.evolutions) {
			continue;
		}
		for (var i = 0; i < v.evolutions.length; i++) {
			var evolution = v.evolutions[i];
			if (evolution.into != p.name) {
				continue;
			}
			var before = getEvolutionDescription(evolution);
			evo += "<div>" + pokeLink(v.name) + " -> " + before + "</div>"
		}
	}
	if (p.evolutions) {
		for (var i = 0; i < p.evolutions.length; i++) {
			var evolution = p.evolutions[i];
			var before = getEvolutionDescription(evolution);
			evo += "<div>" + before + " -> " + pokeLink(evolution.into) + "</div>"
		}
	}
	if (evo != "<h6>Evolutions</h6>") {
		root.getElementsByClassName("poke-evolution")[0].innerHTML = evo;
	} else {
		root.getElementsByClassName("poke-evolution")[0].innerHTML = "";
	}

	root.getElementsByClassName("poke-tabs")[0].innerHTML = selectTabInDisplay(`
	<div class="tab-collection">
		<div class="tab-header">
			<div class="tab-button" onclick="selectTab(event)">Learnset</div>
			<div class="tab-button" onclick="selectTab(event)">TM/HM</div>
			<div class="tab-button" onclick="selectTab(event)">Encounters</div>
			<div class="engine-flag-statistics tab-button" onclick="selectTab(event)">Statistics</div>
		</div>
		<div class="scroll-padding-anchor"></div>
		<div class="tab-body">
			<div class="tab-contents">${getPokemonLearnsetDisplay(p)}</div>
			<div class="tab-contents">${getPokemonTmHmDisplay(p)}</div>
			<div class="tab-contents">${getPokemonEncountersDisplay(p)}</div>
			<div class="engine-flag-statistics tab-contents">${getPokemonStatsDisplay(p)}</div>
		</div>
	</div>`, 0);
}

function generateMicroMonOverlay(mon, isPlayer) {
	var aStages = isPlayer == false ? getStages("player-stages") : getEmptyStages();
	var dStages = isPlayer == true ? getStages("enemy-stages") : getEmptyStages();
	var opposingMon = isPlayer ? theirPoke : myPoke;
	var attacker = BattlePoke.of(true, mon, aStages, false);
	var defender = BattlePoke.of(false, opposingMon, dStages, false);

	var hints = activeHints;

	var overlays = "";
	if (hints.has("speed")) {
		var aSpe = attacker.getEffectiveStat("spe");
		var dSpe = defender.getEffectiveStat("spe");
		if (aSpe > dSpe) {
			overlays += `<div class="micro-mon-overlay-faster"></div>`;
		} else if (dSpe > aSpe) {
			overlays += `<div class="micro-mon-overlay-slower"></div>`;
		}
	}
	if (hints.has("attack") && hints.has("defend")) {
		overlays += `
		<div class="micro-mon-overlay-halves">
			<div class="micro-mon-overlay-attack">
				${makeMicroMonRangeOverlay(attacker, defender)}
			</div>
			<div class="micro-mon-overlay-defend">
				${makeMicroMonRangeOverlay(defender, attacker)}
			</div>
		</div>`;
	} else if (hints.has("attack")) {
		overlays += `
		<div class="micro-mon-overlay-attack">
			${makeMicroMonRangeOverlay(attacker, defender)}
		</div>`;
	} else if (hints.has("defend")) {
		overlays += `
		<div class="micro-mon-overlay-defend">
			${makeMicroMonRangeOverlay(defender, attacker)}
		</div>`;
	}
	return `<div class="micro-mon-overlays">${overlays}</div>`;
}

function makeMicroMonRangeOverlay(attacker, defender) {
	var ranges = "";
	for (const rawMove of attacker.poke.moves) {
		var rMove = movesByName.get(rawMove);
		if (rMove == null) {
			continue;
		}
		var move = BattleMove.of(attacker, rMove, -1, false);
		var result = engine.getDamage(attacker, defender, move);
		if (rMove.roll_variants) {
			var results = rMove.variants.map((v, i) => engine.getDamage(attacker, defender, BattleMove.of(attacker, rMove, i, false)));
			result = CalcResult.joined(results);
		}
		if (move.power == 0 && result.max == 0) {
			ranges += `<div class="micro-calc-spacer"></div>`
		} else {
			ranges += `
			<div class="micro-calc-result">
				${createRangeIndicator(result, defender.currentHp)}
			</div>`;
		}
	}
	return ranges;
}

function updateCalc() {
	try {
		displayCalcPokemon(document.getElementById("player"), myPoke, theirPoke, false);
		displayCalcPokemon(document.getElementById("opponent"), theirPoke, myPoke, true);
		var v = "";
		for (var i = 0; i < box.length && i < box.length; i++) {
			var img = '<img draggable="false" src="' + getPokeImage(box[i], "small") + '">';
			var inlet = ``;
			if (soulLinkBoxByArea.has(box[i].caught)) {
				var soul = soulLinkBoxByArea.get(box[i].caught);
				inlet += `<div class="micro-mon-inlet" onclick="setPlayerRemote(${i}, event)">
					<img draggable="false" src="${getPokeImage(soul, "small")}">
				</div>`;
			}
			v += `<div class="micro-mon drag-sortable" drag-content="player-${i}" onclick="setPlayer(${i})">
				${generateMicroMonOverlay(box[i], true)}
				${img}
				${inlet}
			</div>`;
		}
		document.getElementById("player").getElementsByClassName("calc-team")[1].innerHTML = v;
		document.getElementById("opponent").getElementsByClassName("calc-team")[0].innerHTML = getEnemyTeamDisplay(enemyTeam, lastTrainer);
		document.getElementById("opponent").getElementsByClassName("ai-flags")[0].innerHTML = getAiFlagDisplay(lastTrainer);
		if (playerTagPartners.length > 0) {
			document.getElementById("tag-partner-team").getElementsByClassName("calc-team")[0].innerHTML
				= getTagTeamDisplay(trainersByName.get(playerTagPartners[currentTagPartner]).team);
			document.getElementById("tag-partner-team").getElementsByClassName("ai-flags")[0].innerHTML
				= getAiFlagDisplay(trainersByName.get(playerTagPartners[currentTagPartner]));
		}
		var extraTrainers = "";
		for (var i = lastTrainer + 1; isTrainerB2b(i); i++) {
			extraTrainers += `<div class="calc-team">${getEnemyTeamDisplay(data.trainers[i].team, i)}</div>`;
			extraTrainers += `<div class="ai-flags">${getAiFlagDisplay(i)}</div>`;
			extraTrainers += `<div class="calc-navigation"><span>${getTrainerName(data.trainers[i].name)} </span>`;
			extraTrainers += createLink(`#/trainer/${data.trainers[i].name}/`, `<button>Info</button>`) + " ";
			extraTrainers += `<button disabled=true onclick="navigateBattle(-1)">Previous</button> `;
			extraTrainers += `<button disabled=true onclick="navigateBattle(1)">Next</button> `;
			extraTrainers += `</div>`
		}
		i--; // last trainer of the gauntlet
		if (data.trainers[i].meta != undefined) {
			extraTrainers += `<div class="trainer-meta">${data.trainers[i].meta}</div>`;
		}
		document.getElementById("opponent").getElementsByClassName("extra-calc-teams")[0].innerHTML = extraTrainers;
	} catch(e) {
		console.log(e);
	}
}

function getAiFlagDisplay(trainer) {
	if (game.name != "pk") {
		return "";
	}
	if (!trainer.name) {
		trainer = data.trainers[trainer];
	}
	var v = `<div class="ai-flags">`;
	if (trainer) {
		var flags = [
			"basic",
			"eval-att",
			"expert",
			"status",
			"risky",
			"damage-prio",
			"baton-pass",
			"tag",
			"check-hp",
			"weather",
			"harrassment",
			"left-side",
		];
		for (const flag of flags) {
			v += `
				<div class="ai-flag tooltip-container ${contains(trainer["ai-flags"] ?? [], flag) ? "" : "disabled-ai-flag"}">
					<img src="./images/ai-flags/${flag}.png">
					<div class="tooltip">
						${fullCapitalize(flag)}
					</div>
				</div>
			`;
		}
	}
	v += `</div>`;
	return v;
}

function getEnemyTeamDisplay(enemyTeam, trainer) {
	var v = "";
	var validTeam = [...enemyTeam];
	for (var i = validTeam.length - 1; i >= 0; i--) {
		if (faintedMonToggles.get(`${trainer}-${i}`) == true || theirPoke == validTeam[i]) {
			validTeam.splice(i, 1);
		}
	}
	for (let i in enemyTeam) {
		var extraClasses = faintedMonToggles.get(`${trainer}-${i}`) == true ? "toggled-party-member" : "";
		var prioClass = ["low", "neutral", "high"][Math.sign(getSwitchPriority(enemyTeam[i], myPoke, validTeam)) + 1];
		var img = `<img draggable="false" class="${prioClass}-switch-priority" src="${getPokeImage(enemyTeam[i], "small")}">`;
		v += `<div class="micro-mon drag-sortable ${extraClasses}" drag-content="enemy-${trainer}-${i}" drag-type="box" oncontextmenu="togglePartyIcon(event, ${trainer}, ${i})" onclick="setEnemy(${trainer}, ${i})">${img}</div>`;
	}
	return v;
}

function getTagTeamDisplay(tagTeam) {
	var v = "";
	var validTeam = [...tagTeam];
	for (var i = validTeam.length - 1; i >= 0; i--) {
		if (faintedMonToggles.get(`tag-${i}`) == true || myPoke == validTeam[i]) {
			validTeam.splice(i, 1);
		}
	}
	for (let i in tagTeam) {
		var extraClasses = faintedMonToggles.get(`tag-${i}`) == true ? "toggled-party-member" : "";
		var prioClass = ["low", "neutral", "high"][Math.sign(getSwitchPriority(tagTeam[i], myPoke, validTeam)) + 1];
		var img = `<img draggable="false" class="${prioClass}-switch-priority" src="${getPokeImage(tagTeam[i], "small")}">`;
		v += `<div class="micro-mon drag-sortable ${extraClasses}" drag-content="tag-${i}" drag-type="box" oncontextmenu="togglePartyIcon(event, 'tag', ${i})" onclick="setTagPlayer(${i}, ${i})">${img}</div>`;
	}
	return v;
}

function getPokemonLearnsetDisplay(p) {
	var learnset = processLearnset(p.learnset);
	return `
		<table class="move-table">
			${learnset.displayMap(m => getMoveDisplay(movesByName.get(m.move), m.level, m))}
		</table>
	`;
}

function getPokemonTmHmDisplay(p) {
	return `
		<table class="move-table">
			${p.tmhm
				.map(m => movesByName.get(m))
				.sort(compareBy([
					m => m.machines?.tm ?? 99999,
					m => m.machines?.hm ?? 99999,
					m => m.machines?.mt ?? 99999,
				]))
				.displayMap(m => getMoveDisplay(m, getMachineName(m), {machine: true}))}
		</table>
	`;
}

function getPokemonEncountersDisplay(p) {
	var encounters = getRelativeEncounterChances(p.name);
	if (encounters) {
		var v = "<table class='poke-encounters'>";
		for (const en of Object.entries(encounters)) {
			var area = en[0];
			if (caughtLandmarks.has(landmarksByLocation.get(area)?.name)) {
				v += `<tr class="poke-encounters-dupe">`;
			} else {
				v += "<tr>";
			}
			v += "<td>"	+ areaLink(area) + "</span></td>";
			for (const el of Object.entries(en[1])) {
				var type = el[0];
				var chances = el[1];
				v += "<td>";
				v += `<img style="display:inline;" src="${encounterIcons.get(type)}">`;
				v += `<span class="poke-encounters-percentage">`
				if (chances.base != chances.dupe) {
					v += `<ruby>${chances.base}%<rt>(${chances.dupe}%)</rt></ruby>`;
				} else {
					v += `${chances.base}%`;
				}
				v += `</span>`
				v += `<span class="poke-encounters-level meek">Lvl ${chances.level.display()}</span>`;
				v += "</td>";
			}
			v += "</tr>";
		}
		v += "</table>"
		return v;
	}
	return "";
}

function getPokemonStatsDisplay(p) {
	var usageLines = "";
	var usagePoints = "";

	var hTotal = data.trainers.length;
	for (var i = 0; i < data.trainers.length; i++) {
		var t = data.trainers[i];
		var b = bringsByTrainer.get(t.name);
		var usage = 0;
		if (b && b.brings.has(p.name)) {
			usage = b.brings.get(p.name) * 100 / b.total;
		}
		var trainerName = getTrainerName(t.name);
		if (t.name.startsWith("champion-")) {
			usageLines += createLink(`#/trainer/${t.name}/`, `<div class="poke-statistics-line e4r1" style="left:calc(2px + ${i * 100 / hTotal}%)"><div class="rolls"><center>${trainerName}</center></div></div>`);
		}
		if (t.name.startsWith("leader-")) {
			usageLines += createLink(`#/trainer/${t.name}/`, `<div class="poke-statistics-line" style="left:calc(2px + ${i * 100 / hTotal}%)"><div class="rolls"><center>${trainerName}</center></div></div>`);
		}
		usagePoints += createLink(`#/trainer/${t.name}/`, `<div class="usage-point" style="left:${i * 100 / hTotal}%;bottom:${usage}%;"><div class="rolls"><center>${trainerName}</center></div></div>`);
	}

	return `
	<div class="engine-flag-statistics poke-usage-statistics">
		<div class="poke-usage-statistics-inner"">${usageLines}${usagePoints}</div>
	</div>`;
}

function displayStat(div, stat) {
	div.getElementsByClassName("stat-num")[0].innerHTML = "" + stat;
	if (stat > 255) {
		stat = 255;
	}
	var full = div.getElementsByClassName("full-stat-bar")[0];
	full.style.width = (stat * 100 / 255) + "%";
	var rating = "amazing";
	if (stat < 40) {
		rating = "terrible"
	} else if (stat < 90) {
		rating = "mediocre"
	} else if (stat < 120) {
		rating = "decent"
	} else if (stat < 150) {
		rating = "great"
	}
	full.style.backgroundColor = "var(--stat-bar-fill-" + rating + ")";
}

function getFullItemDisplay(item) {
	var v = "<h3>" + itemImage(item) + fullCapitalize(item) + "</h3>";
	var it = itemsByName.get(item);
	v += "<p>" + it.description + "</p>"
	v += getItemLocationsDisplay(item);
	if (pokemonByItem.has(item)) {
		var list = pokemonByItem.get(item);
		v += "<p>Wild Held Item (" + list.length + "):</p>";
		v += '<div class="learnset-pool">'
		for (var i = 0; i < list.length; i++) {
			v += getEncounterPoke(list[i].pokemon, list[i].chance * 100 + "%");
		}
		v += '</div>';
	}
	return v;
}

function getItemLocationsDisplay(itemName) {
	var locs = landmarksByItem.get(itemName);
	if (locs) {
		return getItemLocationsTable(locs, {}, i => i.item == itemName);
	}
	return "";
}

function getLocationItemDisplay(location) {
	return getItemLocationsTable([location], {location: false});
}

function getItemLocationsTable(locs, hide = {}, predicate = i => true) {
	var v = "";
	var matrix = [];
	for (var i = 0; i < locs.length; i++) {
		var loc = locs[i];
		for (var j = 0; j < loc.items.length; j++) {
			var li = loc.items[j];
			if (predicate(li)) {
				var arr = [];
				if (hide.item !== false) {
					arr.push(itemLink(li.item));
				}
				arr.push(`<div class="meek">${li.amount}</div>`);
				if (hide.location !== false) {
					arr.push(landmarkLink(loc));
				}
				arr.push(`<div class="meek">${li.info}</div>`);
				matrix.push(arr);
			}
		}
	}
	v += tablify(matrix, {
		tableClass: "item-locations-table",
		header: `
		<tr>
			${hide.item !== false ? `<td>Item</td>` : ""}
			<td>Amount</td>
			${hide.location !== false ? `<td>Location</td>` : ""}
			<td>Description</td>
		</tr>`,
		join: (r, c) => c == 0,
	});
	return v;
}

function getFullMoveDisplay(move) {
	var byLearnset = movesByLearnset.get(move.name);
	var byTMHM = movesByTMHM.get(move.name);
	var targeting = getTargeting(move);
	var target = `<div class="targets"><div class="target-row">`;
	var linkClass = targeting.all ? `<div class="target-link-active"></div>` : "";
	for (var i = 0; i < 6; i++) {
		target += `<div class="target-block ${targeting.grid[i] ? "target-block-targeted" : ""}">${i == 3 ? "User" : i > 3 ? "Ally" : "Opp"}</div>`;
		if (i % 3 != 2) {
			target += `<div class="target-link-horizontal">${targeting.grid[i] && targeting.grid[i + 1] ? linkClass : ""}</div>`;
		} else if (i == 2) {
			target += `</div><div class="target-row">`;
			target += `<div class="target-link-vertical">${targeting.grid[0] && targeting.grid[3] ? linkClass : ""}</div>`;
			target += `<div class="target-link-vertical">${targeting.grid[1] && targeting.grid[4] ? linkClass : ""}</div>`;
			target += `<div class="target-link-vertical">${targeting.grid[2] && targeting.grid[5] ? linkClass : ""}</div>`;
			target += `</div><div class="target-row">`;
		}
	}
	target += "</div></div>";
	var machine = "";
	var locations = "";
	if (move.machines?.tm != undefined || move.machines?.hm != undefined || move.machines?.mt != undefined) {
		machine = `<span class="meek">${getMachineName(move)}</span>`;
		for (const machine of ["tm", "hm", "mt"]) {
			if (move.machines[machine] != undefined) {
				var num = move.machines[machine] < 10 ? `0${move.machines[machine]}` : move.machines[machine];
				locations += getItemLocationsDisplay(`${machine}-${num}`);
			}
		}
	}
	return `
		<h3>${getMoveName(move.name)} ${machine}</h3>
		${move.extra ?
			move.extra.displayMap(e => `<p>${e.split("\n").displayMap(l => `<div>${l}</div>`)}</p>`)
		: ""}
		<div>
			<table>
				${getMoveDisplay(move)}
			</table>
		</div>
		${move.priority ?? 0 != 0 ? `
			<p>Priority: ${move.priority > 0 ? "+" :""}${move.priority}</p>
		` : ""}
		${(move.flags ?? []).length > 0 ? `
			<p class="meek">Flags: ${move.flags.map(f => fullCapitalize(f)).join(", ")}</p>
		` : ""}
		<h3>Targeting</h3>
		${target}
		${locations}
		${byLearnset ? `
			<p>By Learnset (${byLearnset.length}):</p>
			<div class="learnset-pool">
				${byLearnset.displayMap(e => {
					var l = `<span class="meek">Lvl </span>${e.level}`
					if (e.extra.ignoredByWilds) {
						l += `<span class="note tooltip-container"><span>W</span>
							<div class="tooltip">Wild pokemon will ignore this learnset entry.</div>
						</span>`;
					}
					return getEncounterPoke(e.pokemon, l)
				})}
			</div>
		` : ""}
		${byTMHM ? `
			<p>By TMHM (${byTMHM.length}):</p>
			<div class="learnset-pool">
				${byTMHM.displayMap(p => getEncounterPoke(p))}
			</div>
		` : ""}
	`;
}

function getMachineName(move) {
	function padNumber(n) {
		if (n < 10) {
			return "0" + n;
		} else {
			return "" + n;
		}
	}
	if (move.name == undefined) {
		move = movesByName.get(move);
	}
	if (move.machines) {
		if (move.machines.tm) {
			return "TM" + padNumber(move.machines.tm);
		} else if (move.machines.hm) {
			return "HM" + padNumber(move.machines.hm);
		} else if (move.machines.mt) {
			return "MT" + padNumber(move.machines.mt);
		}
	}
	return "-";
}

function getMoveDisplay(move, level = undefined, extra = {}) {
	if (move == undefined) {
		return `<tr>undefined</tr>`;
	}
	if (level != undefined) {
		if (extra.machine) {
		} else {
			level = `<span class="meek">Lvl </span>${level}`;
		}
	}
	if (extra.ignoredByWilds) {
		level = `
		${level}<span class="note learnset-note tooltip-container"><span>W</span>
			<div class="tooltip">Wild pokemon will ignore this learnset entry.</div>
		</span>`;
	}
	var empty = `<td style="text-align:center;">—</td>`
	return `
		<tr>
			${level != undefined ? `<td class="move-table-level">${level}</td>` : ``}
			<td>${prettyType(move.type)}</td>
			${move.category ? `
				<td>${prettyCategory(move.category)}</td>
			`: ""}
			<td>${moveLink(move.name)}</td>
			<td style="text-align:right;">${move.power == 0 ? "—" : move.power}</td>
			<td style="text-align:right;">${move.accuracy <= 0 ? "—" : move.accuracy + "%"}</td>
			<td style="text-align:right;">${move.pp}<span class="meek">pp</span></td>
			${(move.extra && move.extra.length > 0) ? `<td><span class="note tooltip-container">?<div class="tooltip">${move.extra.join("\n")}</div></span></td>` : ""}
		</tr>
	`;
}

function getFullAbilityDisplay(ability) {
	return `
		<h3>${fullCapitalize(ability.name)}</h3>
		<p>Pokemon with ability:</p>
		<div class="learnset-pool">
			${data.pokemon.filter(a => contains(a.abilities ?? [], ability.name)).sort((a, b) => a.pokedex - b.pokedex)
				.displayMap(e => getEncounterPoke(e, e.abilities.filter(a => a == ability.name).length / e.abilities.length * 100 + "%"))}
		</div>
	`;
}

function prettyCategory(category) {
	var cat = "???";
	var color = "#68a090"
	if (category == "physical") {
		cat = "Phys";
		color = "#cc4125"
	} else if (category == "special") {
		cat = "Spec";
		color = "#45818e";
	} else if (category == "status") {
		cat = "Stat";
		color = "#999999";
	}
	return `<div class="category" style="background-color: ${color}">${cat}</div>`
}

function getFullTypeDisplay(type) {
	var specialTypes = new Set([
		"fire", "water", "electric", "grass", "ice", "psychic", "dragon", "dark"
	]);
	var specialOrder = ["special", "physical", "status"];
	var physicalOrder = ["physical", "special", "status"];
	return selectTabInDisplay(`
	${prettyType(type)}
	<div class="tab-collection">
		<div class="tab-header">
			<div class="tab-button" onclick="selectTab(event)">Pokemon</div>
			<div class="tab-button" onclick="selectTab(event)">Moves</div>
		</div>
		<div class="scroll-padding-anchor"></div>
		<div class="tab-body">
			<div class="tab-contents">
				<div class="learnset-pool">
					${data.pokemon.filter(p => p.types.contains(type)).sort((a, b) => a.pokedex < b.pokedex ? -1 : 1).displayMap(p => getEncounterPoke(p))}
				</div>
			</div>
			<div class="tab-contents">
				<table class="move-table">
					${data.moves.filter(m => m.type == type).sort(function(a, b) {
						if (a.category != b.category) {
							if (specialTypes.has(a.type)) {
								return specialOrder.indexOf(a.category) < specialOrder.indexOf(b.category) ? -1 : 1;
							} else {
								return physicalOrder.indexOf(a.category) < physicalOrder.indexOf(b.category) ? -1 : 1;
							}
						}
						if (a.power != b.power) {
							return a.power > b.power ? -1 : 1;
						}
						if (a.accuracy != b.accuracy) {
							return a.accuracy > b.accuracy ? -1 : 1;
						}
						if (a.pp != b.pp) {
							return a.pp > b.pp ? -1 : 1;
						}
					}).displayMap(m => getMoveDisplay(m))}
				</table>
			</div>
		</div>
	</div>`, 0);
}

function getEncounterPoke(poke, header, footer, extraClasses, unownExtra) {
	if (!poke.types) {
		poke = pokemonByName.get(poke);
	}
	return `
		<div class="encounter-poke${extraClasses ? " " + extraClasses : ""}">
			${header ?? ""}
			${createLink(`#/pokemon/${poke.name}/`, '<img draggable="false" src="' + getPokeImage(poke.name, "medium", unownExtra) + '">')}
			${footer ?? ""}
			<div class="type-slices">
				${poke.types.displayMap(t => customLink(`#/type/${t}/`, `class="type-slice" style="background-color: ${typeColor(t)};"`, ""))}
			</div>
		</div>
	`;
}

function setCommands() {
	const statuses = [
		{
			name: "slp",
			color: "#697161"
		},
		{
			name: "psn",
			color: "#c562c5"
		},
		{
			name: "tox",
			color: "#5400b1"
		},
		{
			name: "brn",
			color: "#ff4210"
		},
		{
			name: "prz",
			color: "#ebaa00"
		},
		{
			name: "frz",
			color: "#4a94ff"
		}
	];
	var party = {};
	for (const mon of box) {
		if (mon.storage?.type == "party") {
			party[mon.storage.index] = mon;
		}
	}
	if (party[0] != undefined) {
		document.getElementById("vs-link-status").innerHTML = vsLinkCommandFeedback;
		var v = "";
		for (var i = 0; i < 6; i++) {
			var mon = party[i];
			if (mon == undefined) {
				break;
			}
			var buttons = "";
			for (const status of statuses) {
				var extra = "";
				if (mon.status == status.name) {
					extra = `class="active-status-button" style="--status-color: ${status.color}"`;
				}
				buttons += `<button onclick="commandStatus(${i}, '${status.name}')" ${extra}>${fullCapitalize(status.name)}</button>`;
			}
			buttons = `<button onclick="commandStatus(${i}, undefined)">---</button>` + buttons;
			v += `
				<div class="command-party-mon">
					<div class="command-party-mon-display">
						${getTinyPokemonDisplay(mon)}
					</div>
					<div class="status-display">
						<div display="flex">
							<span>Status</span>
							<div class="status-command-buttons">${buttons}</div>
						</div>
					</div>
				</div>
			`;
		}
		document.getElementById("box-commands").innerHTML = v;
	} else {
		document.getElementById("box-commands").innerHTML = `
			<p class="meek">You don't have any pokemon in your party...</p>
		`;
	}
}

function setMap(xOffset = undefined, yOffset = 0, scale = 48) {
	if (xOffset == undefined) {
		xOffset = savedData["last-map"] ?? 0;
	}
	savedData["last-map"] = xOffset;
	writeLocalStorage();
	var th = 17 * scale;
	var v = "";
	if (game.name == "ck+") {
		v += '<button onclick="setMap(0)">Johto</button>';
		v += '<button onclick="setMap(-17)">Kanto</button>';
	}
	v += getMapDisplay(960, th, xOffset, yOffset, scale);
	document.getElementById("map").innerHTML = v;
}

function getMapDisplay(width, height, xOffset = 0, yOffset = 0, scale = 48, focus = "") {
	if (game.name == "pk") {
		if (yOffset == 0) {
			yOffset = 1;
		}
		scale = parseInt(scale * 0.7);
	}
	var border = parseInt(scale / 8);
	var xo = xOffset * scale;
	var yo = yOffset * scale;
	var v = "";
	v += '<div class="minimap" style="width:' + width + 'px;height:' + height + 'px;">';
	for (var i = 0; i < data.landmarks.length; i++) {
		var lc = data.landmarks[i];
		var cl = "";
		if (lc.name.startsWith("route")) {
			cl = "landmark-route";
		} else if (lc.name.includes("city") || lc.name.includes("town")) {
			cl = "landmark-town";
		}
		if (lc.type == "natural") {
			cl = "landmark-forest";
		} else if (lc.type == "water") {
			cl = "landmark-lake";
		} else if (lc.type == "cave") {
			cl = "landmark-cave";
		} else if (lc.type == "route") {
			cl = "landmark-route";
		}

		if (caughtLandmarks.has(lc.name)) {
			cl += " landmark-caught";
		}

		if (lc.name == focus) {
			cl += " landmark-focused";
		}

		for (var j = 0; j < lc.positions.length; j++) {
			var l = lc.positions[j];
			var x = l.x * scale + xo;
			var y = l.y * scale + yo;
			if (x !== 0 && !x) {
				continue;
			}
			var width = scale;
			var height = scale;
			if (l.width) {
				width = l.width * scale;
			}
			if (l.height) {
				height = l.height * scale;
			}
			width -= border * 2;
			height -= border * 2;
			v += createLink(`#/area/${lc.locations[0]}`, '<div class="landmark ' + cl + '" style="left:' + x + 'px;top:' + y + 'px;width:' + width + 'px;height:' + height + 'px;border-width:' + border + 'px;"></div>');
		}
	}
	v += "</div>";
	return v;
}

function getMapCenter(landmark) {
	var xo = 0;
	var yo = 0;
	for (var j = 0; j < landmark.positions.length; j++) {
		var width = landmark.positions[j].width;
		var height = landmark.positions[j].height;
		if (width == undefined) {
			width = 1;
		}
		if (height == undefined) {
			height = 1;
		}
		xo += landmark.positions[j].x + width / 2;
		yo += landmark.positions[j].y + height / 2;
	}
	xo /= landmark.positions.length;
	yo /= landmark.positions.length;
	return {x: xo, y: yo};
}

function updateBox() {
	var v = ``;
	for (var i = 0; i < box.length; i++) {
		v += getTinyPokemonDisplay(box[i],
			`<div>
				<button onclick="editBox(${i})">Edit</button>
				<button onclick="moveToBoxStart(${i})">Move to Start</button>
				<button onclick="calcFromBox(${i})">Calc Vs</button>
				<button onclick="removeFromBox(${i})">Delete</button>
			</div>`);
	}
	document.getElementById("box-pokes").innerHTML = v;
	savedData["box"] = box;
	savedData["dead-box"] = deadBox;
	writeLocalStorage();
	caughtLandmarks.clear();
	for (var i = 0; i < box.length; i++) {
		caughtLandmarks.add(box[i].caught);
	}
	for (var i = 0; i < deadBox.length; i++) {
		caughtLandmarks.add(deadBox[i].caught);
	}
	updateCalc();
}

function clearPlayerStages() {
	playerMoveVariants = [-1, -1, -1, -1];
	playerAbilityVariant = -1;
	document.getElementById("player").getElementsByClassName("status-select")[0].value = "none";
	var inputs = document.getElementsByClassName("player-stages");
	for (var i = 0; i < inputs.length; i++) {
		inputs[i].value = "0";
	}
	document.getElementsByClassName("player-current-hp")[0].value = "";
	updateCalc();
}

function clearEnemyStages() {
	enemyMoveVariants = [-1, -1, -1, -1];
	enemyAbilityVariant = -1;
	document.getElementById("opponent").getElementsByClassName("status-select")[0].value = "none";
	var inputs = document.getElementsByClassName("enemy-stages");
	for (var i = 0; i < inputs.length; i++) {
		inputs[i].value = "0";
	}
	document.getElementsByClassName("enemy-current-hp")[0].value = "";
	updateCalc();
}

function setMoveVariant(player, move, variant) {
	if (player) {
		if (playerMoveVariants[move] == variant) {
			playerMoveVariants[move] = -1;
		} else {
			playerMoveVariants[move] = variant;
		}
	} else {
		if (enemyMoveVariants[move] == variant) {
			enemyMoveVariants[move] = -1;
		} else {
			enemyMoveVariants[move] = variant;
		}
	}
	updateCalc();
}

function setAbilityVariant(player, variant) {
	if (player) {
		if (playerAbilityVariant == variant) {
			playerAbilityVariant = -1;
		} else {
			playerAbilityVariant = variant;
		}
	} else {
		if (enemyAbilityVariant == variant) {
			enemyAbilityVariant = -1;
		} else {
			enemyAbilityVariant = variant;
		}
	}
	updateCalc();
}

function openMenu(name) {
	var el = document.getElementById(name);
	if (!el.classList.contains("visible-selection-menu")) {
		var init = el.getAttribute("menu-init");
		if (init) {
			eval(init);
		}
		el.classList.add("visible-selection-menu");
		menuOpen = Date.now();
	}
}

document.onclick = function(event) {
	if (OptionSelect.lastClickInside || event.target.parentElement == null || event.target.closest("#option-select") || (event.target && event.target.classList && event.target.classList.contains("option-list-option"))) {
		return;
	}
	if (Math.abs(menuOpen - Date.now()) > 30) {
		for (let el of document.getElementsByClassName("visible-selection-menu")) {
			if (el.contains(event.target) && el.id != "item-menu") {
				return;
			}
			if (el && el.classList) {
				el.classList.remove("visible-selection-menu")
			}
		}
	}
}

document.getElementById("player-current-level").oninput = function(event) {
	var lvl = parseInt(document.getElementById("player-current-level").value);
	if (lvl > 0) {
		myPoke.level = lvl;
	}
	updateCalc();
	updateBox();
}

function selectTab(event) {
	var headers = event.target.parentElement;
	var index = 0;
	var i = 0;
	for (const p of headers.getElementsByClassName("tab-button")) {
		if (p === event.target) {
			index = i;
			p.classList.add("selected-tab-button");
		} else {
			p.classList.remove("selected-tab-button");
		}
		i++;
	}
	i = 0;
	for (const p of headers.parentElement.getElementsByClassName("tab-contents")) {
		if (i == index) {
			p.style.display = "block";
		} else {
			p.style.display = "none";
		}
		i++;
	}
	updateLinkState();
}

function setItemMenu() {
	var handyItems = [
		"blackbelt",
		"sharp-beak",
		"poison-barb",
		"soft-sand",
		"hard-stone",
		"silverpowder",
		"spell-tag",
		"metal-coat",
		"charcoal",
		"mystic-water",
		"miracle-seed",
		"magnet",
		"twistedspoon",
		"nevermeltice",
		"dragon-fang",
		"blackglasses",
		"pink-bow",
		"quick-claw",
		"kings-rock",
		"thick-club",
		"metal-powder",
		"berry",
		"berry-juice",
		"gold-berry",
		"przcureberry",
		"mint-berry",
		"psncureberry",
		"ice-berry",
		"burnt-berry",
		"bitter-berry",
		"mysteryberry",
		"miracleberry",
	];
	if (game.name == "pk") {
		handyItems = [
			"black-belt",
			"sharp-beak",
			"poison-barb",
			"soft-sand",
			"hard-stone",
			"silverpowder",
			"spell-tag",
			"metal-coat",
			"charcoal",
			"mystic-water",
			"miracle-seed",
			"magnet",
			"twistedspoon",
			"nevermeltice",
			"dragon-fang",
			"blackglasses",
			"silk-scarf",
			"quick-claw",
			"kings-rock",
			"thick-club",
			"metal-powder",
			"oran-berry",
			"berry-juice",
			"sitrus-berry",
		];
	}
	var v = `<table><tr>`;
	for (var i = 0; i < handyItems.length; i++) {
		v += `<td style="cursor:pointer;" onclick="setPlayerItem('${handyItems[i]}')">${itemImage(handyItems[i])}</td>`;
		if ((i + 1) % 8 == 0 && i + 1 < handyItems.length) {
			v += `</tr><tr>`;
		}
	}
	v += `</tr></table>`;
	document.getElementById("item-menu").innerHTML = v;
}

function setEngineDisplayFlags(enabled) {
	var flags = ["dvs", "evs", "nature", "ability", "statistics"];
	var sheet = document.getElementById("dynamic-style");
	var content = "";
	for (const flag of flags) {
		if (!enabled.contains(flag)) {
			content += `
				.engine-flag-${flag} {
					display: none;
				}
			`;
		}
	}
	sheet.textContent = content;
}
