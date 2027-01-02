<template>
  <div
    class="game-page container"
    :class="{ 'is-rolling': dieNow || sceneNow, 'is-scene': sceneNow }"
  >
    <template v-if="game.phase === 'setup'">
      <div class="game-title-row page-title-row">
        <h1 class="page-main-title">{{ t("gameTitle") }}</h1>
        <span class="game-beta">{{ t("packBeta") }}</span>
      </div>

      <div v-if="game.notice" class="game-notice">
        {{ replacePlayer(game.notice.key, game.notice.player) }}
      </div>

      <div class="game-steps">
        <span
          class="game-step"
          :class="{
            active: setupStep === 1,
            done: setupStep > 1,
            'is-link': canGoBack,
          }"
          :role="canGoBack ? 'button' : null"
          :title="canGoBack ? t('packStepBack') : ''"
          @click="canGoBack && backToFormat()"
        >
          <b>1</b> {{ t("gameStepFormat") }}
        </span>
        <span
          class="game-step"
          :class="{
            active: setupStep === 2,
            done: setupStep > 2,
            'is-link': canBackToHeroes,
          }"
          :role="canBackToHeroes ? 'button' : null"
          :title="canBackToHeroes ? t('gameBackHeroes') : ''"
          @click="canBackToHeroes && backToHeroes()"
        >
          <b>2</b> {{ t("gameStepHeroes") }}
        </span>
        <span
          class="game-step"
          :class="{ active: setupStep === 3, done: setupStep > 3 }"
        >
          <b>3</b> {{ t("gameStepDice") }}
        </span>
        <span class="game-step" :class="{ active: setupStep === 4 }">
          <b>4</b> {{ t("gameStepMap") }}
        </span>
      </div>
    </template>

    <MoveStyleModal v-if="moveStyleOpen" @close="moveStyleOpen = false" />

    <RankedDraft
      v-if="draftShown"
      :seat="draftSeat"
      :me="draftMe"
      :foe="draftFoe"
    />

    <GameResult
      v-if="voidShown"
      mode="loss"
      :title="rankedL.voidTitle"
      :kicker="rankedL.kicker"
      :subtitle="rankedL.voided"
      :close-label="t('gameClose')"
      @close="voidShown = false"
    />

    <GameResult
      v-if="forfeitResult"
      mode="win"
      :title="t('gameVictory')"
      :kicker="rankedL.kicker"
      :subtitle="rankedL.foeLeftWin"
      :rated="ratedForfeit"
      :image="forfeitImage"
      :close-label="t('gameClose')"
      @close="closeForfeit"
    />

    <div
      v-if="afkFlash && game.phase === 'play'"
      class="game-afk-note"
      :class="{ last: afkFlash >= 3 }"
    >
      {{ rankedL.afkMove.replace("{n}", afkFlash).replaceAll("{of}", 4) }}
    </div>

    <div v-if="leaveLeft !== null" class="game-leave-note">
      <span class="game-reconnect-spin" />
      {{ rankedL.foeLeft.replace("{s}", leaveLeft) }}
    </div>

    <div v-if="bpResult && game.phase !== 'play'" class="game-leave-note">
      {{ bpL[bpResult] }}
      <button
        type="button"
        class="btn-close btn-close-white"
        @click="bpResult = ''"
      />
    </div>

    <OnlinePanel
      v-if="
        !draftShown &&
        !coach &&
        ((game.phase === 'setup' && setupStep <= 2) ||
          (netState.status === 'closed' && game.phase !== 'play'))
      "
      @local="chooseLocal"
      @bot="chooseBot"
      @online="chooseOnline"
    />

    <div
      v-if="
        netState.role &&
        game.phase === 'play' &&
        netState.status !== 'connected'
      "
      class="game-reconnect"
    >
      <div class="game-reconnect-box">
        <span class="game-reconnect-spin" />
        <p>
          {{
            netState.role === "host"
              ? t("onlineWaitFoe")
              : t("onlineReconnecting")
          }}
        </p>
        <p v-if="bpLeft !== null" class="game-reconnect-bp">
          {{ bpL.waiting.replace("{s}", bpLeft) }}
        </p>
        <p v-else-if="bpResult" class="game-reconnect-bp">
          {{ bpL[bpResult] }}
        </p>
        <span class="game-setup-room">{{ netState.code }}</span>
        <button
          class="btn btn-sm btn-outline-secondary action-btn"
          @click="leaveRoom"
        >
          {{ t("onlineLeave") }}
        </button>
      </div>
    </div>

    <div
      v-if="game.phase === 'setup' && setupStep > 1 && netState.role"
      class="game-setup-bar"
    >
      <span class="game-setup-room">{{ netState.code }}</span>
      <button
        class="btn btn-sm btn-outline-secondary action-btn"
        @click="leaveRoom"
      >
        {{ t("onlineLeave") }}
      </button>
    </div>

    <template v-if="game.phase === 'setup'">
      <div v-if="setupStep === 2 && !draftShown" class="game-setup gs">
        <div class="gs-duel">
          <template v-for="(player, index) in players" :key="player">
            <span v-if="index === 1" class="gs-vs">VS</span>
            <div
              class="gs-slot"
              :class="{
                'is-active': pickFor === player,
                'is-locked': !canEditSeat(player),
              }"
              :role="canEditSeat(player) ? 'button' : null"
              :tabindex="canEditSeat(player) ? 0 : null"
              @click="canEditSeat(player) && (pickFor = player)"
            >
              <img
                v-if="slotDeck(player)"
                class="gs-slot-img"
                :src="getHero(slotDeck(player).heroId).image"
                :alt="getHero(slotDeck(player).heroId).name"
              />
              <span v-else class="gs-slot-img gs-slot-empty">?</span>
              <span class="gs-slot-text">
                <small>{{ playerTag(player) }}</small>
                <b>{{
                  slotDeck(player)
                    ? deckTitle(slotDeck(player))
                    : t("onlineNotReady")
                }}</b>
                <span
                  v-if="
                    slotDeck(player) &&
                    !slotDeck(player).isTest &&
                    slotDeck(player).cardIds.length
                  "
                  class="gs-slot-meta"
                  >{{ deckMeta(slotDeck(player)) }}</span
                >
                <span v-if="online && game.lobby[player]" class="gs-slot-ready"
                  >✓ {{ t("onlineDeckReady") }}</span
                >
              </span>
              <button
                v-if="canEditSeat(player)"
                type="button"
                class="gs-dice"
                :title="t('gameRandom')"
                @click.stop="randomDeck(player)"
              >
                <AppIcon name="rolling-dices" />
              </button>
            </div>
          </template>
        </div>

        <div class="gs-picker">
          <div class="gs-tools">
            <span class="gs-for">{{ playerTag(pickFor) }}</span>
            <span v-if="rankedSetup" class="gs-ranked-note">{{
              t("gameRankedOnlyBase")
            }}</span>
            <div v-else class="gs-sources">
              <button
                v-for="source in ['base', 'draft', 'custom']"
                :key="source"
                type="button"
                class="gs-source"
                :class="{ on: deckSource[pickFor] === source }"
                @click="deckSource[pickFor] = source"
              >
                {{ t(sourceKeys[source]) }}
              </button>
            </div>
            <button
              type="button"
              class="gs-random"
              @click="randomDeck(pickFor)"
            >
              <AppIcon name="rolling-dices" /> {{ t("gameRandom") }}
            </button>
            <input
              v-model="deckSearch[pickFor]"
              type="search"
              class="game-search gs-search"
              :placeholder="t('gameSearch')"
            />
          </div>
          <p
            v-if="deckSource[pickFor] === 'draft' && !savedDecks.length"
            class="game-empty"
          >
            {{ t("gameNoSaved") }}
            <router-link :to="{ name: 'pack-draft' }">
              {{ t("packDraftTitle") }}
            </router-link>
          </p>
          <div class="gs-grid">
            <button
              v-for="deck in filteredDecks(pickFor)"
              :key="deck.id"
              type="button"
              class="gs-hero"
              :class="{
                'is-selected': selected[pickFor] === deck.id,
                'is-rival': rivalHero(pickFor) === deck.heroId,
                'is-disabled': takenBy(pickFor, deck),
              }"
              :data-deck="deck.id"
              :title="
                takenBy(pickFor, deck) ? t('gameHeroTaken') : deckMeta(deck)
              "
              @click="choosePick(pickFor, deck)"
            >
              <img
                v-if="getHero(deck.heroId).image"
                :src="getHero(deck.heroId).image"
                :alt="getHero(deck.heroId).name"
                loading="lazy"
              />
              <span class="gs-hero-name">{{ deckTitle(deck) }}</span>
              <span v-if="!deck.isTest" class="gs-hero-sub">{{
                getHero(deck.heroId).name
              }}</span>
              <span
                v-if="rivalHero(pickFor) === deck.heroId"
                class="gs-badge"
                >{{ playerLabel(opponentOf(pickFor)) }}</span
              >
            </button>
          </div>
        </div>

        <div class="gs-foot">
          <template v-if="online">
            <button
              class="btn btn-primary btn-sm action-btn"
              :disabled="!currentDeck"
              @click="onChooseDeck"
            >
              {{
                game.lobby[mySeat]
                  ? t("onlineChangeDeck")
                  : t("onlineConfirmDeck")
              }}
            </button>
            <button
              v-if="isHost"
              class="btn btn-success btn-sm action-btn"
              :disabled="!game.lobby.p1 || !game.lobby.p2"
              @click="startOnlineGame"
            >
              {{ t("gameNextMap") }} →
            </button>
            <span v-else class="game-prompt-line">{{
              t("onlineWaitHost")
            }}</span>
          </template>
          <button
            v-else
            class="btn btn-success action-btn gs-go"
            @click="onStart"
          >
            {{ t("gameNextMap") }} →
          </button>
        </div>
      </div>

      <button
        v-if="!draftShown"
        type="button"
        class="game-move-style"
        @click="moveStyleOpen = true"
      >
        <span>{{ t("moveStyleTitle") }}</span>
        <strong>{{ t("moveStyle_" + moveStyle) }}</strong>
        <small>{{ t("moveStyleNote_" + moveStyle) }}</small>
      </button>

      <div v-if="setupStep === 4" class="game-setup ms">
        <p class="game-prompt-line">
          {{
            solo
              ? t(iWonToss ? "tossYouWon" : "tossOppWon")
              : replacePlayer("diceWinner", game.toss.winner)
          }}
        </p>
        <div class="ms-layout" :class="{ 'is-view': !canPickMap }">
          <div class="ms-preview">
            <div class="ms-frame">
              <img
                v-if="pickedMap"
                :key="pickedMap.id"
                :src="pickedMap.image"
                :alt="pickedMap.name"
              />
              <AppIcon v-else class="ms-wait" name="treasure-map" size="48px" />
            </div>
            <div class="ms-info">
              <b>{{ pickedMap ? pickedMap.name : t("gameMapLabel") }}</b>
              <span v-if="pickedMap && pickedMap.set">{{ pickedMap.set }}</span>
            </div>
            <p
              v-if="game.toss.stage === 'map' && !canPickMap"
              class="game-prompt-line"
            >
              {{
                solo && !iWonToss
                  ? t("tossWaitMap")
                  : replacePlayer("diceChooser", game.toss.winner)
              }}
            </p>
            <template v-if="game.toss.stage !== 'map'">
              <p v-if="!solo || !iWonToss" class="game-prompt-line">
                {{
                  solo
                    ? t("tossPickOrder")
                    : replacePlayer("diceOrderChooser", orderChooser)
                }}
              </p>
              <p v-else class="game-prompt-line">{{ t("tossWaitOrder") }}</p>
            </template>
            <div class="ms-bar">
              <button
                v-if="canBackToHeroes"
                type="button"
                class="gs-back"
                @click="backToHeroes"
              >
                ← <span class="gs-txt">{{ t("gameBackHeroes") }}</span>
              </button>
              <template v-if="game.toss.stage === 'map' && canPickMap">
                <button
                  type="button"
                  class="gs-random"
                  :title="t('gameRandom')"
                  @click="randomMap"
                >
                  <AppIcon name="rolling-dices" />
                  <span class="gs-txt">{{ t("gameRandom") }}</span>
                </button>
                <button
                  class="btn btn-success action-btn ms-go"
                  :disabled="!game.mapId"
                  @click="confirmMap"
                >
                  {{ t("tossConfirmMap") }}
                </button>
              </template>
              <template
                v-if="game.toss.stage !== 'map' && (!solo || !iWonToss)"
              >
                <button
                  class="btn btn-success action-btn ms-go"
                  @click="chooseOrder(true)"
                >
                  {{ t("tossFirst") }}
                </button>
                <button
                  class="btn btn-primary action-btn ms-go"
                  @click="chooseOrder(false)"
                >
                  {{ t("tossSecond") }}
                </button>
              </template>
            </div>
          </div>

          <div v-if="canPickMap" class="ms-list">
            <input
              v-model="mapSearch"
              type="search"
              class="game-search"
              :placeholder="t('gameSearch')"
            />
            <div class="ms-grid">
              <button
                v-for="item in filteredMaps"
                :key="item.id"
                type="button"
                class="ms-tile"
                :class="{ 'is-selected': game.mapId === item.id }"
                @click="setMap(item.id)"
              >
                <img :src="item.image" :alt="item.name" loading="lazy" />
                <span>{{ item.name }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="game.toss && !mapsOpen" class="dice-overlay">
        <div class="dice-modal">
          <h2 class="dice-title">{{ t("tossTitle") }} · d20</h2>
          <DiceRoll
            :rolls="game.toss.rolls"
            :roll-key="game.toss.id"
            :winner="tossDone ? game.toss.winner : null"
            @done="tossDone = true"
          />
          <div class="dice-names">
            <div
              v-for="player in players"
              :key="player"
              class="dice-name"
              :class="{
                'is-winner': tossDone && game.toss.winner === player,
              }"
            >
              <span class="dice-name-label">{{ playerTag(player) }}</span>
              <span class="dice-name-value">
                {{ tossDone ? game.toss.rolls[player] : "?" }}
              </span>
            </div>
          </div>
          <template v-if="tossDone">
            <p v-if="game.toss.rerolls" class="game-prompt-line">
              {{ t("tossReroll") }}
            </p>
            <p class="game-prompt-line">
              {{
                solo
                  ? t(iWonToss ? "tossYouWon" : "tossOppWon")
                  : replacePlayer("diceWinner", game.toss.winner)
              }}
            </p>
            <button
              class="btn btn-success btn-sm action-btn"
              @click="mapsOpen = true"
            >
              {{ t("diceToMaps") }}
            </button>
          </template>
        </div>
      </div>
    </template>

    <template v-else>
      <p v-if="game.phase === 'startpick'" class="game-prompt-line is-float">
        {{
          startPickMine
            ? t("gameStartPickYou")
            : replacePlayer("gameStartPickWait", startPickTurn)
        }}
      </p>
      <p v-else-if="waitingOpponent" class="game-prompt-line is-float">
        {{ t("onlineWaitMove") }}
      </p>
      <p v-else-if="placingKid" class="game-prompt-line is-float">
        {{ kidPending ? t("promptPlaceKidConfirm") : promptTitle(spacePrompt) }}
        <button
          v-if="kidPending"
          class="btn btn-success btn-sm action-btn"
          @click="confirmKid"
        >
          {{ t("gameConfirm") }}
        </button>
        <button
          v-if="kidPending"
          class="btn btn-sm btn-outline-light action-btn"
          @click="kidPending = null"
        >
          {{ t("gameCancel") }}
        </button>
      </p>
      <p v-else-if="spacePrompt && boostOpen" class="game-prompt-line is-float">
        {{ t("promptBoostMove") }}
        <button
          class="btn btn-sm btn-outline-light action-btn"
          @click="boostOpen = false"
        >
          {{ t("gameCancel") }}
        </button>
      </p>
      <p
        v-else-if="spacePrompt && !floatHidden && !coachBoard"
        class="game-prompt-line is-float"
      >
        {{ walkRoute ? t("moveStyleWalking") : promptTitle(spacePrompt) }}
        <button
          v-for="door in walkRoute ? [] : doorOptions"
          :key="door.id"
          class="btn btn-sm btn-warning action-btn"
          @click="toggleDoor(door.id)"
        >
          {{ t(door.open ? "gameDoorClose" : "gameDoorOpen") }}
        </button>
        <button
          v-if="spacePrompt.confirm && !walkRoute"
          class="btn btn-success btn-sm action-btn"
          @click="answerPrompt(null)"
        >
          {{ t("gameConfirm") }}
        </button>
        <button
          v-else-if="!spacePrompt.required && !walkRoute"
          class="btn btn-sm btn-outline-light action-btn"
          @click="skipSpace"
        >
          {{ t(spacePrompt.left ? "gameStopMove" : "gameSkip") }}
        </button>
        <button
          v-if="canBoost"
          class="btn btn-sm action-btn game-boost"
          @click="boostOpen = true"
        >
          <ActionIcon name="boost" />{{ t("gameBoost") }}
        </button>
        <button
          v-if="spacePrompt.undo && !walkRoute"
          class="btn btn-sm btn-outline-light action-btn"
          @click="doUndo"
        >
          ↶ {{ t("gameUndo") }}
        </button>
        <button
          type="button"
          class="float-eye"
          :title="t('combatHide')"
          :aria-label="t('combatHide')"
          @click="floatHidden = true"
        >
          <AppIcon name="eyeball" />
        </button>
      </p>
      <p
        v-else-if="handPrompt && !floatHidden && !defenseSkip && !hubShown"
        class="game-prompt-line is-float"
      >
        {{ promptTitle(handPrompt) }}
        <span
          v-if="handPrompt.hint"
          class="game-hint"
          :class="{ 'is-spidey': handPrompt.hint.key === 'promptSpideySense' }"
        >
          <AppIcon
            v-if="handPrompt.hint.key === 'promptSpideySense'"
            name="spider-alt"
          />
          {{ t(handPrompt.hint.key).replace("{n}", handPrompt.hint.n) }}
        </span>
        <button
          class="btn btn-success btn-sm action-btn"
          :disabled="selection.length < handPrompt.min"
          @click="confirmCards"
        >
          {{ selection.length ? t("gameConfirm") : t(handPrompt.skip) }}
          <template v-if="handPrompt.max > 1">
            ({{ selection.length }}/{{ handPrompt.max }})
          </template>
        </button>
        <button
          type="button"
          class="float-eye"
          :title="t('combatHide')"
          :aria-label="t('combatHide')"
          @click="floatHidden = true"
        >
          <AppIcon name="eyeball" />
        </button>
      </p>
      <button
        v-if="
          floatHidden &&
          !hubShown &&
          (spacePrompt || (handPrompt && !defenseSkip))
        "
        type="button"
        class="modal-peek"
        @click="floatHidden = false"
      >
        <AppIcon name="eyeball" /> {{ t("gameShowPopup") }}
      </button>

      <div class="game-layout">
        <div class="game-bar">
          <div
            class="game-banner"
            :class="game.phase === 'over' ? 'is-done' : 'is-' + game.turn"
          >
            <template v-if="game.phase === 'over'">
              <button class="game-banner-result" @click="resultOpen = true">
                {{ replacePlayer("gameWinner", game.winner) }}
              </button>
            </template>
            <template v-else-if="game.phase === 'mulligan'">
              {{ t("mulliganBanner") }}
            </template>
            <template v-else-if="game.phase === 'startpick'">
              {{ t("gameStartPickBanner") }}
            </template>
            <template v-else-if="game.phase === 'kidpick'">
              {{ t("kidPickBanner") }}
            </template>
            <template v-else-if="game.phase === 'gearpick'">
              {{ t("gearPickBanner") }}
            </template>
            <template v-else>
              {{ replacePlayer("gameTurnOf", game.turn) }} ·
              {{ t("gameActionsLeft").replace("{n}", game.actions) }}
            </template>
          </div>

          <div class="game-actions">
            <button
              class="btn btn-success btn-sm action-btn"
              :disabled="!available.maneuver"
              @click="doManeuver"
            >
              <ActionIcon name="maneuver" />{{ t("gameManeuver") }}
            </button>
            <button
              class="btn btn-warning btn-sm action-btn"
              :disabled="!available.scheme"
              @click="doScheme"
            >
              <ActionIcon name="scheme" />{{ t("gameScheme") }}
            </button>
            <button
              class="btn btn-danger btn-sm action-btn"
              :disabled="!available.attack"
              @click="doAttack"
            >
              <ActionIcon name="attack" />{{ t("gameAttack") }}
            </button>
            <button
              v-if="canSkipFree"
              class="btn btn-sm action-btn game-skip"
              @click="doSkipFree"
            >
              <ActionIcon name="skip" />{{ t("gameEndTurn") }}
            </button>
            <button
              v-if="spacePrompt && (placingKid || boostOpen)"
              class="btn btn-sm action-btn game-skip"
              @click="answerPrompt(null)"
            >
              <ActionIcon name="skip" />{{
                t(spacePrompt.left ? "gameStopMove" : "gameSkip")
              }}
            </button>
          </div>
        </div>
        <div
          v-for="player in players"
          :key="player"
          class="game-player"
          :class="[
            'is-' + player,
            'slot-' + player,
            {
              'is-active': game.phase !== 'over' && game.turn === player,
              'is-idle': game.phase !== 'over' && game.turn !== player,
              'is-enraged': enraged(player),
            },
          ]"
        >
          <img
            v-if="heroOf(player).image"
            class="game-player-avatar is-clickable"
            @click="openSeat(player)"
            :src="heroOf(player).image"
            :alt="heroOf(player).name"
          />
          <div class="game-player-name">{{ playerTag(player) }}</div>
          <div class="game-player-hero">{{ heroOf(player).name }}</div>
          <div class="game-player-hp">
            <span class="game-hp-icon"><AppIcon name="hearts" /></span>
            <span class="game-hp-value">{{ game.players[player].hp }}</span>
            <span class="game-hp-max">/ {{ game.players[player].maxHp }}</span>
          </div>
          <div class="game-hp">
            <div
              class="game-hp-fill"
              :style="{
                width:
                  (game.players[player].hp / game.players[player].maxHp) * 100 +
                  '%',
              }"
            ></div>
          </div>
          <div class="game-hero-chips">
            <span class="game-hero-chip">
              <RogueIcon name="foot" metal="bronze" size="1.1em" />
              {{ heroOf(player).move
              }}<template v-if="moveBonus(player)"
                >+{{ moveBonus(player) }}</template
              >
            </span>
            <span class="game-hero-chip">
              <RogueIcon
                :name="
                  heroOf(player).attack === 'melee'
                    ? 'crossedSwords'
                    : 'bowArrow'
                "
                metal="silver"
                size="1.1em"
              />
              {{
                t(
                  heroOf(player).attack === "melee"
                    ? "packAttackMelee"
                    : "packAttackRange",
                )
              }}<template v-if="heroOf(player).large"> · 2</template>
            </span>
          </div>
          <div v-if="heroOf(player).sidekick" class="game-sidekick game-kids">
            <img
              v-if="heroOf(player).sidekick.small"
              class="game-kid-icon"
              :src="heroOf(player).sidekick.image"
              :alt="heroOf(player).sidekick.name"
              :title="heroOf(player).sidekick.name"
            />
            <span v-else class="game-sidekick-name">
              {{
                (heroOf(player).sidekick.choices &&
                  game.players[player].sidekicks[0]?.name) ||
                heroOf(player).sidekick.name
              }}
            </span>
            <span
              class="game-kid-attack"
              :title="
                t(
                  heroOf(player).sidekick.attack === 'melee'
                    ? 'packAttackMelee'
                    : 'packAttackRange',
                )
              "
            >
              <RogueIcon
                :name="
                  heroOf(player).sidekick.attack === 'melee'
                    ? 'crossedSwords'
                    : 'bowArrow'
                "
                metal="silver"
                size="1em"
              />
              {{
                t(
                  heroOf(player).sidekick.attack === "melee"
                    ? "packAttackMelee"
                    : "packAttackRange",
                )
              }}
            </span>
            <span v-if="heroOf(player).sidekick.small" class="game-sidekick-hp">
              {{
                t("gameSquirrelCount", {
                  n: ridersLeft(player),
                  max: heroOf(player).sidekick.count,
                })
              }}
            </span>
            <span
              v-for="kid in heroOf(player).sidekick.small
                ? []
                : game.players[player].sidekicks"
              :key="kid.id"
              class="game-sidekick-hp"
            >
              <AppIcon name="hearts" /> {{ kid.hp
              }}<template v-if="kid.maxHp > 1">/{{ kid.maxHp }}</template>
            </span>
            <span
              v-if="
                !heroOf(player).sidekick.small &&
                !game.players[player].sidekicks.length
              "
              class="game-sidekick-hp is-down"
            >
              <template v-if="heroOf(player).sidekick.summon">—</template>
              <AppIcon v-else name="tombstone" />
            </span>
          </div>
          <div
            v-if="
              heroOf(player).id === 'dr-jill-trent' && game.gadget?.[player]
            "
            class="game-gadget"
            role="button"
            tabindex="0"
            @click="gadgetView = game.gadget[player]"
            @keydown.enter="gadgetView = game.gadget[player]"
          >
            <img
              class="game-gadget-img"
              :src="gadgetImage(game.gadget[player])"
              :alt="gadgetName(game.gadget[player])"
            />
            <span class="game-gadget-name">
              {{ gadgetName(game.gadget[player]) }}
            </span>
          </div>
          <div
            v-if="game.players[player].ongoing"
            class="game-sidekick"
            role="button"
            tabindex="0"
            @click="logCardView = getCard(game.players[player].ongoing)"
            @keydown.enter="logCardView = getCard(game.players[player].ongoing)"
          >
            <span class="game-sidekick-name">
              <AppIcon name="infinity" />
              {{ getCard(game.players[player].ongoing).name }}
            </span>
            <span class="game-sidekick-hp">{{ t("gameOngoing") }}</span>
          </div>
          <div
            v-if="heroOf(player).id === 'alice' && game.players[player].size"
            class="game-size"
            role="button"
            tabindex="0"
            @click="gadgetView = game.players[player].size"
            @keydown.enter="gadgetView = game.players[player].size"
          >
            <img
              class="game-size-img"
              :src="gadgetImage(game.players[player].size)"
              :alt="gadgetName(game.players[player].size)"
            />
            <span class="game-size-text">
              <b>
                {{
                  t(
                    game.players[player].size === "big"
                      ? "gameSizeBigShort"
                      : "gameSizeSmallShort",
                  )
                }}
              </b>
              <span>
                {{
                  t(
                    game.players[player].size === "big"
                      ? "gameSizeBigBonus"
                      : "gameSizeSmallBonus",
                  )
                }}
              </span>
            </span>
          </div>
          <div
            v-if="
              heroOf(player).id === 'moon-knight' &&
              game.players[player].identity
            "
            class="game-identity"
          >
            <div
              class="game-identity-now"
              role="button"
              tabindex="0"
              @click="gadgetView = game.players[player].identity"
              @keydown.enter="gadgetView = game.players[player].identity"
            >
              <img
                class="game-gadget-img"
                :src="gadgetImage(game.players[player].identity)"
                :alt="gadgetName(game.players[player].identity)"
              />
              <span class="game-gadget-name">
                {{ t("identityNow") }}:
                {{ gadgetName(game.players[player].identity) }}
              </span>
            </div>
            <span class="game-identity-bonus">
              {{ identityBonus(game.players[player].identity) }}
            </span>
          </div>
          <div
            v-if="heroOf(player).id === 'deadman-danny'"
            class="game-sidekick"
            role="button"
            tabindex="0"
            @click="abilityView = 'hero'"
            @keydown.enter="abilityView = 'hero'"
          >
            <span class="game-sidekick-name">
              <AppIcon name="flame" /> {{ game.players[player].heat }} / 3
            </span>
            <span class="game-sidekick-hp">{{ t("gameHeat") }}</span>
          </div>
          <div
            v-else-if="
              heroOf(player).id === 'beowulf' || game.players[player].rage > 0
            "
            class="game-sidekick"
          >
            <span class="game-sidekick-name game-hellfire-row">
              <img
                v-for="n in 3"
                :key="n"
                class="game-rage-token"
                :class="{ 'is-spent': n > (game.players[player].rage || 0) }"
                :src="'images/tokens/rage.webp'"
                alt=""
              />
            </span>
            <span class="game-sidekick-hp">{{ t("gameRage") }}</span>
          </div>
          <div
            v-else-if="heroOf(player).id === 'donatello'"
            class="game-inventions"
          >
            <span class="game-inventions-title">{{ t("gameInventions") }}</span>
            <div
              v-for="slot in inventionSlots(player)"
              :key="slot.key"
              class="game-invention"
              :class="{ 'is-active': slot.active }"
              role="button"
              tabindex="0"
              @click="slot.id && (logCardView = getCard(slot.id))"
              @keydown.enter="slot.id && (logCardView = getCard(slot.id))"
            >
              <span class="game-invention-mark">{{
                slot.active ? "✓" : "○"
              }}</span>
              <span class="game-invention-name">{{ slot.name }}</span>
              <span class="game-invention-bonus">{{ t(slot.bonus) }}</span>
            </div>
          </div>
          <div
            v-else-if="heroOf(player).id === 'john-henry'"
            class="game-hellboy"
          >
            <div
              class="game-sidekick game-tracks"
              :title="`${tracksLeft(player)} / 10`"
            >
              <img
                v-for="n in 10"
                :key="n"
                class="game-track-token"
                :class="{ 'is-spent': n > tracksLeft(player) }"
                :src="'images/tokens/track.webp'"
                alt=""
              />
            </div>
            <div class="game-sidekick">
              <span class="game-sidekick-name">{{ t("gameHammerCount") }}</span>
              <span class="game-sidekick-hp">{{ hammerCount(player) }}</span>
            </div>
            <div
              class="game-sidekick game-paths"
              :class="{ 'is-done': pathCount(player) >= 4 }"
            >
              <img
                class="game-track-token"
                :src="'images/tokens/track.webp'"
                alt=""
              />
              <span class="game-sidekick-name">{{ t("gamePathCount") }}</span>
              <span class="game-sidekick-hp"
                >{{ Math.min(pathCount(player), 4) }}/4</span
              >
            </div>
          </div>
          <button
            v-else-if="heroOf(player).id === 'deadpool'"
            type="button"
            class="game-rage game-callme-btn"
            :class="{ 'is-ready': callMeSignedBy(player) }"
            @click="callMeView = player"
          >
            <span class="game-rage-label">{{ t("gameCallMeTitle") }}</span>
            <span class="game-rage-sub">{{
              t("gameCallMeCount", { n: callMeNames(player).length })
            }}</span>
          </button>
          <div
            v-else-if="heroOf(player).id === 'daredevil'"
            class="game-rage"
            :class="{ 'is-ready': game.players[player].hand.length <= 2 }"
          >
            <span class="game-rage-label">{{
              t(
                game.players[player].hand.length <= 2
                  ? "gameRadarOn"
                  : "gameRadarOff",
              )
            }}</span>
          </div>
          <div
            v-else-if="heroOf(player).id === 'loki'"
            class="game-rage"
            :title="heroOf(player).passive?.text?.[lang] || ''"
          >
            <span class="game-rage-label">{{
              t("gameTricks", { n: lokiTricks(player).length })
            }}</span>
            <span class="game-rage-sub">{{
              t("gameLokiMove", { n: lokiTricks(player).length })
            }}</span>
            <span v-if="lokiTricks(player).length" class="pandora-panel-row">
              <img
                v-for="id in lokiTricks(player)"
                :key="id"
                :src="uaCardSrc(getCard(id), lang)"
                :alt="getCard(id)?.name"
                :title="getCard(id)?.name"
                class="line-mini"
                @click="logCardView = getCard(id)"
              />
            </span>
            <span
              v-if="game.players[player].discard?.length"
              class="game-rage-sub"
              >{{ t("gamePileTop") }}</span
            >
            <img
              v-if="game.players[player].discard?.length"
              :src="
                getCard(
                  game.players[player].discard[
                    game.players[player].discard.length - 1
                  ],
                )?.image
              "
              alt=""
              class="pile-top-mini"
              @click="
                logCardView = getCard(
                  game.players[player].discard[
                    game.players[player].discard.length - 1
                  ],
                )
              "
            />
          </div>
          <div
            v-else-if="heroOf(player).id === 'sinbad'"
            class="game-rage"
            :title="heroOf(player).passive?.text?.[lang] || ''"
          >
            <span class="game-rage-label">{{
              t("gameVoyages", { n: voyages(player).length })
            }}</span>
            <span class="game-rage-sub">{{
              t("gameVoyagesMove", { n: voyages(player).length })
            }}</span>
            <span v-if="voyages(player).length" class="pandora-panel-row">
              <img
                v-for="id in voyages(player)"
                :key="id"
                :src="uaCardSrc(getCard(id), lang)"
                :alt="getCard(id)?.name"
                :title="getCard(id)?.name"
                class="line-mini"
                @click="logCardView = getCard(id)"
              />
            </span>
          </div>
          <div
            v-else-if="heroOf(player).id === 'dr-sattler'"
            class="game-rage"
            :title="heroOf(player).passive?.text?.[lang] || ''"
          >
            <span class="game-rage-label">{{ t("gameInsight") }}</span>
            <span class="game-rage-sub">{{
              t("gameInsightLeft", {
                n: game.players[player].insight?.length || 0,
                s: 5 - (game.players[player].insight?.length || 0),
              })
            }}</span>
          </div>
          <div
            v-else-if="heroOf(player).id === 'titania'"
            class="game-rage glamour-panel"
            :title="heroOf(player).passive?.text?.[lang] || ''"
          >
            <span class="game-rage-label">{{
              game.players[player].glamour
                ? getCard(game.players[player].glamour)?.name
                : t("gameGlamourNone")
            }}</span>
            <span class="game-rage-sub">{{
              t("gameGlamourDeck", {
                n: game.players[player].glamours?.length || 0,
              })
            }}</span>
            <span class="game-rage-sub">
              {{ t("gameGlamourDiscarded") }}
              <b>{{ game.players[player].glamourDiscard?.length || 0 }}</b>
            </span>
            <img
              v-if="game.players[player].glamour"
              :src="uaCardSrc(getCard(game.players[player].glamour), lang)"
              :alt="getCard(game.players[player].glamour)?.name"
              class="glamour-face"
              @click="
                glamourOwner = player;
                logCardView = getCard(game.players[player].glamour);
              "
            />
          </div>
          <div
            v-else-if="heroOf(player).id === 'shakespeare'"
            class="game-rage line-panel"
            :title="heroOf(player).passive?.text?.[lang] || ''"
          >
            <span class="game-rage-label">{{ t("gameLine") }}</span>
            <span class="game-rage-sub">{{
              t("gameLineSyll", { n: lineSyllables(game.players[player].line) })
            }}</span>
            <span
              v-if="game.players[player].line?.length"
              class="pandora-panel-row"
            >
              <img
                v-for="id in game.players[player].line"
                :key="id"
                :src="uaCardSrc(getCard(id), lang)"
                :alt="getCard(id)?.name"
                :title="getCard(id)?.name"
                class="line-mini"
                @click="logCardView = getCard(id)"
              />
            </span>
          </div>
          <div
            v-else-if="heroOf(player).id === 'pandora'"
            class="game-rage pandora-panel"
            role="button"
            tabindex="0"
            :title="heroOf(player).passive?.text?.[lang] || ''"
            @click="boxView = player"
            @keydown.enter="boxView = player"
          >
            <span class="game-rage-label">{{ t("gameBoxTitle") }}</span>
            <span class="game-rage-sub">{{
              game.players[player].revealed?.length
                ? t("gameBoxFeathers", {
                    n: boxFeathers(game.players[player].revealed),
                  })
                : t("gameBoxEmpty")
            }}</span>
            <span
              v-if="game.players[player].revealed?.length"
              class="pandora-panel-row"
            >
              <img
                v-for="id in game.players[player].revealed"
                :key="id"
                :src="miseryImage(id)"
                :alt="id"
                class="pandora-mini"
              />
            </span>
          </div>
          <div
            v-else-if="heroOf(player).id === 'elektra'"
            class="game-rage"
            :class="{ 'is-on': game.players[player].resurrected }"
            :title="heroOf(player).passive?.text?.[lang] || ''"
          >
            <span v-if="game.players[player].dormant" class="game-rage-label">{{
              t("gameDormant")
            }}</span>
            <img
              v-else-if="game.players[player].resurrected"
              class="game-resurrect-icon"
              :src="RESURRECT_IMG"
              :alt="t('gameResurrected')"
              :title="t('gameResurrected')"
            />
            <span v-else class="game-rage-label">{{ t("gameFirstLife") }}</span>
            <span v-if="game.players[player].dormant" class="game-rage-sub">{{
              t("gameDormantSub")
            }}</span>
            <span
              v-else-if="!game.players[player].resurrected"
              class="game-rage-sub game-resurrect-off"
              >{{ t("gameFirstLifeSub") }}
              <img :src="RESURRECT_IMG" :alt="t('gameResurrected')" />
              {{ t("gameFirstLifeSubEnd") }}</span
            >
          </div>
          <div
            v-else-if="heroOf(player).id === 'eredin'"
            class="game-rage"
            :class="{ 'is-on': enraged(player) }"
            :title="t('gameRageHint')"
          >
            <span class="game-rage-label">{{
              t(enraged(player) ? "gameRageOn" : "gameRageOff")
            }}</span>
            <span class="game-rage-sub">{{
              enraged(player)
                ? t("gameRageBonus")
                : t("gameRageRiders", { n: ridersLeft(player) })
            }}</span>
          </div>
          <button
            v-else-if="heroOf(player).id === 'wayward-sisters'"
            type="button"
            class="cauldron-panel"
            :class="{ 'is-ready': spellsReadyOf(player).length }"
            :title="t('gameCauldron')"
            @click="cauldronView = player"
          >
            <span class="cauldron-pot">
              <img :src="CAULDRON_IMG" alt="" />
              <b>{{ game.players[player].discard.length }}</b>
            </span>
            <span class="cauldron-side">
              <span class="cauldron-label">{{ t("gameCauldron") }}</span>
              <span class="cauldron-icons">
                <img
                  v-for="item in INGREDIENTS"
                  :key="item"
                  :src="'images/tokens/ingredient_' + item + '.webp'"
                  :alt="item"
                  :class="{ 'is-on': ingredientsOf(player).has(item) }"
                />
              </span>
              <span v-if="spellsReadyOf(player).length" class="cauldron-ready"
                >✦ {{ spellsReadyOf(player).length }}</span
              >
            </span>
          </button>
          <button
            v-else-if="heroOf(player).id === 'rosie-the-riveter'"
            type="button"
            class="game-upgrades"
            :title="t('gameUpgradesTitle')"
            @click="upgradeView = player"
          >
            <span class="game-upgrades-head">
              {{ t("gameUpgradesTitle") }}
              <b>{{ upgradeCountOf(player) }}/4</b>
            </span>
            <span class="game-upgrades-row">
              <img
                v-for="item in game.players[player].upgrades || []"
                :key="item.id"
                class="game-upgrade"
                :class="{ 'is-active': item.active }"
                :src="
                  'images/tokens/rosie_' +
                  item.id +
                  (item.active ? '_on' : '_off') +
                  '.webp'
                "
                :alt="t('gameUpgrade_' + item.id)"
              />
            </span>
          </button>
          <div v-else-if="heroOf(player).id === 'hellboy'" class="game-hellboy">
            <div
              class="game-gadget"
              role="button"
              tabindex="0"
              @click="gadgetView = hellboyForm(player)"
              @keydown.enter="gadgetView = hellboyForm(player)"
            >
              <img
                class="game-gadget-img"
                :src="gadgetImage(hellboyForm(player))"
                :alt="gadgetName(hellboyForm(player))"
              />
              <span class="game-gadget-name">
                {{ gadgetName(hellboyForm(player)) }}
              </span>
            </div>
            <div class="game-sidekick">
              <span class="game-sidekick-name">{{
                t("gameDestinyLabel")
              }}</span>
              <span class="game-sidekick-hp">{{ destinyCount(player) }}</span>
            </div>
          </div>
          <div v-else-if="heroOf(player).id === 'krang'" class="game-machines">
            <span class="game-upgrades-head">
              {{ t("gameMachines") }}
              <b>{{ game.players[player].machines || 0 }}/3</b>
            </span>
            <span class="game-machines-row">
              <img
                v-for="n in 3"
                :key="n"
                class="game-machine"
                :src="
                  n <= (game.players[player].machines || 0)
                    ? 'images/tokens/krang_machine_on.webp'
                    : 'images/tokens/krang_machine_off.webp'
                "
                :alt="
                  t(
                    n <= (game.players[player].machines || 0)
                      ? 'gameMachineOn'
                      : 'gameMachineOff',
                  )
                "
              />
            </span>
          </div>
          <div
            v-else-if="heroOf(player).id === 'shredder'"
            class="game-sidekick"
          >
            <span class="game-sidekick-name game-hellfire-row">
              <img
                class="game-source-token"
                :src="'images/tokens/foot.webp'"
                alt=""
              />
              {{ t("gameFootOnMap") }}
            </span>
            <span class="game-sidekick-hp">{{
              game.players[player].foot?.length || 0
            }}</span>
          </div>
          <div v-else-if="heroOf(player).id === 'spike'" class="game-sidekick">
            <span class="game-sidekick-name game-hellfire-row">
              <img
                v-for="n in 3"
                :key="n"
                class="game-coil-token"
                :class="{ 'is-spent': n > 3 - shadowsPlaced(player) }"
                :src="'images/tokens/shadow.webp'"
                alt=""
              />
            </span>
            <span class="game-sidekick-hp">{{ t("gameShadows") }}</span>
          </div>
          <div v-else-if="heroOf(player).id === 'ciri'" class="game-sidekick">
            <span class="game-sidekick-name game-hellfire-row">
              <img
                class="game-source-token"
                :src="'images/tokens/ciri_source.webp'"
                alt=""
              />
              {{ t("gameSourceCount") }}
            </span>
            <span class="game-sidekick-hp">{{
              sourceCountOf(player) >= 7
                ? `${sourceCountOf(player)} · ${t("gameSourceLocked")}`
                : sourceCountOf(player)
            }}</span>
          </div>
          <div
            v-else-if="heroOf(player).id === 'muhammad-ali'"
            class="game-sidekick game-stance"
          >
            <img
              class="game-stance-icon"
              :src="
                game.players[player].stance === 'sting'
                  ? 'images/tokens/bee_stance.webp'
                  : 'images/tokens/butterfly_stance.webp'
              "
              :alt="
                t(
                  game.players[player].stance === 'sting'
                    ? 'gameStanceSting'
                    : 'gameStanceFloat',
                )
              "
              :title="
                t(
                  game.players[player].stance === 'sting'
                    ? 'gameStanceSting'
                    : 'gameStanceFloat',
                )
              "
            />
            <span class="game-stance-hint">{{
              t(
                game.players[player].stance === "sting"
                  ? "gameStanceStingHint"
                  : "gameStanceFloatHint",
              )
            }}</span>
          </div>
          <div
            v-else-if="heroOf(player).id === 'george-washington'"
            class="game-sidekick"
          >
            <span class="game-sidekick-name game-hellfire-row">
              <img
                v-for="n in 4"
                :key="n"
                class="game-ruse-token"
                :class="{ 'is-spent': n > (game.players[player].ruse || 0) }"
                :src="'images/tokens/ruse.webp'"
                alt=""
              />
            </span>
            <span class="game-sidekick-hp">{{ t("gameRuse") }}</span>
          </div>
          <div
            v-else-if="heroOf(player).id === 'abe-sapien'"
            class="game-sidekick"
          >
            <span class="game-sidekick-name game-hellfire-row">
              <img
                v-for="n in 2"
                :key="n"
                class="game-intuition-token"
                :src="
                  n <= (game.players[player].intuition || 0)
                    ? 'images/tokens/intuition_on.webp'
                    : 'images/tokens/intuition_off.webp'
                "
                alt=""
              />
            </span>
            <span class="game-sidekick-hp">{{ t("gameIntuition") }}</span>
          </div>
          <div v-else-if="heroOf(player).id === 'willow'" class="game-sidekick">
            <span class="game-sidekick-name game-hellfire-row">
              <img
                class="game-willow-form"
                :src="
                  game.players[player].dark
                    ? 'images/tokens/dark_willow_form.webp'
                    : 'images/tokens/willow_form.webp'
                "
                alt=""
              />
              {{
                t(
                  game.players[player].dark
                    ? "gameDarkWillowForm"
                    : "gameWillowForm",
                )
              }}
            </span>
            <span class="game-sidekick-hp">{{ t("gameForm") }}</span>
          </div>
          <button
            v-else-if="heroOf(player).id === 'little-red'"
            type="button"
            class="game-sidekick game-basket"
            :disabled="!basketCard(player)"
            @click="logCardView = basketCard(player)"
          >
            <img
              v-if="basketCard(player)"
              class="game-basket-card"
              :src="basketCard(player).image"
              :alt="basketCard(player).name"
            />
            <span class="game-sidekick-name">
              <AppIcon v-if="basketIcon(player)" :name="basketIcon(player)" />
              {{ t(basketLabel(player)) }}
            </span>
            <span class="game-sidekick-hp">{{ t("gameBasket") }}</span>
          </button>
          <div
            v-else-if="heroOf(player).id === 'jekyll-hyde'"
            class="game-sidekick"
          >
            <span class="game-sidekick-name game-hellfire-row">
              <img
                class="game-form-token"
                :src="game.players[player].skin || heroOf(player).image"
                alt=""
              />
              {{ game.players[player].lead }}
            </span>
            <span class="game-sidekick-hp">{{ t("gameForm") }}</span>
          </div>
          <div
            v-else-if="heroOf(player).id === 'robert-muldoon'"
            class="game-sidekick"
          >
            <span class="game-sidekick-name game-hellfire-row">
              <img
                class="game-trap-token"
                :src="'images/tokens/trap.webp'"
                alt=""
              />
              {{ game.players[player].trapSupply || 0 }} / 8
            </span>
            <span class="game-sidekick-hp">{{ t("gameTraps") }}</span>
          </div>
          <div
            v-else-if="heroOf(player).id === 'nikola-tesla'"
            class="game-sidekick"
          >
            <span class="game-sidekick-name game-hellfire-row">
              <img
                v-for="n in 2"
                :key="n"
                class="game-coil-token"
                :class="{ 'is-spent': n > (game.players[player].coils || 0) }"
                :src="'images/tokens/tesla_coil.webp'"
                alt=""
              />
            </span>
            <span class="game-sidekick-hp">{{ t("gameCoils") }}</span>
          </div>
          <div
            v-else-if="
              heroOf(player).id === 'ghost-rider' ||
              game.players[player].hellfire > 0
            "
            class="game-sidekick game-hellfire"
          >
            <span class="game-sidekick-name game-hellfire-row">
              <img
                v-for="n in 5"
                :key="n"
                class="game-hellfire-token"
                :class="{
                  'is-spent': n > (game.players[player].hellfire || 0),
                }"
                :src="`images/tokens/hellfire_${n}.webp`"
                alt=""
              />
            </span>
            <span class="game-sidekick-hp">{{ t("gameHellfire") }}</span>
          </div>
          <div
            v-else-if="heroOf(player).id === 'blackbeard'"
            class="game-sidekick"
          >
            <span class="game-sidekick-name game-coins">
              <img :src="DOUBLOON_IMG" :alt="t('gameCoins')" />
              {{ game.players[player].coins }}
            </span>
            <span class="game-sidekick-hp">{{ t("gameCoins") }}</span>
          </div>
          <div
            v-if="
              heroOf(player).id !== 'blackbeard' &&
              heroOf(opponentOf(player))?.id === 'blackbeard'
            "
            class="game-sidekick"
          >
            <span class="game-sidekick-name game-coins">
              <img :src="DOUBLOON_IMG" :alt="t('gameCoins')" />
              {{ game.treasury }}
            </span>
            <span class="game-sidekick-hp">{{ t("gameTreasury") }}</span>
          </div>
          <button
            v-if="heroOf(player).id === 'black-panther'"
            type="button"
            class="game-suit"
            @click="suitView = player"
          >
            <span class="game-suit-icon"><AppIcon name="shield" /></span>
            <span class="game-suit-title">{{ t("gameSuit") }}</span>
            <span class="game-suit-count">
              {{ (game.players[player].suit || []).length }}
            </span>
          </button>
          <div class="game-counters">
            <div class="game-counter" :title="t('gameHand')">
              <span class="game-counter-icon"><AppIcon name="hand" /></span>
              <span class="game-counter-value">
                {{ game.players[player].hand.length }}
              </span>
              <span class="game-counter-label">{{ t("gameHand") }}</span>
            </div>
            <button
              type="button"
              class="game-counter is-button"
              :title="t('gameViewDeck')"
              @click="deckView = player"
            >
              <span class="game-counter-icon"
                ><AppIcon name="book-pile"
              /></span>
              <span class="game-counter-value">
                {{ game.players[player].deck.length }}
              </span>
              <span class="game-counter-label"
                >{{ t("gameDeck") }}
                <AppIcon name="magnifying-glass" size="0.9em"
              /></span>
            </button>
            <button
              type="button"
              class="game-counter is-button"
              :title="t('gameViewDiscard')"
              @click="
                game.players[player].spent
                  ? (cauldronView = player)
                  : (discardView = player)
              "
            >
              <span class="game-counter-icon"
                ><AppIcon name="trash-can"
              /></span>
              <span class="game-counter-value">
                {{
                  game.players[player].spent
                    ? game.players[player].spent.length
                    : game.players[player].discard.length
                }}
              </span>
              <span class="game-counter-label">
                {{ t("gameDiscard") }}
                <AppIcon name="magnifying-glass" size="0.9em" />
              </span>
            </button>
          </div>
          <details class="game-player-passive">
            <summary>{{ heroOf(player).passive.name }}</summary>
            <p>
              {{
                heroOf(player).passive.text[lang] ||
                heroOf(player).passive.text.en
              }}
            </p>
          </details>
        </div>

        <div class="game-center">
          <CombatPopup
            v-if="showCombat && !hubOpen"
            :combat="game.combat"
            :players="game.players"
            :viewer="viewer"
            :preview="blockPreview"
            :skip="defenseSkip"
            @skip="confirmCards"
          />
          <GameBoard
            :map="map"
            :players="game.players"
            :options="
              walkRoute
                ? []
                : movePath
                  ? Object.keys(movePath.routes)
                  : spacePrompt && !boostOpen
                    ? spacePrompt.options
                    : startPickOptions
            "
            :costs="
              movePath
                ? movePath.costs
                : spacePrompt && !boostOpen && spacePrompt.left > 1
                  ? spacePrompt.costs || {}
                  : {}
            "
            :hazard="
              movePath
                ? movePath.risky
                : (!boostOpen && spacePrompt?.hazard) || []
            "
            :plan="movePath"
            :drag="moveStyle === 'drag' && !walkRoute"
            :grabs="moveGrabs"
            :trail="walkRoute?.path || spacePrompt?.walked || null"
            :doors="game.doors || []"
            :door-options="doorOptions"
            :active="activeFighter"
            :fx="game.fx"
            :tokens="game.tokens"
            :traps="game.traps || []"
            :insight="[
              ...(game.players.p1?.insight || []),
              ...(game.players.p2?.insight || []),
            ]"
            :tracks="game.tracks || []"
            :danger="Boolean(spacePrompt?.danger)"
            :shadows="game.shadows || []"
            :fog="game.fog"
            :hide-heroes="game.phase === 'startpick'"
            :ghost="coachGhost || kidGhost"
            :large-move="largeMove"
            :pending="coachBoard ? coachBoard.bot : kidPending"
            :flying="sceneFlying"
            @select="onBoardSelect"
            @route="startWalk"
            @grab="onBoardSelect"
            @door="toggleDoor"
          />
          <BoardScene :map="map" :players="game.players" :event="sceneEvent" />

          <button
            type="button"
            class="game-log-btn"
            @click="historyOpen = true"
          >
            <span class="game-log-btn-icon"
              ><AppIcon name="scroll-unfurled"
            /></span>
            {{ t("gameLog") }}
            <span class="game-log-btn-count">{{ game.log.length }}</span>
          </button>
          <button
            type="button"
            class="game-log-btn is-move"
            @click="moveStyleOpen = true"
          >
            {{ t("moveStyleButton") }}:
            {{ t("moveStyle_" + moveStyle) }}
          </button>
        </div>
      </div>

      <h2 class="game-subtitle">
        {{ t("gameYourHand") }} · {{ playerTag(viewer) }}
      </h2>
      <div class="row g-2 game-hand">
        <div
          v-for="card in handCards"
          :key="card.id"
          class="col-4 col-md-3 col-lg-2"
          :class="{ 'is-dim': handMode && !pickable(card.id) }"
        >
          <PackCard
            :card="card"
            :clickable="Boolean(handMode) && pickable(card.id)"
            :selected="selection.includes(card.id)"
            :order="orderOf(card.id)"
            @select="onHandSelect"
          >
            <template v-if="handBonus(viewer, card.id) !== null" #overlay>
              <span class="card-bonus">{{ handBonus(viewer, card.id) }}</span>
            </template>
          </PackCard>
        </div>
      </div>

      <template v-if="suitCards.length">
        <h2 class="game-subtitle">{{ t("gameSuit") }}</h2>
        <div class="row g-2 game-hand">
          <div
            v-for="card in suitCards"
            :key="card.id"
            class="col-4 col-md-3 col-lg-2"
            :class="{ 'is-dim': handMode && !pickable(card.id) }"
          >
            <PackCard
              :card="card"
              :clickable="Boolean(handMode) && pickable(card.id)"
              :selected="selection.includes(card.id)"
              :order="orderOf(card.id)"
              @select="onHandSelect"
            />
          </div>
        </div>
      </template>

      <VersusIntro
        v-if="versus"
        :left="versus.left"
        :right="versus.right"
        :left-hero="versus.leftHero"
        :right-hero="versus.rightHero"
        :left-id="versus.leftId"
        :right-id="versus.rightId"
        :match="versus.match"
        :skip="profileL.skip"
        @close="versus = null"
      />
      <SeatCardModal
        v-if="seatModal"
        :card="seatModal"
        :back="profileL.back"
        @close="seatModal = null"
      />

      <Transition name="flash-pop">
        <div v-if="flashShown" :key="flashShown.id" class="comic-flash">
          <span>{{ t("gameGoFish") }}</span>
        </div>
      </Transition>

      <div v-if="callMeView" class="game-modal" @click.self="callMeView = null">
        <div class="game-modal-box is-callme">
          <h3 class="game-modal-title">{{ t("gameCallMeTitle") }}</h3>
          <p class="mulligan-note">{{ t("gameCallMeNote") }}</p>
          <div class="callme-card">
            <img :src="callMeImage" alt="" />
            <ul class="callme-names">
              <li
                v-for="name in callMeNames(callMeView)"
                :key="name"
                :class="{ 'is-foe': name === foeNickOf(callMeView) }"
              >
                {{ name }}
              </li>
              <li v-if="!callMeNames(callMeView).length" class="is-empty">
                {{ t("gameCallMeEmpty") }}
              </li>
            </ul>
          </div>
          <button
            type="button"
            class="btn btn-primary action-btn"
            @click="callMeView = null"
          >
            {{ t("gameClose") }}
          </button>
        </div>
      </div>

      <GameResult
        v-if="game.phase === 'over' && resultOpen && !sceneNow"
        :mode="resultMode"
        :title="resultTitle"
        :kicker="resultKicker"
        :subtitle="resultSubtitle"
        :note="afkNote || betNote"
        :rated="ratedNote"
        :hero-name="heroOf(game.winner).name"
        :image="heroOf(game.winner).image"
        :action-label="resultActionLabel"
        :extra-label="resultExtraLabel"
        :hint="rematchHint"
        :close-label="t('gameResultBoard')"
        @action="onResultAction"
        @extra="goTables"
        @close="resultOpen = false"
      />

      <div
        v-if="turnClockShown"
        class="game-turn-clock"
        :class="{ mine: clockMine, low: clockLeft <= 10 }"
      >
        <AppIcon name="power-lightning" />
        <span>{{ clockMine ? rankedL.clockMine : rankedL.clockFoe }}</span>
        <b>{{ clockText }}</b>
      </div>

      <div class="game-footer">
        <ReportBugButton class="game-bug" :details="bugDetails" />
        <button
          v-if="game.phase === 'play'"
          class="btn btn-sm game-surrender is-danger"
          @click="surrenderOpen = true"
        >
          <ActionIcon name="flag" />{{ t("gameSurrender") }}
        </button>
        <button
          v-else-if="!isGuest"
          class="btn btn-sm btn-primary game-surrender"
          @click="onNewGame"
        >
          {{ t("gameNewGame") }}
        </button>
        <button
          v-if="netState.role"
          class="btn btn-sm game-leave"
          @click="leaveRoom"
        >
          {{ t("onlineLeave") }}
        </button>
      </div>

      <div
        v-if="
          coachInModal ||
          hubShown ||
          (modalPrompt && !needsPass && !effectBlocking && !modalHidden)
        "
        class="game-modal"
      >
        <div
          class="game-modal-box"
          :class="{ 'is-versus': hubShown, 'is-hub': hubShown }"
        >
          <button
            v-if="coachInModal || hubShown || blockingPrompt?.kind !== 'info'"
            type="button"
            class="game-modal-close"
            :title="t('combatHide')"
            :aria-label="t('combatHide')"
            @click="hideModal"
          >
            <AppIcon v-if="hubShown || coachInModal" name="eyeball" />
            <template v-else>✕</template>
          </button>

          <CoachPanel v-if="coachInModal" />
          <div class="hub-ask">
            <EffectDialog
              v-if="hubShown && effectVisible"
              embedded
              :entry="effectEntry"
              :lines="effectLines"
              :picks="effectPicks"
              :prompt="effectDialogPrompt"
              :cards="effectCards"
              :selection="selection"
              :mine="effectMine"
              :blocking="effectBlocking"
              :player-label="playerLabel(effectEntry.player)"
              @answer="answerPrompt"
              @toggle="toggleSelection"
              @confirm="confirmCards"
              @close="effectBlocking ? (hubHidden = true) : onEffectClose()"
            />
            <template v-if="hubShown && handPrompt && !effectBlocking">
              <h3 class="game-modal-title">{{ promptTitle(handPrompt) }}</h3>
              <p v-if="handPrompt.hint" class="game-hint hub-hint">
                <AppIcon
                  v-if="handPrompt.hint.key === 'promptSpideySense'"
                  name="spider-alt"
                />
                {{ t(handPrompt.hint.key).replace("{n}", handPrompt.hint.n) }}
              </p>
              <p v-if="handPrompt.ordered" class="game-hint hub-hint">
                {{ t(orderHintKey(handPrompt)) }}
              </p>
              <div class="hub-hand">
                <PackCard
                  v-for="item in hubHandCards"
                  :key="item.card.id"
                  class="hub-hand-card"
                  :class="{ 'is-off': !item.active }"
                  :card="item.card"
                  :selected="selection.includes(item.card.id)"
                  :order="orderOf(item.card.id)"
                  :clickable="item.active"
                  @select="toggleSelection"
                >
                  <template
                    v-if="handBonus(handPrompt.player, item.card.id) !== null"
                    #overlay
                  >
                    <span class="card-bonus">
                      {{ handBonus(handPrompt.player, item.card.id) }}
                    </span>
                  </template>
                </PackCard>
              </div>
              <div class="game-modal-actions">
                <button
                  class="btn btn-success btn-sm action-btn"
                  :disabled="selection.length < handPrompt.min"
                  @click="confirmCards"
                >
                  {{ selection.length ? t("gameConfirm") : t(handPrompt.skip) }}
                  <template v-if="handPrompt.max > 1">
                    ({{ selection.length }}/{{ handPrompt.max }})
                  </template>
                </button>
              </div>
            </template>
            <template
              v-else-if="modalPrompt && !effectBlocking && !modalPrompt.combat"
            >
              <h3 class="game-modal-title">
                {{ promptTitle(blockingPrompt) }}
              </h3>
              <div v-if="blockingPrompt.box" class="pandora-box">
                <div class="pandora-box-row">
                  <img
                    v-for="id in blockingPrompt.box.revealed"
                    :key="id"
                    :src="miseryImage(id)"
                    :alt="id"
                    class="pandora-misery"
                  />
                  <img
                    v-if="blockingPrompt.box.next"
                    :src="miseryImage(blockingPrompt.box.next)"
                    :alt="blockingPrompt.box.next"
                    class="pandora-misery is-next"
                    :title="t('gameBoxNext')"
                  />
                </div>
                <p class="game-hint">
                  {{ t("gameBoxFeathers", { n: blockingPrompt.box.feathers }) }}
                </p>
              </div>
              <template v-if="blockingPrompt.kind === 'cards'">
                <p v-if="blockingPrompt.ordered" class="game-hint">
                  {{ t(orderHintKey(blockingPrompt)) }}
                </p>
                <div class="row g-2">
                  <div
                    v-for="card in promptCards"
                    :key="card.id"
                    class="col-6 col-md-3"
                  >
                    <PackCard
                      :card="card"
                      :selected="selection.includes(card.id)"
                      :order="orderOf(card.id)"
                      clickable
                      @select="toggleSelection"
                    />
                  </div>
                </div>
                <template v-if="blockingPrompt.gone?.length">
                  <p class="game-hint mackerel-gone-label">
                    {{ t("gameMackerelGone") }}
                  </p>
                  <div class="row g-2 mackerel-gone">
                    <div
                      v-for="id in blockingPrompt.gone"
                      :key="id"
                      class="col-4 col-md-2"
                    >
                      <PackCard :card="getCard(id)" />
                    </div>
                  </div>
                </template>
                <div class="game-modal-actions">
                  <button
                    class="btn btn-success btn-sm action-btn"
                    :disabled="selection.length < blockingPrompt.min"
                    @click="confirmCards"
                  >
                    {{
                      selection.length
                        ? t("gameConfirm")
                        : t(blockingPrompt.skip)
                    }}
                    <template v-if="blockingPrompt.max > 1">
                      ({{ selection.length }}/{{ blockingPrompt.max }})
                    </template>
                  </button>
                </div>
              </template>

              <template v-else-if="blockingPrompt.kind === 'confirm'">
                <div
                  v-if="blockingPrompt.cardIds?.length"
                  class="row g-2 justify-content-center mb-2"
                >
                  <div
                    v-for="id in blockingPrompt.cardIds"
                    :key="id"
                    class="col-6 col-md-3"
                  >
                    <PackCard :card="getCard(id)" />
                  </div>
                </div>
                <div class="game-modal-actions">
                  <button
                    class="btn btn-success btn-sm action-btn"
                    @click="answerPrompt(true)"
                  >
                    {{ t("gameYes") }}
                  </button>
                  <button
                    class="btn btn-danger btn-sm action-btn"
                    @click="answerPrompt(false)"
                  >
                    {{ t("gameNo") }}
                  </button>
                </div>
              </template>

              <div
                v-else-if="blockingPrompt.kind === 'choice'"
                class="game-modal-actions"
                :class="{
                  'has-tiles': blockingPrompt.choices.some(
                    (choice) => choice.image,
                  ),
                }"
              >
                <button
                  v-for="choice in blockingPrompt.choices"
                  :key="choice.value"
                  :class="
                    choice.image
                      ? 'choice-tile'
                      : 'btn btn-primary btn-sm action-btn'
                  "
                  @click="answerPrompt(choice.value)"
                >
                  <img
                    v-if="choice.image"
                    :src="choice.image"
                    :alt="t(choice.label)"
                    class="choice-tile-img"
                    :class="{ 'is-small': choice.small }"
                  />
                  <span v-if="choice.icons" class="choice-icons">
                    <img
                      v-for="icon in choice.icons"
                      :key="icon"
                      :src="icon"
                      alt=""
                    />
                  </span>
                  <span v-if="!choice.small">{{ t(choice.label) }}</span>
                </button>
              </div>

              <template v-else-if="blockingPrompt.missionReveal">
                <p class="game-hint-empty">
                  {{
                    replacePlayer(
                      "gameMissionText",
                      blockingPrompt.missionReveal.owner,
                    )
                  }}
                </p>
                <div v-if="missionRejected.length" class="row g-2">
                  <div
                    v-for="card in missionRejected"
                    :key="card.id"
                    class="col-4 col-md-3"
                  >
                    <PackCard :card="card" />
                  </div>
                </div>
                <p v-if="missionFound" class="game-hint-empty">
                  {{ t("gameMissionFound") }}
                </p>
                <div v-if="missionFound" class="row g-2 justify-content-center">
                  <div class="col-6 col-md-4">
                    <PackCard :card="missionFound" />
                  </div>
                </div>
                <p v-else class="game-hint-empty">{{ t("gameMissionNone") }}</p>
                <div class="game-modal-actions">
                  <button
                    class="btn btn-success btn-sm action-btn"
                    @click="answerPrompt()"
                  >
                    {{ t("gameConfirm") }}
                  </button>
                </div>
              </template>
              <template v-else-if="blockingPrompt.mists">
                <p class="game-hint-empty">
                  {{
                    replacePlayer("gameMistsText", blockingPrompt.mists.owner)
                  }}
                </p>
                <div v-if="mistsRejected.length" class="row g-2">
                  <div
                    v-for="card in mistsRejected"
                    :key="card.id"
                    class="col-4 col-md-3"
                  >
                    <PackCard :card="card" />
                  </div>
                </div>
                <p v-if="mistsFound" class="game-hint-empty">
                  {{ t("gameMistsFound") }}
                </p>
                <div v-if="mistsFound" class="row g-2 justify-content-center">
                  <div class="col-6 col-md-4">
                    <PackCard :card="mistsFound" />
                  </div>
                </div>
                <p v-else class="game-hint-empty">{{ t("gameMistsKept") }}</p>
                <div class="game-modal-actions">
                  <button
                    class="btn btn-success btn-sm action-btn"
                    @click="answerPrompt()"
                  >
                    {{ t("gameConfirm") }}
                  </button>
                </div>
              </template>
            </template>
            <template v-else-if="hubInfo">
              <h3 v-if="hubInfo.preview" class="game-modal-title">
                {{ promptTitle(blockingPrompt) }}
              </h3>
              <div class="game-modal-actions">
                <button
                  class="btn btn-success btn-sm action-btn hub-go"
                  @click="answerPrompt()"
                >
                  {{ t(hubInfo.preview ? "gameNextStep" : "gameConfirm") }}
                </button>
              </div>
            </template>
            <p
              v-else-if="hubShown && !effectVisible && hubWait"
              class="hub-wait"
            >
              {{ hubWait }}
            </p>
          </div>

          <div v-if="hubShown && viewCombat" class="hub-view">
            <div class="vs-grid">
              <div
                v-for="side in hubSides"
                :key="side.player"
                class="vs-side"
                :class="'is-' + side.player"
              >
                <div class="reveal-label">
                  {{ side.label }} · {{ t(side.roleKey) }}
                  <template v-if="side.fighterName">
                    · {{ side.fighterName }}
                  </template>
                </div>
                <img
                  v-if="side.fighterImage"
                  class="vs-avatar"
                  :src="side.fighterImage"
                  :alt="side.fighterName || heroOf(side.player).name"
                />
                <PackCard
                  v-if="side.card"
                  class="reveal-card"
                  :class="{ 'is-preview': side.preview }"
                  :card="side.card"
                />
                <div v-else-if="side.cover" class="reveal-cover">
                  <img :src="side.cover" alt="" />
                </div>
                <div v-else class="reveal-empty">
                  {{ side.choosing ? t("combatChoosing") : t("gameNoCard") }}
                </div>
                <div v-if="side.known" class="vs-calc">
                  <span v-if="side.card">
                    {{ t("gameCardValue").replace("{n}", side.base) }}
                  </span>
                  <span v-if="side.boost" class="is-boost">
                    {{ t("gameBoostValue").replace("{n}", side.boost) }}
                  </span>
                  <span v-if="side.tokenName" class="is-boost">
                    {{ t("token_" + side.tokenName) }}
                  </span>
                  <span
                    v-for="(extra, index) in side.extras"
                    :key="index"
                    :class="extra.n > 0 ? 'is-boost' : 'is-cut'"
                  >
                    {{ extraLabel(extra) }}
                    {{ extra.n > 0 ? "+" : "" }}{{ extra.n }}
                  </span>
                  <span v-if="side.terrain" class="is-boost">
                    {{ t("gameTerrainValue").replace("{n}", side.terrain) }}
                  </span>
                  <strong>{{ side.total }}</strong>
                </div>
                <div v-else-if="side.live !== null" class="vs-calc">
                  <strong>{{
                    t("gameNowValue").replace("{n}", side.live)
                  }}</strong>
                </div>
                <div v-if="side.bonusCards.length" class="vs-boost is-bonus">
                  <span>{{ t("vsBonusFrom") }}</span>
                  <div class="vs-boost-row">
                    <PackCard
                      v-for="bonus in side.bonusCards"
                      :key="bonus.id"
                      class="vs-boost-card"
                      :card="bonus"
                    />
                  </div>
                </div>
                <div v-if="side.boostCards.length" class="vs-boost">
                  <span>{{ t("vsBoosted") }}</span>
                  <div class="vs-boost-row">
                    <PackCard
                      v-for="boost in side.boostCards"
                      :key="boost.id"
                      class="vs-boost-card"
                      :card="boost"
                    />
                  </div>
                </div>
              </div>
              <div class="vs-center">
                <div class="vs-mark">VS</div>
                <template v-if="hubSides[0].known">
                  <div class="vs-score">
                    {{ hubSides[0].total }} – {{ hubSides[1].total }}
                  </div>
                  <div class="vs-damage">
                    {{
                      viewCombat.dealt
                        ? t("gameDamageDealt").replace("{n}", viewCombat.dealt)
                        : t("logNoDamage")
                    }}
                  </div>
                </template>
              </div>
            </div>
            <div v-if="hubStages.length" class="hub-stages">
              <template v-for="(stage, index) in hubStages" :key="stage.phase">
                <span v-if="index" class="hub-stage-sep" />
                <button
                  type="button"
                  class="hub-stage"
                  :class="{
                    'is-current': stage.phase === hubStage,
                    'is-done': stage.done,
                    'is-viewed': stage.phase === shownStage,
                  }"
                  @click="viewStage = stage.phase"
                >
                  <span class="hub-stage-num">{{ index + 1 }}</span>
                  {{ t(stage.title) }}
                </button>
              </template>
            </div>
          </div>

          <div v-if="hubShown && viewCombat && stageNow" class="hub-now">
            <div
              v-for="item in stageNow.items"
              :key="item.id"
              class="vs-step-item"
              :class="'is-' + item.player"
            >
              <img
                v-if="item.card?.image"
                class="vs-step-thumb"
                :src="uaCardSrc(item.card, lang)"
                :alt="item.card.name"
                @click="logCardView = item.card"
              />
              <div class="vs-step-text">
                <b>{{ item.card?.name }}</b>
                <span class="vs-step-owner"> · {{ item.label }}</span>
                <div
                  v-for="(line, index) in item.lines"
                  :key="index"
                  class="vs-step-line"
                >
                  <img
                    v-if="line.card?.image"
                    class="vs-line-thumb"
                    :src="uaCardSrc(line.card, lang)"
                    :alt="line.card.name"
                    @click="logCardView = line.card"
                  />
                  <span>{{ line.text }}</span>
                </div>
              </div>
            </div>
            <template v-if="stageNow.events">
              <div v-if="combatEventCards.length" class="hub-event-cards">
                <div
                  v-for="item in combatEventCards"
                  :key="item.id"
                  class="hub-event-card"
                  :class="'is-' + item.player"
                  @click="logCardView = item.card"
                >
                  <img
                    :src="uaCardSrc(item.card, lang)"
                    :alt="item.card.name"
                  />
                  <span>{{ item.text }}</span>
                </div>
              </div>
              <ul v-if="combatEventLines.length" class="vs-event-lines">
                <li
                  v-for="item in combatEventLines"
                  :key="item.id"
                  :class="'is-' + item.type"
                >
                  {{ item.text }}
                </li>
              </ul>
            </template>
          </div>

          <div v-if="hubShown && viewCombat && fxHistoryCount" class="hub-foot">
            <button
              type="button"
              class="hub-history-btn"
              @click="fxHistoryOpen = !fxHistoryOpen"
            >
              <AppIcon name="scroll-unfurled" />
              {{ t(fxHistoryOpen ? "combatFxHistoryHide" : "combatFxHistory") }}
              ({{ fxHistoryCount }})
            </button>
            <div v-if="fxHistoryOpen" class="vs-steps">
              <div
                v-for="step in combatSteps"
                :key="step.phase"
                class="vs-step"
              >
                <div class="vs-reveals-label">{{ t(step.title) }}</div>
                <div
                  v-for="item in step.items"
                  :key="item.id"
                  class="vs-step-item"
                  :class="'is-' + item.player"
                >
                  <img
                    v-if="item.card?.image"
                    class="vs-step-thumb"
                    :src="uaCardSrc(item.card, lang)"
                    :alt="item.card.name"
                    @click="logCardView = item.card"
                  />
                  <div class="vs-step-text">
                    <b>{{ item.card?.name }}</b>
                    <span class="vs-step-owner"> · {{ item.label }}</span>
                    <div
                      v-for="(line, index) in item.lines"
                      :key="index"
                      class="vs-step-line"
                    >
                      <img
                        v-if="line.card?.image"
                        class="vs-line-thumb"
                        :src="uaCardSrc(line.card, lang)"
                        :alt="line.card.name"
                        @click="logCardView = line.card"
                      />
                      <span>{{ line.text }}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div v-if="combatEvents.length" class="vs-step">
                <div class="vs-reveals-label">{{ t("combatEvents") }}</div>
                <div v-if="combatEventCards.length" class="hub-event-cards">
                  <div
                    v-for="item in combatEventCards"
                    :key="item.id"
                    class="hub-event-card"
                    :class="'is-' + item.player"
                    @click="logCardView = item.card"
                  >
                    <img
                      :src="uaCardSrc(item.card, lang)"
                      :alt="item.card.name"
                    />
                    <span>{{ item.text }}</span>
                  </div>
                </div>
                <ul v-if="combatEventLines.length" class="vs-event-lines">
                  <li
                    v-for="item in combatEventLines"
                    :key="item.id"
                    :class="'is-' + item.type"
                  >
                    {{ item.text }}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <GameHistory
        v-if="historyOpen"
        :entries="game.log"
        @close="historyOpen = false"
        @card="logCardView = $event"
      />

      <div
        v-if="logCardView"
        class="game-modal is-top"
        @click.self="logCardView = null"
      >
        <div
          class="game-modal-box is-logcard"
          :class="{ 'is-glamour': logCardView.type === 'glamour' }"
        >
          <button
            type="button"
            class="game-modal-close"
            :aria-label="t('combatHide')"
            @click="logCardView = null"
          >
            ✕
          </button>
          <div v-if="logCardView.type === 'glamour'" class="glamour-view">
            <img
              :src="logCardView.image"
              :alt="logCardView.name"
              class="glamour-view-big"
            />
            <template v-if="glamourInfo">
              <div class="glamour-view-title">
                {{ t("gameGlamourRemaining", { n: glamourInfo.deck.length }) }}
              </div>
              <div class="glamour-view-row">
                <img
                  v-for="card in glamourInfo.deck"
                  :key="card.id"
                  :src="uaCardSrc(card, lang)"
                  :alt="card.name"
                  :title="card.name"
                  class="glamour-view-thumb"
                  @click="logCardView = card"
                />
                <span
                  v-if="!glamourInfo.deck.length"
                  class="glamour-view-empty"
                >
                  —
                </span>
              </div>
              <div class="glamour-view-title">
                {{ t("gameGlamourDiscarded") }} {{ glamourInfo.discard.length }}
              </div>
              <div class="glamour-view-row">
                <img
                  v-for="card in glamourInfo.discard"
                  :key="card.id"
                  :src="uaCardSrc(card, lang)"
                  :alt="card.name"
                  :title="card.name"
                  class="glamour-view-thumb is-discarded"
                  @click="logCardView = card"
                />
                <span
                  v-if="!glamourInfo.discard.length"
                  class="glamour-view-empty"
                >
                  —
                </span>
              </div>
            </template>
          </div>
          <PackCard v-else :card="logCardView" />
        </div>
      </div>

      <div v-if="gadgetView" class="game-modal" @click.self="gadgetView = null">
        <div class="game-modal-box is-logcard">
          <button
            type="button"
            class="game-modal-close"
            :aria-label="t('combatHide')"
            @click="gadgetView = null"
          >
            ✕
          </button>
          <img
            class="game-gadget-full"
            :src="gadgetImage(gadgetView)"
            :alt="gadgetName(gadgetView)"
          />
          <div
            v-if="IDENTITY_NAMES[gadgetView]"
            class="game-modal-actions is-center"
          >
            <button
              v-for="id in IDENTITY_ORDER"
              :key="id"
              type="button"
              class="action-btn"
              :disabled="id === gadgetView"
              @click="gadgetView = id"
            >
              {{ IDENTITY_NAMES[id] }}
            </button>
          </div>
          <div
            v-if="gadgetView === 'detective' || gadgetView === 'anung'"
            class="game-modal-actions is-center"
          >
            <button
              type="button"
              class="action-btn"
              @click="
                gadgetView = gadgetView === 'detective' ? 'anung' : 'detective'
              "
            >
              ⇄ {{ t("gadgetFlip") }}
            </button>
          </div>
          <div
            v-if="gadgetView === 'tonic' || gadgetView === 'hypnoray'"
            class="game-modal-actions is-center"
          >
            <button
              type="button"
              class="action-btn"
              @click="
                gadgetView = gadgetView === 'tonic' ? 'hypnoray' : 'tonic'
              "
            >
              ⇄ {{ t("gadgetFlip") }}
            </button>
          </div>
        </div>
      </div>

      <div
        v-if="abilityView"
        class="game-modal"
        @click.self="abilityView = null"
      >
        <div class="game-modal-box is-logcard">
          <button
            type="button"
            class="game-modal-close"
            :aria-label="t('combatHide')"
            @click="abilityView = null"
          >
            ✕
          </button>
          <img
            class="game-gadget-full"
            :src="
              abilityView === 'hero'
                ? 'images/tokens/danny_hero.webp'
                : 'images/tokens/danny_overheat.webp'
            "
            alt="Deadman Danny"
          />
          <div class="game-modal-actions is-center">
            <button
              type="button"
              class="action-btn"
              @click="abilityView = abilityView === 'hero' ? 'rule' : 'hero'"
            >
              ⇄ {{ t("gadgetFlip") }}
            </button>
          </div>
        </div>
      </div>

      <div
        v-if="discardView"
        class="game-modal"
        @click.self="discardView = null"
      >
        <div class="game-modal-box is-discard">
          <button
            type="button"
            class="game-modal-close"
            :aria-label="t('combatHide')"
            @click="discardView = null"
          >
            ✕
          </button>
          <h3 class="game-modal-title">
            {{ replacePlayer("gameDiscardOf", discardView) }}
            ({{ discardCount }})
          </h3>
          <div
            v-if="heroOf(discardView).id === 'daredevil' && discardCount"
            class="discard-modes"
          >
            <button
              type="button"
              class="btn btn-sm"
              :class="discardOrdered ? 'btn-outline-secondary' : 'btn-primary'"
              @click="discardOrdered = false"
            >
              {{ t("gameDiscardGrouped") }}
            </button>
            <button
              type="button"
              class="btn btn-sm"
              :class="discardOrdered ? 'btn-primary' : 'btn-outline-secondary'"
              @click="discardOrdered = true"
            >
              {{ t("gameDiscardOrdered") }}
            </button>
          </div>
          <p v-if="!discardGroups.length" class="game-hint-empty">
            {{ t("gameDiscardEmpty") }}
          </p>
          <div
            v-else-if="discardOrdered && heroOf(discardView).id === 'daredevil'"
            class="discard-order"
          >
            <div
              v-for="(card, index) in discardCards"
              :key="card.id"
              class="discard-order-item"
            >
              <span class="discard-order-pos">{{
                index === 0 ? t("gameDiscardTop") : index + 1
              }}</span>
              <PackCard :card="card" />
            </div>
          </div>
          <div v-else class="discard-grid">
            <div
              v-for="group in discardGroups"
              :key="group.key"
              class="discard-stack"
              :style="{ '--n': group.cards.length }"
              :title="group.cards[0].name"
            >
              <div
                v-for="(card, index) in group.cards"
                :key="card.id"
                class="discard-stack-card"
                :style="{ '--i': index }"
              >
                <PackCard :card="card" />
              </div>
              <span v-if="group.cards.length > 1" class="discard-count">
                ×{{ group.cards.length }}
              </span>
            </div>
          </div>
          <div class="game-modal-actions">
            <button
              class="btn btn-primary btn-sm action-btn"
              @click="discardView = null"
            >
              {{ t("combatHide") }}
            </button>
          </div>
        </div>
      </div>

      <div
        v-if="boxView && game.players[boxView]"
        class="game-modal"
        @click.self="boxView = null"
      >
        <div class="game-modal-box is-discard">
          <button
            type="button"
            class="game-modal-close"
            :aria-label="t('combatHide')"
            @click="boxView = null"
          >
            ✕
          </button>
          <h3 class="game-modal-title">
            {{ t("gameBoxTitle") }} · {{ playerTag(boxView) }}
          </h3>
          <p class="game-hint">
            {{
              t("gameBoxFeathers", {
                n: boxFeathers(game.players[boxView].revealed || []),
              })
            }}
          </p>
          <h4 class="cauldron-sub">
            {{
              t("gameBoxRevealed", {
                n: (game.players[boxView].revealed || []).length,
              })
            }}
          </h4>
          <div
            v-if="(game.players[boxView].revealed || []).length"
            class="pandora-box-row"
          >
            <img
              v-for="id in game.players[boxView].revealed"
              :key="id"
              :src="miseryImage(id)"
              :alt="id"
              class="pandora-misery"
            />
          </div>
          <p v-else class="game-hint-empty">{{ t("gameBoxEmpty") }}</p>
          <h4 class="cauldron-sub">
            {{ t("gameBoxLeft", { n: boxLeft(boxView).length }) }}
          </h4>
          <p class="game-hint-empty">{{ t("gameBoxLeftHint") }}</p>
          <div class="pandora-box-row">
            <img
              v-for="id in boxLeft(boxView)"
              :key="id"
              :src="miseryImage(id)"
              :alt="id"
              class="pandora-misery is-left"
            />
          </div>
          <div class="game-modal-actions">
            <button
              class="btn btn-primary btn-sm action-btn"
              @click="boxView = null"
            >
              {{ t("combatHide") }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="deckView" class="game-modal" @click.self="deckView = null">
        <div class="game-modal-box is-discard">
          <button
            type="button"
            class="game-modal-close"
            :aria-label="t('combatHide')"
            @click="deckView = null"
          >
            ✕
          </button>
          <h3 class="game-modal-title">
            {{ replacePlayer("gameDeckOf", deckView) }}
            ({{ deckTotal }})
          </h3>
          <p class="game-hint-empty">{{ t("gameDeckListHint") }}</p>
          <div class="discard-grid">
            <div
              v-for="group in deckGroups"
              :key="group.key"
              class="discard-stack"
              :style="{ '--n': group.cards.length }"
              :title="group.cards[0].card.name"
            >
              <div
                v-for="(entry, index) in group.cards"
                :key="index"
                class="discard-stack-card"
                :class="{ 'is-gone': entry.gone }"
                :style="{ '--i': index }"
              >
                <PackCard :card="entry.card" />
              </div>
              <span v-if="group.cards.length > 1" class="discard-count">
                ×{{ group.cards.length }}
              </span>
            </div>
          </div>
          <div class="game-modal-actions">
            <button
              class="btn btn-primary btn-sm action-btn"
              @click="deckView = null"
            >
              {{ t("combatHide") }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="suitView" class="game-modal" @click.self="suitView = null">
        <div class="game-modal-box is-discard">
          <button
            type="button"
            class="game-modal-close"
            :aria-label="t('combatHide')"
            @click="suitView = null"
          >
            ✕
          </button>
          <h3 class="game-modal-title">
            {{ replacePlayer("gameSuitOf", suitView) }}
            ({{ suitGroups.reduce((n, g) => n + g.cards.length, 0) }})
          </h3>
          <p v-if="!suitGroups.length" class="game-hint-empty">
            {{ t("gameSuitEmpty") }}
          </p>
          <div v-else class="discard-grid">
            <div
              v-for="group in suitGroups"
              :key="group.key"
              class="discard-stack"
              :style="{ '--n': group.cards.length }"
              :title="group.cards[0].name"
            >
              <div
                v-for="(card, index) in group.cards"
                :key="card.id"
                class="discard-stack-card"
                :style="{ '--i': index }"
              >
                <PackCard :card="card" />
              </div>
              <span v-if="group.cards.length > 1" class="discard-count">
                ×{{ group.cards.length }}
              </span>
            </div>
          </div>
          <div class="game-modal-actions">
            <button
              class="btn btn-primary btn-sm action-btn"
              @click="suitView = null"
            >
              {{ t("combatHide") }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="surrenderOpen" class="game-modal">
        <div class="game-modal-box game-confirm-box">
          <h3 class="game-modal-title">{{ t("gameSurrenderAsk") }}</h3>
          <div class="game-modal-actions">
            <button
              class="btn btn-danger btn-sm action-btn"
              @click="onSurrender"
            >
              {{ t("gameSurrenderYes") }}
            </button>
            <button
              class="btn btn-sm action-btn game-cancel"
              @click="surrenderOpen = false"
            >
              {{ t("gameCancel") }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="coachDocked" class="coach-dock">
        <button
          type="button"
          class="game-modal-close"
          :title="t('combatHide')"
          :aria-label="t('combatHide')"
          @click="coachHidden = true"
        >
          <AppIcon name="eyeball" />
        </button>
        <CoachPanel />
      </div>
      <button
        v-if="botCoach.ask && coachHidden"
        type="button"
        class="modal-peek"
        @click="showModal"
      >
        <AppIcon name="eyeball" /> {{ t("gameShowPopup") }}
      </button>
      <button
        v-else-if="hubOpen && hubHidden"
        type="button"
        class="modal-peek"
        @click="hubHidden = false"
      >
        <AppIcon name="eyeball" /> {{ t("gameShowPopup") }}
      </button>
      <button
        v-else-if="
          modalHidden &&
          modalPrompt &&
          !needsPass &&
          !effectBlocking &&
          !hubOpen
        "
        type="button"
        class="modal-peek"
        @click="modalHidden = false"
      >
        <AppIcon name="eyeball" /> {{ t("gameShowPopup") }}
      </button>
      <button
        v-else-if="effectHidden && effectEntry && !needsPass && !hubOpen"
        type="button"
        class="modal-peek"
        @click="effectHidden = false"
      >
        <AppIcon name="eyeball" /> {{ t("gameShowPopup") }}
      </button>
      <EffectDialog
        v-if="effectVisible && !hubOpen"
        :entry="effectEntry"
        :lines="effectLines"
        :picks="effectPicks"
        :prompt="effectDialogPrompt"
        :cards="effectCards"
        :selection="selection"
        :mine="effectMine"
        :blocking="effectBlocking"
        :player-label="playerLabel(effectEntry.player)"
        :combat="game.combat"
        :players="game.players"
        :viewer="viewer"
        @answer="answerPrompt"
        @toggle="toggleSelection"
        @confirm="confirmCards"
        @close="onEffectClose"
        @card="logCardView = $event"
      />

      <Transition name="evt">
        <div
          v-if="eventGroup && !eventCovered"
          :key="eventGroup.id"
          class="evt-wrap"
        >
          <div
            class="evt-box"
            :class="'side-' + eventGroup.player"
            role="button"
            @click="closeEvent"
          >
            <button
              type="button"
              class="evt-close"
              :aria-label="t('combatHide')"
              @click.stop="closeEvent"
            >
              ✕
            </button>
            <div class="evt-head">{{ eventGroup.label }}</div>
            <div v-if="eventCards.length" class="evt-cards">
              <div
                v-for="item in eventCards"
                :key="item.id"
                class="evt-card"
                @click.stop="logCardView = item.card"
              >
                <PackCard :card="item.card" />
                <div class="evt-caption">{{ item.text }}</div>
              </div>
            </div>
            <ul v-if="eventLines.length" class="evt-lines">
              <li
                v-for="item in eventLines"
                :key="item.id"
                :class="'is-' + item.type"
              >
                {{ item.text }}
              </li>
            </ul>
          </div>
        </div>
      </Transition>

      <div
        v-if="game.phase === 'mulligan' && game.mulligan && !needsPass"
        class="game-modal"
      >
        <div class="game-modal-box is-mulligan">
          <template v-if="game.mulligan.reveal">
            <h3 class="game-modal-title">{{ t("mulliganRevealTitle") }}</h3>
            <div class="mulligan-reveal">
              <div
                v-for="player in players"
                :key="player"
                class="mulligan-reveal-row"
                :class="'is-' + game.mulligan.reveal[player]"
              >
                <span>{{ playerTag(player) }}</span>
                <span>
                  {{
                    t(
                      game.mulligan.reveal[player] === "mulligan"
                        ? "mulliganChoiceRedraw"
                        : "mulliganChoiceKeep",
                    )
                  }}
                </span>
              </div>
            </div>
            <div class="game-modal-actions">
              <button
                class="btn btn-success btn-sm action-btn"
                @click="continueMulligan"
              >
                {{ t("mulliganStart") }}
              </button>
            </div>
          </template>

          <template v-else-if="coach && botCoach.ask?.kind === 'mulligan'">
            <CoachPanel />
          </template>
          <template v-else-if="mulliganTurn">
            <h3 class="game-modal-title">
              {{ t("mulliganTitle") }} · {{ playerTag(mulliganTurn) }}
            </h3>
            <p v-if="leadLines.length" class="leadpick-summary">
              <span v-for="line in leadLines" :key="line.player">
                <img :src="line.image" alt="" />
                {{ playerTag(line.player) }}
                {{ t("leadPickChosen", { name: line.name }) }}
              </span>
            </p>
            <p class="mulligan-note">{{ t("mulliganNote") }}</p>
            <div class="mulligan-hand">
              <PackCard v-for="card in handCards" :key="card.id" :card="card" />
            </div>
            <div class="game-modal-actions is-center">
              <button
                class="btn btn-success btn-sm action-btn"
                @click="decideMulligan(false)"
              >
                {{ t("mulliganKeep") }}
              </button>
              <button
                class="btn btn-warning btn-sm action-btn"
                @click="decideMulligan(true)"
              >
                {{ t("mulliganRedraw") }}
              </button>
            </div>
          </template>

          <template v-else>
            <h3 class="game-modal-title">{{ t("mulliganWaitTitle") }}</h3>
            <p class="mulligan-note">{{ t("mulliganWaitText") }}</p>
          </template>
        </div>
      </div>

      <div v-if="game.phase === 'kidpick' && game.kidPick" class="game-modal">
        <div class="game-modal-box is-kidpick">
          <template v-if="kidPickMine && leadOptions.length">
            <h3 class="game-modal-title">
              {{ t("leadPickTitle") }} · {{ playerTag(kidPickTurn) }}
            </h3>
            <p class="mulligan-note">{{ t("leadPickNote") }}</p>
            <div class="leadpick-options">
              <button
                v-for="option in leadOptions"
                :key="option.name"
                type="button"
                class="leadpick-option"
                @click="pickKid(option.name, kidPickTurn)"
              >
                <img class="leadpick-card" :src="option.card" alt="" />
                <span class="leadpick-roles">
                  <span
                    ><img :src="option.image" alt="" /> {{ t("leadPickHero") }}:
                    <b>{{ option.name }}</b></span
                  >
                  <span
                    ><img :src="option.kid.image" alt="" />
                    {{ t("leadPickSidekick") }}:
                    <b>{{ option.kid.name }}</b></span
                  >
                </span>
                <span class="btn btn-success btn-sm action-btn">
                  {{ t("kidPickChoose") }}
                </span>
              </button>
            </div>
          </template>
          <template v-else-if="kidPickMine && lookOptions.length">
            <h3 class="game-modal-title">
              {{ t("lookPickTitle") }} · {{ playerTag(kidPickTurn) }}
            </h3>
            <p class="mulligan-note">{{ t("lookPickNote") }}</p>
            <div class="lookpick-row">
              <button
                v-for="(look, index) in lookDraft"
                :key="index"
                type="button"
                class="lookpick-token"
                :class="{ 'is-flipped': look !== lookOptions[0].key }"
                @click="flipLook(index)"
              >
                <span class="lookpick-inner">
                  <img
                    class="lookpick-face is-front"
                    :src="lookOptions[0].image"
                    alt=""
                  />
                  <img
                    class="lookpick-face is-back"
                    :src="lookOptions[1].image"
                    alt=""
                  />
                </span>
              </button>
            </div>
            <button
              type="button"
              class="btn btn-success action-btn lookpick-confirm"
              @click="pickKid(lookDraft.join(','), kidPickTurn)"
            >
              {{ t("lookPickConfirm") }}
            </button>
          </template>
          <template v-else-if="kidPickMine">
            <h3 class="game-modal-title">
              {{ t("kidPickTitle") }} · {{ playerTag(kidPickTurn) }}
            </h3>
            <p class="mulligan-note">{{ t("kidPickNote") }}</p>
            <div class="kidpick-options">
              <button
                v-for="option in kidPickOptions"
                :key="option.name"
                type="button"
                class="kidpick-option"
                @click="pickKid(option.name, kidPickTurn)"
              >
                <div class="kidpick-head">
                  <img class="kidpick-portrait" :src="option.image" alt="" />
                  <div class="kidpick-info">
                    <span class="kidpick-name">{{ option.name }}</span>
                    <span class="kidpick-stats">
                      <AppIcon name="hearts" /> {{ option.hp }} ·
                      {{
                        t(
                          option.attack === "melee"
                            ? "packAttackMelee"
                            : "packAttackRange",
                        )
                      }}
                    </span>
                  </div>
                  <span class="btn btn-success btn-sm action-btn">
                    {{ t("kidPickChoose") }}
                  </span>
                </div>
                <p class="kidpick-label">
                  {{
                    option.cards.length
                      ? t("kidPickCards")
                      : t("kidPickNoCards")
                  }}
                </p>
                <div class="kidpick-cards">
                  <div
                    v-for="entry in option.cards"
                    :key="entry.card.key"
                    class="kidpick-card"
                  >
                    <PackCard :card="entry.card" />
                    <span class="kidpick-count">×{{ entry.count }}</span>
                  </div>
                </div>
              </button>
            </div>
          </template>
          <template v-else>
            <h3 class="game-modal-title">{{ t("kidPickBanner") }}</h3>
            <p class="mulligan-note">{{ t("kidPickWait") }}</p>
          </template>
        </div>
      </div>

      <div
        v-if="cauldronView && game.players[cauldronView]"
        class="game-modal"
        @click.self="cauldronView = null"
      >
        <div class="game-modal-box is-cauldron">
          <div class="cauldron-head">
            <img :src="CAULDRON_IMG" alt="" class="cauldron-big" />
            <div>
              <h3 class="game-modal-title">
                {{ t("gameCauldron") }} · {{ playerTag(cauldronView) }}
              </h3>
              <div class="cauldron-icons is-big">
                <span
                  v-for="item in INGREDIENTS"
                  :key="item"
                  class="cauldron-ing"
                  :class="{ 'is-on': ingredientsOf(cauldronView).has(item) }"
                >
                  <img
                    :src="'images/tokens/ingredient_' + item + '.webp'"
                    :alt="item"
                  />
                  <b>{{ ingredientCountOf(cauldronView, item) }}</b>
                </span>
              </div>
            </div>
          </div>
          <h4 class="cauldron-sub">{{ t("gameSpellBook") }}</h4>
          <div class="spell-book">
            <div
              v-for="spell in SPELLS"
              :key="spell.key"
              class="spell-row"
              :class="{
                'is-ready': spellsReadyOf(cauldronView).includes(spell.key),
              }"
            >
              <span class="spell-needs">
                <img
                  v-for="item in spell.needs"
                  :key="item"
                  :src="'images/tokens/ingredient_' + item + '.webp'"
                  :alt="item"
                />
              </span>
              <span class="spell-text">{{ t("gameSpell_" + spell.key) }}</span>
              <span class="spell-state">{{
                t(
                  spellsReadyOf(cauldronView).includes(spell.key)
                    ? "gameSpellReady"
                    : "gameSpellNeed",
                )
              }}</span>
            </div>
          </div>
          <h4 class="cauldron-sub">
            {{
              game.players[cauldronView].discard.length
                ? t("gameCauldronCount", {
                    n: game.players[cauldronView].discard.length,
                    d: (game.players[cauldronView].spent || []).length,
                  })
                : t("gameCauldronEmpty")
            }}
          </h4>
          <div class="cauldron-cards">
            <button
              v-for="(id, index) in game.players[cauldronView].discard"
              :key="id + index"
              type="button"
              class="cauldron-card"
              @click="logCardView = getCard(id)"
            >
              <img
                :src="uaCardSrc(getCard(id), lang)"
                :alt="getCard(id)?.name"
              />
              <img
                v-if="ingredientOfCard(id)"
                class="cauldron-card-ing"
                :src="
                  'images/tokens/ingredient_' + ingredientOfCard(id) + '.webp'
                "
                alt=""
              />
            </button>
          </div>
          <template v-if="(game.players[cauldronView].spent || []).length">
            <h4 class="cauldron-sub">
              {{ t("gameSpentPile") }} ·
              {{ game.players[cauldronView].spent.length }}
            </h4>
            <div class="cauldron-cards is-spent">
              <button
                v-for="(id, index) in game.players[cauldronView].spent"
                :key="'s' + id + index"
                type="button"
                class="cauldron-card"
                @click="logCardView = getCard(id)"
              >
                <img
                  :src="uaCardSrc(getCard(id), lang)"
                  :alt="getCard(id)?.name"
                />
              </button>
            </div>
          </template>
          <button
            type="button"
            class="btn btn-primary action-btn"
            @click="cauldronView = null"
          >
            {{ t("gameClose") }}
          </button>
        </div>
      </div>

      <div
        v-if="upgradeView && game.players[upgradeView]?.upgrades"
        class="game-modal"
        @click.self="upgradeView = null"
      >
        <div class="game-modal-box is-upgrades">
          <h3 class="game-modal-title">
            {{ t("gameUpgradesTitle") }} · {{ playerTag(upgradeView) }}
          </h3>
          <p class="mulligan-note">{{ t("gameUpgradesNote") }}</p>
          <div class="upgrades-big">
            <div
              v-for="(item, index) in game.players[upgradeView].upgrades"
              :key="item.id"
              class="upgrades-big-item"
              :class="{ 'is-active': item.active }"
            >
              <span class="upgrades-big-pos">{{ index + 1 }}</span>
              <img
                :src="
                  'images/tokens/rosie_' +
                  item.id +
                  (item.active ? '_on' : '_off') +
                  '.webp'
                "
                :alt="t('gameUpgrade_' + item.id)"
              />
              <strong>{{ t("gameUpgrade_" + item.id) }}</strong>
              <span class="upgrades-big-state">{{
                t(item.active ? "gameUpgradeActive" : "gameUpgradeInactive")
              }}</span>
              <span class="upgrades-big-text">{{
                t("gameUpgradeText_" + item.id)
              }}</span>
            </div>
          </div>
          <button
            type="button"
            class="btn btn-primary action-btn"
            @click="upgradeView = null"
          >
            {{ t("gameClose") }}
          </button>
        </div>
      </div>

      <div v-if="game.phase === 'gearpick' && game.gearPick" class="game-modal">
        <div class="game-modal-box is-kidpick">
          <template v-if="gearPickMine">
            <h3 class="game-modal-title">
              {{ t("gearPickTitle") }} · {{ playerTag(gearPickTurn) }}
            </h3>
            <p class="mulligan-note">{{ t("gearPickNote") }}</p>
            <div
              v-for="group in gearGroups"
              :key="group.type"
              class="gearpick-group"
            >
              <p class="kidpick-label">{{ t(group.label) }}</p>
              <div class="gearpick-row">
                <button
                  v-for="card in group.cards"
                  :key="card.key"
                  type="button"
                  class="gearpick-card"
                  :class="{ 'is-picked': gearChoice[group.type] === card.key }"
                  @click="gearChoice[group.type] = card.key"
                >
                  <PackCard :card="card" />
                </button>
              </div>
            </div>
            <button
              type="button"
              class="btn btn-success action-btn gearpick-confirm"
              :disabled="!gearReady"
              @click="confirmGear"
            >
              {{ t("gearPickConfirm") }}
            </button>
          </template>
          <template v-else>
            <h3 class="game-modal-title">{{ t("gearPickBanner") }}</h3>
            <p class="mulligan-note">{{ t("kidPickWait") }}</p>
          </template>
        </div>
      </div>

      <div v-if="needsPass" class="game-pass">
        <div class="game-pass-box">
          <h3>{{ replacePlayer("gamePassTitle", passTarget) }}</h3>
          <button
            class="btn btn-success btn-sm action-btn"
            @click="game.viewer = passTarget"
          >
            {{ replacePlayer("gamePassBtn", passTarget) }}
          </button>
        </div>
      </div>
    </template>
    <GameChat v-if="online && game.phase !== 'setup'" />
    <Teleport to="body">
      <DoomDie
        v-if="dieNow"
        :key="dieNow.id"
        :value="dieNow.n"
        :from-top="dieNow.player !== viewer"
        @done="nextDie"
      />
    </Teleport>
  </div>
</template>

<script setup>
import AppIcon from "../AppIcon.vue";
import { uaCardSrc, warmUaCards } from "../../cardsUa/browser.js";
import { cardLang } from "../../cardsUa/cardLang.js";
import {
  computed,
  nextTick,
  onBeforeUnmount,
  provide,
  reactive,
  ref,
  watch,
} from "vue";
import DoomDie from "../DoomDie.vue";
import GameHistory from "../GameHistory.vue";
import GameChat from "../GameChat.vue";

const props = defineProps({
  resultLabel: { type: String, default: "" },
  coach: { type: Boolean, default: false },
});
botCoach.on = props.coach;
botCoach.ask = null;
botCoach.reply = null;
onBeforeUnmount(() => {
  botCoach.on = false;
  botCoach.ask = null;
  botCoach.reply = null;
});
const emit = defineEmits(["result-action"]);
import { useDraftState } from "../../composables/useDraftState";
import { useGame } from "../../composables/useGame";
import { useSavedDecks } from "../../composables/useSavedDecks";
import { customDecks, getCard, getHero, testDecks } from "../../gameDecks";
import { coverImage } from "../../packDraftData";
import {
  pandoraMiseries,
  shakespeareSyllables,
  waywardIngredients,
  waywardSpells,
} from "../../packDraftCards.js";
import RogueIcon from "../RogueIcon.vue";
import ActionIcon from "../ActionIcon.vue";
import CombatPopup from "../CombatPopup.vue";
import DiceRoll from "../DiceRoll.vue";
import { botCoach, botPace, useBot } from "../../composables/useBot.js";
import CoachPanel from "../CoachPanel.vue";
import EffectDialog from "../EffectDialog.vue";
import ReportBugButton from "../ReportBugButton.vue";
import GameBoard from "../GameBoard.vue";
import MoveStyleModal from "../MoveStyleModal.vue";
import { moveStyle } from "../../composables/useMoveStyle";
import BoardScene from "../BoardScene.vue";
import { useBoardScenes } from "../../composables/useBoardScenes";
import GameResult from "../GameResult.vue";
import PackCard from "../PackCard.vue";
import OnlinePanel from "../OnlinePanel.vue";
import { useOnline } from "../../composables/useOnline";
import { lastRated, matchStats, recordMatch } from "../../profile/matchStats";
import {
  reportBpMatch,
  setMatchScope,
  startBpMatch,
} from "../../battlepass/cosmetics.js";
import { DAILY_PAIR_LIMIT, rankedTodayWith } from "../../profile/rating";
import VersusIntro from "../VersusIntro.vue";
import RankedDraft from "../RankedDraft.vue";
import {
  draft,
  draftSeat,
  joinAsGuest,
  restoreDraft,
  savedDraftCode,
  draftVoided,
  startDraft,
  stopDraft,
  stopRemote,
} from "../../composables/useRankedDraft";
import { deckForHero, LEAVE_SECONDS } from "../../profile/rankedFormat";
import { rankedText } from "../../profile/rankedText";
import { serverRanked, voidRanked } from "../../profile/rankedServer";
import { heroImage } from "../../profile/profileStore";
import { foeAvatar } from "../../profile/foeAvatars";
import SeatCardModal from "../SeatCardModal.vue";
import { bestBotMaps, loadMapRatings } from "../../botMaps";
import { user } from "../../cloud/useAuth";
import { loadPlayer } from "../../profile/leaderboard";
import { profileDict } from "../../profile/profileDict";
import {
  ownSeatCard,
  plainSeatCard,
  rowSeatCard,
} from "../../profile/seatCards";
import { profile as myProfile } from "../../profile/profileStore";

const { t, lang } = useDraftState();
const {
  game,
  map,
  maps,
  setMap,
  confirmMap,
  chooseOrder,
  startLocalToss,
  cancelLocalToss,
  startOnlineGame,
  chooseDeck,
  resetGame,
  resumeSaved,
  answerPrompt,
  movePlan,
  forceEndTurn,
  chooseMulligan,
  continueMulligan,
  doManeuver,
  doScheme,
  doAttack,
  doSkipFree,
  doUndo,
  surrender,
  availableActions,
  heroOf,
  pickStart,
  pickKid,
  pickGear,
  gearOptions,
  sourceCount,
  destinyCount,
  enraged,
  setSeatInfo,
  setBot,
  handBonus,
  liveValue,
  previewValue,
  startRankedGame,
  concede,
} = useGame();
if (!props.coach && !props.resultLabel) resumeSaved();

const basketLabel = (player) => {
  const pile = game.players[player]?.discard || [];
  if (!pile.length) return "gameBasketAny";
  const item = getCard(pile[pile.length - 1])?.emblem;
  return item
    ? {
        any: "gameBasketAny",
        wolf: "gameBasketWolf",
        rose: "gameBasketRose",
        knife: "gameBasketKnife",
      }[item]
    : "gameBasketNone";
};

const basketCard = (player) => {
  const pile = game.players[player]?.discard || [];
  return pile.length ? getCard(pile[pile.length - 1]) || null : null;
};

const basketIcon = (player) => {
  const pile = game.players[player]?.discard || [];
  const item = pile.length ? getCard(pile[pile.length - 1])?.emblem : null;
  return { wolf: "wolf-head", rose: "rose", knife: "plain-dagger" }[item] || "";
};

const lineSyllables = (line) =>
  (line || []).reduce(
    (sum, id) => sum + (shakespeareSyllables[getCard(id)?.key] || 0),
    0,
  );

const miseryKey = (id) => String(id).replace(/-\d+$/, "");
const miseryImage = (id) => `images/cards/Pandora/misery_${miseryKey(id)}.webp`;
const boxFeathers = (ids) =>
  ids.reduce(
    (sum, id) =>
      sum +
      (pandoraMiseries.find((item) => item.key === miseryKey(id))?.feathers ||
        0),
    0,
  );

const boxView = ref(null);
const miseryOrder = (id) =>
  pandoraMiseries.findIndex((item) => item.key === miseryKey(id));
const boxLeft = (player) =>
  [...(game.players[player]?.box || [])].sort(
    (a, b) => miseryOrder(a) - miseryOrder(b),
  );

const ridersLeft = (player) =>
  (game.players[player]?.sidekicks || []).filter((kid) => !kid.down).length;

const lokiTricks = (player) =>
  (game.players[player === "p1" ? "p2" : "p1"]?.hand || []).filter((id) => {
    const card = getCard(id);
    return card?.key?.startsWith("trick-") && /^trick:/i.test(card.name || "");
  });
const voyages = (player) =>
  (game.players[player]?.discard || []).filter((id) =>
    getCard(id)?.key?.startsWith("voyage"),
  );
const moveBonus = (player) =>
  (game.players[player].machines || 0) +
  (enraged(player) ? 1 : 0) +
  (heroOf(player).id === "sinbad"
    ? game.players[player].discard.filter((id) =>
        getCard(id).key.startsWith("voyage"),
      ).length
    : 0) +
  (heroOf(player).id === "loki" ? lokiTricks(player).length : 0);
const { savedDecks } = useSavedDecks();
const {
  net: netState,
  online,
  mySeat,
  isHost,
  isGuest,
  leave: leaveRoom,
  setMode,
  rankedLive,
  rankedBlocked,
  onEvent,
  send: sendOnline,
  on: onOnline,
} = useOnline();
const boostOpen = ref(false);
const tossDone = ref(false);
const mapsOpen = ref(false);
const localChosen = ref(online.value || Boolean(game.bot));
if (game.bot && !online.value) setMode("bot");
if (localChosen.value && !game.bot && !online.value) setMode("local");
const solo = computed(() => online.value || Boolean(game.bot));
const meSeat = computed(() => (online.value ? mySeat.value : "p1"));
const bugDetails = () => {
  const { p1, p2 } = game.players;
  const mode = game.bot ? "vs bot" : online.value ? "online" : "one screen";
  return [
    `Match: ${p1?.heroId} vs ${p2?.heroId}, ${game.mapId}, ${mode}`,
    `Turn ${game.turnNo}, ${game.turn}, HP ${p1?.hp}:${p2?.hp}, phase ${game.phase}`,
  ];
};

const profileL = computed(() => profileDict[lang.value === "ua" ? "ua" : "en"]);
const versus = ref(null);
const seatModal = ref(null);

async function seatCard(seat) {
  const hero = heroOf(seat);
  const L = profileL.value;
  if (solo.value && seat === meSeat.value && user.value) {
    const own = ownSeatCard(L.titles);
    if (own) return own;
  }
  if (online.value && seat !== meSeat.value && netState.foe) {
    const row = await loadPlayer(netState.foe.id);
    if (row && row.card) return rowSeatCard(row, L.titles);
    return plainSeatCard(
      netState.foe.nick || playerLabel(seat),
      "",
      hero.image,
    );
  }
  const label = game.bot === seat ? t("gameBotLabel") : playerLabel(seat);
  return plainSeatCard(label, "", hero.image);
}

async function openSeat(seat) {
  seatModal.value = await seatCard(seat);
}

function seatUid(seat) {
  if (!solo.value) return "";
  if (seat === meSeat.value) return user.value?.id || "";
  return online.value && netState.foe ? netState.foe.id : "";
}

async function showVersus() {
  const [left, right] = await Promise.all([seatCard("p1"), seatCard("p2")]);
  versus.value = {
    left,
    right,
    leftHero: heroOf("p1").name,
    rightHero: heroOf("p2").name,
    leftId: seatUid("p1"),
    rightId: seatUid("p2"),
    match: versusMatch(),
  };
}

function versusMatch() {
  if (!online.value) return null;
  const ranked = Boolean(game.match?.ranked);
  const reason = game.match?.reason || "";
  const chip = (info) => {
    if (!ranked || !info) return "";
    return Number(info.cal) >= 10
      ? String(Math.round(info.r))
      : t("gameCalibration");
  };
  const mine = chip(matchStats.rating);
  const theirs = chip(rivalInfo.value);
  const p1Mine = meSeat.value === "p1";
  return {
    ranked,
    label: ranked ? t("gameRanked") : t("gameTraining"),
    note:
      reason === "limit"
        ? t("gameRankedLimit")
        : reason === "deck"
          ? t("gameRankedDeck")
          : "",
    left: p1Mine ? mine : theirs,
    right: p1Mine ? theirs : mine,
  };
}

watch(
  () => game.phase,
  (phase, before) => {
    if (before === "setup" && phase !== "over" && phase !== "setup")
      showVersus();
  },
);

function chooseLocal() {
  setBot(null);
  localChosen.value = true;
}

function chooseOnline() {
  setBot(null);
  localChosen.value = false;
}

function chooseBot() {
  setBot("p2");
  localChosen.value = true;
}
if (props.coach) {
  if (netState.role) leaveRoom();
  if (game.phase === "over" || (game.phase !== "setup" && !game.bot)) {
    resetGame();
  }
  setMode("bot");
  if (game.phase === "setup") chooseBot();
}

const botControl = useBot();
let waitTimer = null;
let waitLevel = 0;
const stopWait = () => {
  clearTimeout(waitTimer);
  waitTimer = null;
  waitLevel = 0;
};
const armWait = () => {
  clearTimeout(waitTimer);
  waitTimer = setTimeout(() => {
    if (!game.bot || game.phase !== "play") return stopWait();
    if (botPace.hold || botPace.die || botCoach.ask) return armWait();
    waitLevel += 1;
    botControl.unstick(game.bot, waitLevel);
    armWait();
  }, 12000);
};
onBeforeUnmount(stopWait);

let botTimer = null;
watch(
  () => [
    game.bot,
    game.toss?.id,
    game.toss?.stage,
    game.toss?.winner,
    mapsOpen.value,
    tossDone.value,
  ],
  () => {
    clearTimeout(botTimer);
    const toss = game.toss;
    if (!game.bot || !toss || !tossDone.value) return;
    if (toss.stage === "map" && toss.winner === game.bot && mapsOpen.value) {
      const tossId = toss.id;
      const ready = loadMapRatings();
      botTimer = setTimeout(async () => {
        const ratings = await Promise.race([
          ready,
          new Promise((resolve) => setTimeout(resolve, 2000, [])),
        ]);
        if (game.toss?.id !== tossId || game.toss.stage !== "map") return;
        if (!mapsOpen.value || toss.winner !== game.bot) return;
        const list = bestBotMaps(
          maps,
          ratings,
          game.lobby[game.bot]?.heroId,
          game.lobby[opponentOf(game.bot)]?.heroId,
        );
        setMap(list[Math.floor(Math.random() * list.length)].id);
        botTimer = setTimeout(confirmMap, 1200);
      }, 1200);
    }
    if (toss.stage === "order" && opponentOf(toss.winner) === game.bot) {
      botTimer = setTimeout(() => chooseOrder(true), 1000);
    }
  },
);

onBeforeUnmount(() => clearTimeout(botTimer));

watch(
  () => game.toss?.id,
  () => {
    tossDone.value = false;
    mapsOpen.value = false;
  },
);

const setupStep = computed(() => {
  if (game.toss) return mapsOpen.value ? 4 : 3;
  return online.value || localChosen.value ? 2 : 1;
});
const canGoBack = computed(() => setupStep.value === 2 && !props.coach);
const canBackToHeroes = computed(
  () => setupStep.value > 2 && !online.value && game.phase === "setup",
);

function backToHeroes() {
  clearTimeout(botTimer);
  cancelLocalToss();
}

function backToFormat() {
  if (netState.role) leaveRoom();
  if (props.coach) return chooseBot();
  setBot(null);
  localChosen.value = false;
}

const iWonToss = computed(() => game.toss?.winner === meSeat.value);
const orderChooser = computed(() =>
  game.toss ? opponentOf(game.toss.winner) : "p1",
);

const canPickMap = computed(
  () =>
    tossDone.value &&
    game.toss?.stage === "map" &&
    (!solo.value || game.toss.winner === meSeat.value),
);
const historyOpen = ref(false);
const logCardView = ref(null);
const glamourOwner = ref(null);
const glamourInfo = computed(() => {
  const owner =
    (glamourOwner.value && game.players[glamourOwner.value]?.glamours
      ? glamourOwner.value
      : null) || players.find((p) => game.players[p]?.glamours);
  const state = owner && game.players[owner];
  if (!state) return null;
  const order = (ids) =>
    [...(ids || [])]
      .map((id) => getCard(id))
      .filter(Boolean)
      .sort((a, b) => a.name.localeCompare(b.name));
  return { deck: order(state.glamours), discard: order(state.glamourDiscard) };
});
const surrenderOpen = ref(false);

const players = ["p1", "p2"];
const allDecks = computed(() => [
  ...testDecks,
  ...customDecks,
  ...savedDecks.value,
]);
const deckSource = ref({ p1: "base", p2: "base" });
const rankedSetup = computed(() => online.value && netState.ranked);
watch(rankedSetup, (on) => {
  if (on) deckSource.value = { p1: "base", p2: "base" };
});
const deckTitle = (deck) =>
  deck.isTest ? getHero(deck.heroId)?.name || deck.name : deck.name;
const byDeckTitle = (list) =>
  [...list].sort((a, b) => deckTitle(a).localeCompare(deckTitle(b)));
const sortedTestDecks = byDeckTitle(testDecks);
const sortedCustomDecks = byDeckTitle(customDecks);
const decksFor = (player) =>
  deckSource.value[player] === "draft"
    ? savedDecks.value
    : deckSource.value[player] === "custom"
      ? sortedCustomDecks
      : sortedTestDecks;
const deckSearch = reactive({ p1: "", p2: "" });
const mapSearch = ref("");
const matchesSearch = (query, ...names) => {
  const needle = query.trim().toLowerCase();
  return (
    !needle || names.some((name) => (name || "").toLowerCase().includes(needle))
  );
};
const filteredDecks = (player) =>
  decksFor(player).filter(
    (deck) =>
      deck.id === selected.value[player] ||
      matchesSearch(deckSearch[player], deck.name, getHero(deck.heroId)?.name),
  );
const filteredMaps = computed(() =>
  maps.filter(
    (item) =>
      item.id === game.mapId || matchesSearch(mapSearch.value, item.name),
  ),
);
const selected = ref({ p1: testDecks[0].id, p2: testDecks[1].id });
const pickFor = ref("p1");
const pickTouched = ref(false);
const sourceKeys = {
  base: "gameSourceBase",
  draft: "gameSourceDraft",
  custom: "gameSourceCustom",
};
const pickedMap = computed(() =>
  game.mapId ? maps.find((item) => item.id === game.mapId) || null : null,
);
const selection = ref([]);

const available = computed(() => availableActions());

const canSkipFree = computed(
  () =>
    game.phase === "play" &&
    !game.prompt &&
    game.freeAttacks.length > 0 &&
    game.actions > 0 &&
    game.actions <= game.freeAttacks.length &&
    (!online.value || game.turn === meSeat.value),
);

const canBoost = computed(() =>
  Boolean(spacePrompt.value?.boostOptions?.length),
);

const seatTitle = (player) =>
  t(player === "p1" ? "packPlayer1" : "packPlayer2");

const playerLabel = (player) => {
  if (online.value) {
    if (player === mySeat.value && myProfile.nick) return myProfile.nick;
    if (player !== mySeat.value && netState.foe?.nick) return netState.foe.nick;
  }
  return seatTitle(player);
};
provide("seatLabel", playerLabel);

const replacePlayer = (key, player) =>
  t(key).replace("{player}", playerLabel(player));

const deckMeta = (deck) =>
  t("gameDeckMeta")
    .replace("{hero}", getHero(deck.heroId).name)
    .replace("{n}", deck.cardIds.length);

const setupPlayers = computed(() => (online.value ? [mySeat.value] : players));

const mine = (prompt) =>
  !solo.value || prompt.player === null || prompt.player === meSeat.value;

const effectHold = ref(false);
const livePrompt = computed(() => (effectHold.value ? null : game.prompt));

const coachBoard = computed(() =>
  props.coach &&
  botCoach.ask?.kind === "board" &&
  livePrompt.value?.kind === "space" &&
  livePrompt.value.player === botCoach.ask.seat
    ? botCoach.ask
    : null,
);
const spacePrompt = computed(() =>
  livePrompt.value?.kind === "space" &&
  (mine(livePrompt.value) || coachBoard.value)
    ? livePrompt.value
    : null,
);
const doorOptions = computed(() =>
  boostOpen.value || coachBoard.value ? [] : spacePrompt.value?.doors || [],
);
const toggleDoor = (id) => {
  if (doorOptions.value.some((door) => door.id === id))
    answerPrompt({ door: id });
};
watch(coachBoard, (now, before) => {
  if (!now || before) return;
  nextTick(() =>
    document
      .querySelector(".game-center")
      ?.scrollIntoView({ behavior: "smooth", block: "start" }),
  );
});
const coachGhost = computed(() => {
  if (!coachBoard.value || !/^promptMove/.test(coachBoard.value.title))
    return null;
  const prompt = livePrompt.value;
  const owner = game.players[prompt.owner || prompt.player];
  const data = getHero(owner?.heroId);
  const kid = (owner?.sidekicks || []).find(
    (item) => item.id === prompt.fighter,
  );
  return {
    image: kid ? kid.image || data?.sidekick?.image : data?.image || null,
  };
});

const activeFighter = computed(() =>
  game.prompt?.kind === "space" && game.prompt.fighter
    ? {
        player: game.prompt.owner || game.prompt.player,
        fighter: game.prompt.fighter,
      }
    : null,
);

const blockingPrompt = computed(() =>
  livePrompt.value &&
  livePrompt.value.kind !== "space" &&
  mine(livePrompt.value)
    ? livePrompt.value
    : null,
);

const handIds = computed(() => handCards.value.map((card) => card.id));

const handPrompt = computed(() => {
  const prompt = blockingPrompt.value;
  if (!prompt || prompt.kind !== "cards" || needsPass.value) return null;
  return prompt.options.every((id) => handIds.value.includes(id))
    ? prompt
    : null;
});

const modalPrompt = computed(() =>
  blockingPrompt.value === handPrompt.value ? null : blockingPrompt.value,
);

const handMode = computed(() => {
  if (handPrompt.value) return "prompt";
  if (boostOpen.value && canBoost.value) return "boost";
  return null;
});

function pickable(cardId) {
  if (handMode.value === "prompt") {
    return handPrompt.value.options.includes(cardId);
  }
  if (handMode.value === "boost") {
    return spacePrompt.value.boostOptions.includes(cardId);
  }
  return false;
}

function onHandSelect(cardId) {
  if (handMode.value === "boost") onBoost(cardId);
  else if (handMode.value === "prompt") toggleSelection(cardId);
}

const waitingOpponent = computed(() => {
  if (!solo.value || game.phase !== "play") return false;
  const owner = game.prompt ? game.prompt.player : game.turn;
  return owner !== null && owner !== meSeat.value;
});

watch(
  () => [
    waitingOpponent.value && Boolean(game.bot),
    game.turnNo,
    game.actions,
    game.log.length,
  ],
  ([waiting]) => {
    waitLevel = 0;
    if (waiting) armWait();
    else stopWait();
  },
);

const startPickTurn = computed(() =>
  game.phase === "startpick" && game.startPick
    ? game.startPick.order[game.startPick.index]
    : null,
);

const startPickMine = computed(
  () =>
    startPickTurn.value !== null &&
    (!solo.value || startPickTurn.value === meSeat.value),
);

const startPickOptions = computed(() =>
  startPickMine.value
    ? Object.values(map.value.starts).filter(
        (id) => !game.startPick.taken.includes(id),
      )
    : [],
);

const kidPending = ref(null);

const placingKid = computed(
  () => spacePrompt.value?.title === "promptPlaceKid",
);

const largeMove = computed(() => {
  const prompt = spacePrompt.value;
  if (!prompt || coachBoard.value) return null;
  const owner = prompt.owner || prompt.player;
  if (prompt.title === "promptTail") return { head: prompt.tailOf, owner };
  const state = game.players[owner];
  if (!state || !getHero(state.heroId)?.large) return null;
  if (prompt.title === "promptTailStay") return { head: prompt.tailOf, owner };
  if (prompt.fighter !== "hero" || !/^promptMove/.test(prompt.title))
    return null;
  return {
    ends: [state.space, state.tail].filter(Boolean),
    transit: prompt.transit || [],
    owner,
  };
});

const kidGhost = computed(() => {
  if (!placingKid.value) return null;
  const owner = game.players[spacePrompt.value.player];
  const next = owner?.sidekicks.find((kid) => kid.unplaced);
  return {
    image: next?.image || getHero(owner?.heroId)?.sidekick?.image || null,
  };
});

function confirmKid() {
  const space = kidPending.value;
  kidPending.value = null;
  if (space) answerPrompt(space);
}

watch(
  () =>
    JSON.stringify([
      game.prompt?.title,
      game.prompt?.player,
      game.prompt?.options,
    ]),
  () => {
    kidPending.value = null;
  },
);

let spaceShownAt = 0;

function showBoard(part = 0) {
  const board = document.querySelector(".game-board");
  if (!board) return;
  const box = board.getBoundingClientRect();
  const seen = Math.min(box.bottom, window.innerHeight) - Math.max(box.top, 0);
  const need = Math.min(box.height, window.innerHeight) * part;
  if (
    box.bottom < 80 ||
    box.top > window.innerHeight - 80 ||
    (part && seen < need)
  ) {
    board.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

watch(spacePrompt, (prompt, before) => {
  if (!prompt || prompt === before) return;
  spaceShownAt = Date.now();
  nextTick(() => showBoard());
});

const moveStyleOpen = ref(false);
const walkRoute = ref(null);
let walkTimer = 0;
let walkGuard = 0;

const movePath = computed(() =>
  moveStyle.value !== "step" &&
  spacePrompt.value?.left &&
  !boostOpen.value &&
  !coachBoard.value &&
  !walkRoute.value
    ? movePlan(spacePrompt.value)
    : null,
);

const moveGrabs = computed(() =>
  moveStyle.value === "drag" &&
  spacePrompt.value?.title === "promptMoveWith" &&
  !boostOpen.value &&
  !coachBoard.value
    ? spacePrompt.value.options
    : [],
);

function stopWalk() {
  clearTimeout(walkTimer);
  clearTimeout(walkGuard);
  walkRoute.value = null;
}

function startWalk(path) {
  const prompt = spacePrompt.value;
  if (!prompt?.left || path.length < 2) return;
  stopWalk();
  walkRoute.value = {
    path,
    steps: path.slice(1),
    mover: prompt.mover,
    actor: prompt.actor,
    title: prompt.title,
    at: prompt.at,
    left: prompt.left,
  };
  walkOn();
}

function walkOn() {
  const walk = walkRoute.value;
  if (!walk) return;
  const prompt = livePrompt.value;
  if (!prompt || (prompt.left === walk.sent && prompt.at === walk.from)) return;
  if (
    !spacePrompt.value ||
    prompt.title !== walk.title ||
    prompt.mover !== walk.mover ||
    prompt.actor !== walk.actor ||
    prompt.at !== walk.at ||
    prompt.left !== walk.left
  ) {
    stopWalk();
    return;
  }
  const next = walk.steps[0];
  if (!next) {
    stopWalk();
    if (!prompt.required && !prompt.doors?.length) answerPrompt(null);
    return;
  }
  if (!prompt.options.includes(next)) {
    stopWalk();
    return;
  }
  const left = prompt.left - (prompt.costs?.[next] ?? 1);
  walkRoute.value = {
    ...walk,
    steps: walk.steps.slice(1),
    sent: prompt.left,
    from: prompt.at,
    at: next,
    left,
  };
  clearTimeout(walkGuard);
  walkGuard = setTimeout(stopWalk, 6000);
  if (left <= 0 && walk.steps.length === 1) {
    clearTimeout(walkGuard);
    walkGuard = setTimeout(stopWalk, 300);
  }
  answerPrompt(next);
}

watch(livePrompt, () => {
  if (!walkRoute.value) return;
  clearTimeout(walkTimer);
  if (walkRoute.value.left <= 0) {
    walkTimer = setTimeout(stopWalk, 280);
    return;
  }
  walkTimer = setTimeout(walkOn, 280);
});

onBeforeUnmount(stopWalk);

function skipSpace() {
  if (Date.now() - spaceShownAt < 500) return;
  answerPrompt(null);
}

function onBoardSelect(space) {
  if (coachBoard.value) {
    botCoach.pick = space;
    return;
  }
  if (game.phase === "startpick") pickStart(space, startPickTurn.value);
  else if (placingKid.value) kidPending.value = space;
  else answerPrompt(space);
}

function pathCount(player) {
  return game.players[player].paths || 0;
}

function tracksLeft(player) {
  return (
    10 - (game.tracks || []).filter((track) => track.owner === player).length
  );
}

const INVENTIONS = [
  {
    key: "electro-grenade",
    name: "Electro Grenade",
    bonus: "gameInventionAttack",
  },
  {
    key: "self-defense-grid",
    name: "Self Defense Grid",
    bonus: "gameInventionDefense",
  },
  { key: "smoke-bomb", name: "Smoke Bomb", bonus: "gameInventionScheme" },
];

function inventionSlots(player) {
  const state = game.players[player];
  const tucked = (state?.inventions || []).map(getCard).filter(Boolean);
  const roster = (state?.roster || []).map(getCard).filter(Boolean);
  return INVENTIONS.map((item) => {
    const card = tucked.find((entry) => entry.key === item.key);
    const any = card || roster.find((entry) => entry.key === item.key);
    return {
      ...item,
      id: any?.id || null,
      active: Boolean(card),
    };
  });
}

const kidPickTurn = computed(() =>
  game.phase === "kidpick" && game.kidPick
    ? game.kidPick.order[game.kidPick.index]
    : null,
);

const kidPickMine = computed(
  () =>
    kidPickTurn.value !== null &&
    (!solo.value || kidPickTurn.value === meSeat.value),
);

const upgradeView = ref(null);
const cauldronView = ref(null);
const INGREDIENTS = ["snake", "bat", "claw"];
const CAULDRON_IMG = "images/tokens/cauldron.webp";
const RESURRECT_IMG = "images/tokens/elektra_resurrect.webp";
const DOUBLOON_IMG = "images/tokens/doubloon.webp";
const SPELLS = waywardSpells;
const ingredientOfCard = (id) => waywardIngredients[getCard(id)?.key] || null;
const ingredientsOf = (player) =>
  new Set(
    (game.players[player]?.discard || []).map(ingredientOfCard).filter(Boolean),
  );
const ingredientCountOf = (player, item) =>
  (game.players[player]?.discard || []).filter(
    (id) => ingredientOfCard(id) === item,
  ).length;
const spellsReadyOf = (player) => {
  const have = ingredientsOf(player);
  return waywardSpells
    .filter((spell) => spell.needs.every((item) => have.has(item)))
    .map((spell) => spell.key);
};

const callMeView = ref(null);
const callMeImage = "images/cards/Deadpool/call_me.webp";
const callMeNames = (player) => game.seatInfo?.[player]?.callMe || [];
const foeNickOf = (player) =>
  game.seatInfo?.[player === "p1" ? "p2" : "p1"]?.nick || "";
const callMeSignedBy = (player) =>
  Boolean(foeNickOf(player)) && callMeNames(player).includes(foeNickOf(player));

const flashShown = ref(null);
let flashTimer = null;
watch(
  () => game.flash?.id,
  (id) => {
    if (!id) return;
    flashShown.value = { ...game.flash };
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => {
      flashShown.value = null;
    }, 2200);
  },
);

const seatNick = (seat) => {
  if (game.bot === seat) return t("gameBotLabel");
  if (seat === meSeat.value && user.value && myProfile.nick) {
    return myProfile.nick;
  }
  if (online.value && seat !== mySeat.value && netState.foe?.nick) {
    return netState.foe.nick;
  }
  return seatTitle(seat);
};

function publishSeats() {
  if (!game.players.p1 || !game.players.p2) return;
  const own = {
    nick: seatNick(meSeat.value),
    callMe: user.value ? [...(myProfile.callMe || [])] : [],
  };
  if (online.value) {
    setSeatInfo(own, mySeat.value);
    return;
  }
  setSeatInfo(own, meSeat.value);
  const rest = meSeat.value === "p1" ? "p2" : "p1";
  setSeatInfo({ nick: seatNick(rest), callMe: [] }, rest);
}

watch(
  () => [game.phase, game.players.p1?.heroId, game.players.p2?.heroId],
  ([phase]) => {
    if (phase === "setup" || phase === "over") return;
    const seat = online.value ? mySeat.value : meSeat.value;
    if (!game.seatInfo?.[seat]) publishSeats();
  },
);

watch(
  () => game.seatInfo?.[online.value ? mySeat.value : meSeat.value]?.callMe,
  (names) => {
    if (!names || !user.value) return;
    const seat = online.value ? mySeat.value : meSeat.value;
    if (heroOf(seat)?.id !== "deadpool") return;
    const saved = myProfile.callMe || [];
    const fresh = names.filter((name) => !saved.includes(name));
    if (fresh.length) myProfile.callMe = [...saved, ...fresh];
  },
  { deep: true },
);

const rankedL = computed(() => rankedText[lang.value === "ua" ? "ua" : "en"]);
const draftShown = computed(
  () => game.phase === "setup" && draft.active && draft.phase !== "done",
);
const eloLabel = (info) =>
  info && Number(info.cal) >= 10
    ? `${Math.round(info.r)} Elo`
    : t("gameCalibration");
const draftMe = computed(() => ({
  nick: myProfile.nick || profileL.value.noNick,
  avatar: myProfile.avatarImg || heroImage(myProfile.avatar),
  elo: eloLabel(matchStats.rating),
}));
const rivalInfo = computed(() => netState.foe);
const draftFoe = computed(() => {
  const foe = rivalInfo.value || {};
  return {
    nick: foe.nick || playerLabel(meSeat.value === "p1" ? "p2" : "p1"),
    avatar: (foe.id && foeAvatar(foe.id)) || heroImage(foe.avatar || "sinbad"),
    elo: eloLabel(foe),
  };
});

const newMatchId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");

function launchRanked(state) {
  const deckA = deckForHero(state.final.p1);
  const deckB = deckForHero(state.final.p2);
  if (!deckA || !deckB) return;
  stopRemote();
  stopDraft();
  startRankedGame(deckA, deckB, {
    mapId: state.map,
    first: state.start || state.first,
    bot: null,
    match: { id: state.matchId, ranked: true, reason: "" },
  });
}

watch(
  () => [
    netState.status,
    rankedLive.value,
    rankedBlocked.value,
    game.phase,
    netState.role,
  ],
  () => {
    if (game.phase !== "setup" || netState.status !== "connected") return;
    if (!rankedLive.value || rankedBlocked.value || draft.active) return;
    if (netState.role === "host") {
      if (!restoreDraft({ done: launchRanked }))
        startDraft({ matchId: newMatchId(), done: launchRanked });
    } else if (netState.role === "guest") joinAsGuest();
  },
  { immediate: true },
);

watch(
  () => [netState.role, netState.code],
  () => {
    if (netState.role !== "host" || draft.active) return;
    if (!netState.code || savedDraftCode() !== netState.code) return;
    netState.ranked = true;
    restoreDraft({ done: launchRanked });
  },
  { immediate: true },
);

const TURN_SECONDS = 60;
const PICK_PHASES = {
  kidpick: "kidPick",
  startpick: "startPick",
  gearpick: "gearPick",
};
const clockActor = computed(() => {
  const me = meSeat.value;
  if (game.phase === "mulligan" && game.mulligan) {
    if (game.mulligan.reveal) return me;
    return game.mulligan.decided?.[me] ? (me === "p1" ? "p2" : "p1") : me;
  }
  const pick = game[PICK_PHASES[game.phase]];
  if (pick) return pick.order?.[pick.index] || "";
  if (game.phase === "play") return game.prompt?.player || game.turn;
  return "";
});
const turnClockShown = computed(
  () =>
    !["setup", "over"].includes(game.phase) &&
    !game.winner &&
    Boolean(clockActor.value) &&
    Boolean(game.match?.ranked),
);
const clockMine = computed(() => clockActor.value === meSeat.value);
const clockKey = computed(() =>
  JSON.stringify([
    game.phase,
    clockActor.value,
    game.turn,
    game.turnNo,
    game.actions,
    game.prompt?.title || "",
    game.prompt?.player || "",
    game.log.length,
  ]),
);
const clockDeadline = ref(0);
const clockNow = ref(Date.now());
const clockLeft = computed(() =>
  Math.max(0, Math.ceil((clockDeadline.value - clockNow.value) / 1000)),
);
const clockText = computed(() => {
  const left = clockLeft.value;
  return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
});
watch(
  [clockKey, turnClockShown],
  () => {
    clockDeadline.value = Date.now() + TURN_SECONDS * 1000;
  },
  { immediate: true },
);

const AFK_LIMIT = 4;
const afkStreak = ref(0);
const afkFlash = ref(0);
const afkLost = ref("");
let humanTouched = false;
let afkFlashTimer = null;

const markHuman = (event) => {
  if (event.target?.closest?.(".game-chat, .chat-panel")) return;
  if (clockMine.value) humanTouched = true;
};
document.addEventListener("pointerdown", markHuman, true);
onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", markHuman, true);
  clearTimeout(afkFlashTimer);
});

watch(clockKey, () => {
  if (humanTouched) afkStreak.value = 0;
  humanTouched = false;
});

watch(
  () => game.phase,
  (phase) => {
    if (phase === "setup") {
      afkStreak.value = 0;
      afkLost.value = "";
    }
  },
);

const offAfk = onOnline("rk:afk", () => {
  afkLost.value = "foe";
});
onBeforeUnmount(offAfk);

function afkStep() {
  afkStreak.value += 1;
  afkFlash.value = afkStreak.value;
  clearTimeout(afkFlashTimer);
  afkFlashTimer = setTimeout(() => {
    afkFlash.value = 0;
  }, 5000);
  if (afkStreak.value < AFK_LIMIT) return false;
  const me = meSeat.value;
  afkLost.value = "me";
  if (online.value) sendOnline("rk:afk");
  concede(me);
  return true;
}

function autoMove() {
  const me = meSeat.value;
  if (game.phase === "play" && afkStep()) return;
  if (game.phase === "mulligan" && game.mulligan?.reveal) {
    continueMulligan();
    return;
  }
  const before = clockKey.value;
  const keep = game.bot;
  game.bot = me;
  try {
    botControl.stepNow();
  } catch {
    game.bot = keep;
  }
  game.bot = keep;
  nextTick(() => {
    if (clockKey.value !== before || game.phase !== "play") return;
    if (game.prompt && game.prompt.player === me) {
      game.bot = me;
      try {
        botControl.unstick(me, 2);
      } finally {
        game.bot = keep;
      }
    } else if (game.turn === me && !game.prompt) forceEndTurn();
  });
}

const clockTimer = setInterval(() => {
  clockNow.value = Date.now();
  if (!turnClockShown.value || !clockMine.value) return;
  if (clockNow.value < clockDeadline.value) return;
  clockDeadline.value = Date.now() + 5000;
  autoMove();
}, 500);
onBeforeUnmount(() => clearInterval(clockTimer));

const afkNote = computed(() => {
  if (game.phase !== "over") return "";
  if (afkLost.value === "me") return rankedL.value.afkLostMe;
  if (afkLost.value === "foe") return rankedL.value.afkLostFoe;
  return "";
});

const voidShown = ref(false);
watch(draftVoided, (voided) => {
  if (!voided) return;
  const matchId = draft.matchId;
  const foeId = rivalInfo.value?.id || "";
  if (serverRanked && matchId && foeId) voidRanked(matchId, foeId);
  stopDraft();
  draftVoided.value = false;
  voidShown.value = true;
  if (netState.role) leaveRoom();
});

const leaveLeft = ref(null);
const forfeitResult = ref(false);
const forfeitImage = ref("");
const ratedForfeit = computed(() => (ratedNote.value ? ratedNote.value : null));
let leaveTimer = null;

const rankedLive_ = () =>
  draft.active || (game.phase === "play" && game.match?.ranked);

function stopLeaveCount() {
  clearInterval(leaveTimer);
  leaveTimer = null;
  leaveLeft.value = null;
}

function startLeaveCount(seconds) {
  if (leaveTimer) return;
  leaveLeft.value = seconds;
  leaveTimer = setInterval(() => {
    leaveLeft.value -= 1;
    if (leaveLeft.value <= 0) {
      stopLeaveCount();
      claimForfeit();
    }
  }, 1000);
}

let bpMatch = null;
let bpLeaveTimer = null;
const bpLeft = ref(null);
const bpResult = ref("");
const bpText = {
  en: {
    waiting:
      "Your opponent disconnected. If they are not back in {s} s, you get the win for Battle Pass quests",
    left: "Opponent left: the win counts for your Battle Pass quests",
    limit:
      "Opponent left: not counted, the limit is 3 matches a day with one player",
  },
  ua: {
    waiting:
      "Суперник відключився. Якщо не повернеться за {s} с, перемогу буде зараховано в завдання батлпасу",
    left: "Суперник вийшов: перемогу зараховано в завдання батлпасу",
    limit:
      "Суперник вийшов: не зараховано, ліміт 3 матчі на день з одним гравцем",
  },
};
const bpL = computed(() => bpText[lang.value === "ua" ? "ua" : "en"]);

watch(
  () =>
    online.value && game.phase === "play" && netState.foe?.id
      ? game.match?.id || ""
      : "",
  (matchId) => {
    if (!matchId) return;
    const me = meSeat.value;
    const mine = game.players[me];
    const theirs = game.players[me === "p1" ? "p2" : "p1"];
    if (!mine || !theirs) return;
    bpMatch = {
      matchId,
      foeId: netState.foe.id,
      hero: mine.heroId,
      foeHero: theirs.heroId,
      map: game.mapId,
    };
    startBpMatch(matchId, bpMatch.foeId);
  },
  { immediate: true },
);

const bpCanLeave = () =>
  Boolean(bpMatch) &&
  bpMatch.matchId === game.match?.id &&
  game.phase === "play" &&
  (game.turnNo || 0) >= 3;

async function reportBpLeft() {
  if (!bpCanLeave()) return;
  const status = await reportBpMatch({
    ...bpMatch,
    win: true,
    turns: game.turnNo,
    left: true,
  });
  if (status === "left" || status === "limit") bpResult.value = status;
}

function stopBpLeave() {
  clearInterval(bpLeaveTimer);
  bpLeaveTimer = null;
  bpLeft.value = null;
}

function startBpLeave() {
  stopBpLeave();
  if (!bpCanLeave()) return;
  bpLeft.value = LEAVE_SECONDS;
  bpLeaveTimer = setInterval(() => {
    bpLeft.value -= 1;
    if (bpLeft.value > 0) return;
    reportBpLeft();
    stopBpLeave();
  }, 1000);
}

watch(
  () => netState.status,
  (status, before) => {
    if (status === "connected") stopBpLeave();
    else if (before === "connected" && netState.role && !rankedLive_())
      startBpLeave();
  },
);
watch(
  () => game.match?.id,
  () => {
    stopBpLeave();
    bpResult.value = "";
  },
);
onBeforeUnmount(stopBpLeave);

function claimForfeit() {
  reportBpLeft();
  const me = meSeat.value;
  const foe = me === "p1" ? "p2" : "p1";
  if (game.phase !== "setup" && isHost.value) {
    concede(foe);
    return;
  }
  const info = rivalInfo.value || {};
  const matchId = draft.active ? draft.matchId : game.match?.id || "";
  const myHero = draft.active ? draft.final[me] : game.players[me]?.heroId;
  const foeHero = draft.active ? draft.final[foe] : game.players[foe]?.heroId;
  forfeitImage.value = myHero
    ? getHero(myHero)?.image || ""
    : draftMe.value.avatar;
  stopDraft();
  recordMatch({
    mode: "online",
    win: true,
    forfeit: true,
    hero: myHero || "",
    enemy: foeHero || "",
    turns: game.turnNo || 0,
    hpLeft: 0,
    foeHpLeft: 0,
    map: game.mapId,
    foeId: info.id || "",
    foeNick: info.nick || "",
    foeRating: info,
    ranked: true,
    matchId,
    myNick: myProfile.nick || "",
    dealt: 0,
    healed: 0,
    taken: 0,
  });
  forfeitResult.value = true;
}

function closeForfeit() {
  forfeitResult.value = false;
  if (netState.role) leaveRoom();
  resetGame();
}

function recordOwnLeave() {
  const me = meSeat.value;
  const foe = me === "p1" ? "p2" : "p1";
  const info = rivalInfo.value || {};
  recordMatch({
    mode: "online",
    win: false,
    forfeit: true,
    hero: draft.active ? draft.final[me] : game.players[me]?.heroId || "",
    enemy: draft.active ? draft.final[foe] : game.players[foe]?.heroId || "",
    turns: game.turnNo || 0,
    hpLeft: 0,
    foeHpLeft: 0,
    map: game.mapId,
    foeId: info.id || "",
    foeNick: info.nick || "",
    foeRating: info,
    ranked: true,
    matchId: draft.active ? draft.matchId : game.match?.id || "",
    myNick: myProfile.nick || "",
    dealt: 0,
    healed: 0,
    taken: 0,
  });
}

const offClosed = onEvent("closed", ({ remote }) => {
  if (remote || !rankedLive_()) return;
  if (!forfeitResult.value) recordOwnLeave();
  stopDraft();
});
onBeforeUnmount(offClosed);

watch(
  () => netState.status,
  (status, before) => {
    if (!netState.role && !leaveTimer) return;
    if (status === "connected") {
      stopLeaveCount();
      return;
    }
    if (before === "connected" && rankedLive_()) startLeaveCount(LEAVE_SECONDS);
  },
);

onBeforeUnmount(() => {
  stopLeaveCount();
});

const ratedNote = computed(() => {
  const rated = lastRated.value;
  if (!rated) return null;
  if (!forfeitResult.value && (game.phase !== "over" || !online.value))
    return null;
  return {
    ...rated,
    labels: {
      ranked: t("gameRanked"),
      training: t("gameTraining"),
      calibration: t("gameCalibration"),
      rating: t("gameRatingWord"),
      pending: t("gameRatedPending"),
      failed: t("gameRatedFailed"),
      limit: t("gameRatedLimit"),
      reason:
        game.match?.reason === "limit"
          ? t("gameRankedLimit")
          : game.match?.reason === "deck"
            ? t("gameRankedDeck")
            : "",
    },
  };
});

const betNote = computed(() => {
  if (game.phase !== "over" || !game.winner) return "";
  for (const seat of ["p1", "p2"]) {
    const state = game.players[seat];
    if (!state || heroOf(seat)?.id !== "deadpool") continue;
    const played = [...(state.discard || []), ...(state.removed || [])].some(
      (id) => getCard(id)?.key === "wanna-bet",
    );
    if (!played) continue;
    const loser = game.winner === "p1" ? "p2" : "p1";
    return t("gameWannaBet", {
      who: seatNick(loser),
      whom: seatNick(game.winner),
    });
  }
  return "";
});

function upgradeCountOf(player) {
  return (game.players[player]?.upgrades || []).filter((item) => item.active)
    .length;
}

function sourceCountOf(player) {
  return sourceCount(player);
}

const gearPickTurn = computed(() =>
  game.phase === "gearpick" && game.gearPick
    ? game.gearPick.order[game.gearPick.index]
    : null,
);

const gearPickMine = computed(
  () =>
    gearPickTurn.value !== null &&
    (!solo.value || gearPickTurn.value === meSeat.value),
);

const GEAR_LABELS = {
  scheme: "gearPickPotion",
  defense: "gearPickArmor",
  attack: "gearPickSword",
};

const gearChoice = reactive({});

const gearGroups = computed(() => {
  const seat = gearPickTurn.value;
  const state = seat ? game.players[seat] : null;
  if (!state) return [];
  const options = gearOptions(seat);
  const roster = (state.roster || []).map(getCard).filter(Boolean);
  return ["scheme", "defense", "attack"]
    .filter((type) => options[type])
    .map((type) => ({
      type,
      label: GEAR_LABELS[type],
      cards: options[type]
        .map((key) => roster.find((card) => card.key === key))
        .filter(Boolean),
    }));
});

const gearReady = computed(() =>
  gearGroups.value.every((group) => gearChoice[group.type]),
);

function confirmGear() {
  if (!gearReady.value) return;
  const keys = gearGroups.value.map((group) => gearChoice[group.type]);
  for (const key of Object.keys(gearChoice)) delete gearChoice[key];
  pickGear(keys, gearPickTurn.value);
}

const lookOptions = computed(() => {
  const seat = kidPickTurn.value;
  const state = seat ? game.players[seat] : null;
  if (!state) return [];
  return getHero(state.heroId)?.sidekick?.looks || [];
});

const lookDraft = ref([]);

watch(
  () => [kidPickTurn.value, lookOptions.value.length],
  () => {
    const seat = kidPickTurn.value;
    const options = lookOptions.value;
    if (!seat || !options.length) {
      lookDraft.value = [];
      return;
    }
    lookDraft.value = (game.players[seat].sidekicks || []).map(
      (kid) =>
        options.find((item) => item.image === kid.image)?.key || options[0].key,
    );
  },
  { immediate: true },
);

const flipLook = (index) => {
  const options = lookOptions.value;
  const next =
    lookDraft.value[index] === options[0].key ? options[1] : options[0];
  lookDraft.value = lookDraft.value.map((item, i) =>
    i === index ? next.key : item,
  );
};

const leadOptions = computed(() => {
  const seat = kidPickTurn.value;
  const state = seat ? game.players[seat] : null;
  if (!state) return [];
  return getHero(state.heroId)?.leads || [];
});

const leadLines = computed(() =>
  ["p1", "p2"]
    .map((player) => {
      const state = game.players[player];
      const data = state ? getHero(state.heroId) : null;
      const lead = data?.leads?.find((item) => item.name === state.lead);
      return lead ? { player, name: lead.name, image: lead.image } : null;
    })
    .filter(Boolean),
);

const kidPickOptions = computed(() => {
  const seat = kidPickTurn.value;
  const state = seat ? game.players[seat] : null;
  if (!state) return [];
  const data = getHero(state.heroId);
  const roster = (state.roster || []).map(getCard).filter(Boolean);
  return (data?.sidekick?.choices || []).map((choice) => {
    const groups = new Map();
    for (const card of roster) {
      if (card.member !== choice.name || card.heroId !== state.heroId) continue;
      const entry = groups.get(card.key);
      if (entry) entry.count += 1;
      else groups.set(card.key, { card, count: 1 });
    }
    return {
      name: choice.name,
      image: choice.image,
      hp: data.sidekick.hp,
      attack: data.sidekick.attack,
      cards: [...groups.values()],
    };
  });
});

const mulliganTurn = computed(() => {
  const state = game.mulligan;
  if (game.phase !== "mulligan" || !state || state.reveal) return null;
  if (solo.value) return state.decided[meSeat.value] ? null : meSeat.value;
  return players.find((player) => !state.decided[player]) ?? null;
});

const decideMulligan = (redraw) => chooseMulligan(redraw, viewer.value);

const passTarget = computed(
  () => mulliganTurn.value ?? game.prompt?.player ?? game.turn,
);

const needsPass = computed(() => {
  if (solo.value) return false;
  if (game.phase === "mulligan") {
    return mulliganTurn.value !== null && mulliganTurn.value !== game.viewer;
  }
  if (game.phase !== "play") return false;
  const owner = game.prompt ? game.prompt.player : game.turn;
  return owner !== null && owner !== game.viewer;
});

const viewer = computed(() => (solo.value ? meSeat.value : game.viewer));

const handCards = computed(() =>
  game.players[viewer.value]
    ? game.players[viewer.value].hand.map(getCard).filter(Boolean)
    : [],
);

const suitCards = computed(() =>
  game.players[viewer.value]?.suit &&
  heroOf(viewer.value).id === "black-panther"
    ? game.players[viewer.value].suit.map(getCard).filter(Boolean)
    : [],
);

const promptCards = computed(() =>
  blockingPrompt.value?.kind === "cards"
    ? blockingPrompt.value.options.map(getCard)
    : [],
);

const hubHandCards = computed(() => {
  const prompt = handPrompt.value;
  if (!prompt) return [];
  const options = prompt.options || [];
  const hand = game.players[prompt.player]?.hand || [];
  return [...new Set([...hand, ...options])]
    .map((id) => ({ card: getCard(id), active: options.includes(id) }))
    .filter((item) => item.card);
});

const showCombat = computed(
  () =>
    Boolean(game.combat) &&
    blockingPrompt.value?.kind !== "info" &&
    game.prompt?.kind !== "space",
);

const blockPreview = computed(() =>
  handPrompt.value &&
  game.combat?.defense === "pending" &&
  handPrompt.value.player === game.combat.defender
    ? selection.value[0] || null
    : null,
);

const defenseSkip = computed(() => {
  const prompt = handPrompt.value;
  if (
    !prompt ||
    !game.combat ||
    game.combat.defense !== "pending" ||
    prompt.player !== game.combat.defender
  ) {
    return null;
  }
  return {
    text: selection.value.length ? t("gameConfirm") : t(prompt.skip),
    disabled: selection.value.length < prompt.min,
  };
});

const EFFECT_MIN_MS = 2200;
const EFFECT_BOT_MS = 3200;
const EFFECT_HIDE_MS = 4500;
const floatHidden = ref(false);

watch(
  () => game.prompt,
  () => {
    floatHidden.value = false;
  },
);
const effectShown = ref(null);
const effectHidden = ref(false);
const modalHidden = ref(false);
const coachHidden = ref(false);
const coachOpen = computed(
  () => props.coach && Boolean(botCoach.ask) && !coachHidden.value,
);
watch(
  () => botCoach.ask,
  () => {
    coachHidden.value = false;
  },
);
const coachInModal = computed(() => coachOpen.value && hubShown.value);
const coachDocked = computed(
  () => coachOpen.value && !hubShown.value && game.phase !== "mulligan",
);
function hideModal() {
  if (coachOpen.value) coachHidden.value = true;
  if (hubShown.value) hubHidden.value = true;
  else modalHidden.value = true;
}
function showModal() {
  coachHidden.value = false;
  hubHidden.value = false;
  modalHidden.value = false;
}
watch(blockingPrompt, () => {
  modalHidden.value = false;
});
let effectQueue = [];
let effectSeen = game.announces.reduce(
  (max, item) => Math.max(max, item.id),
  0,
);
let effectShownAt = 0;
let effectPinned = false;
let effectDismissed = null;
let schemePinned = false;
let effectPump = null;
let effectHide = null;
const paced = computed(() => Boolean(game.bot) && !online.value);

const effectEntry = computed(
  () => game.announces.find((item) => item.id === effectShown.value) || null,
);

const effectPromptRaw = computed(() => {
  const note = game.announce;
  if (!note || !note.open || !game.prompt) return null;
  const prompt = game.prompt;
  if (!["confirm", "choice", "cards"].includes(prompt.kind)) return null;
  if (prompt.kind === "cards" && mine(prompt) && handPrompt.value) return null;
  const hidden = prompt.secret && !mine(prompt);
  return {
    ...prompt,
    ...(hidden ? { options: [], choices: [], shown: undefined } : {}),
    title: promptTitle(prompt),
  };
});

const effectPrompt = computed(() =>
  effectHold.value ? null : effectPromptRaw.value,
);

const effectDialogPrompt = computed(() =>
  effectEntry.value && effectEntry.value.id === game.announce?.id
    ? effectPrompt.value
    : null,
);

const effectBlocking = computed(
  () =>
    Boolean(effectPrompt.value) &&
    effectEntry.value !== null &&
    effectEntry.value.id === game.announce?.id &&
    !(online.value === false && needsPass.value),
);

const effectVisible = computed(() => {
  if (!effectEntry.value || effectHidden.value || needsPass.value) return false;
  if (spacePrompt.value) return false;
  if (effectBlocking.value) return true;
  if (handPrompt.value || placingKid.value) return false;
  if (modalPrompt.value && !modalHidden.value) return false;
  return true;
});

const effectMine = computed(
  () => Boolean(effectPrompt.value) && mine(effectPrompt.value),
);

const effectCards = computed(() =>
  effectPrompt.value && effectMine.value && effectPrompt.value.kind === "cards"
    ? (effectPrompt.value.shown || effectPrompt.value.options)
        .map(getCard)
        .filter(Boolean)
    : [],
);

const effectLines = computed(() =>
  (effectEntry.value?.lines || []).map((line) => ({
    text: formatLog(line),
    card: line.params?.cardId ? getCard(line.params.cardId) : null,
  })),
);

const effectPicks = computed(() =>
  (effectEntry.value?.picks || []).map(pickText),
);

function showEffect(id, pinned) {
  effectShown.value = id;
  effectHidden.value = false;
  effectShownAt = Date.now();
  effectPinned = pinned;
  clearTimeout(effectHide);
  if (!pinned) {
    effectHide = setTimeout(() => (effectShown.value = null), EFFECT_HIDE_MS);
  }
}

function setHold(value) {
  effectHold.value = value;
  botPace.hold = value;
}

const botNote = (id) =>
  game.announces.find((item) => item.id === id)?.player === game.bot;
const noteMs = (id) => (botNote(id) ? EFFECT_BOT_MS : EFFECT_MIN_MS);

const holdsScheme = (note) =>
  Boolean(
    note &&
    note.open &&
    note.kind === "scheme" &&
    note.player !== viewer.value &&
    note.id !== effectDismissed &&
    game.prompt,
  );

function pumpPaced() {
  const note = game.announce;
  const pinNow = Boolean(
    (note && note.open && effectPromptRaw.value) || holdsScheme(note),
  );
  const wait = effectShown.value
    ? effectShownAt + noteMs(effectShown.value) - Date.now()
    : 0;
  if (wait > 0 && (effectQueue.length || botNote(effectShown.value))) {
    setHold(true);
    effectPump = setTimeout(pumpEffects, wait);
    return;
  }
  if (effectQueue.length) {
    const id = effectQueue.shift();
    showEffect(id, pinNow && id === note.id);
    if (effectQueue.length || botNote(id)) {
      setHold(true);
      effectPump = setTimeout(pumpEffects, noteMs(id));
      return;
    }
  }
  setHold(false);
  if (pinNow) {
    if (effectShown.value !== note.id) showEffect(note.id, true);
    else {
      clearTimeout(effectHide);
      effectPinned = true;
    }
    return;
  }
  if (effectPinned && effectShown.value) {
    effectPinned = false;
    effectHide = setTimeout(() => (effectShown.value = null), EFFECT_HIDE_MS);
  }
}

function pumpEffects() {
  clearTimeout(effectPump);
  if (paced.value) return pumpPaced();
  setHold(false);
  const note = game.announce;
  if (schemePinned && !holdsScheme(note)) {
    schemePinned = false;
    if (effectShown.value) {
      clearTimeout(effectHide);
      effectHide = setTimeout(() => (effectShown.value = null), EFFECT_HIDE_MS);
    }
  }
  if ((note && note.open && effectPrompt.value) || holdsScheme(note)) {
    schemePinned = holdsScheme(note);
    effectQueue = effectQueue.filter((id) => id > note.id);
    showEffect(note.id, true);
    return;
  }
  if (!effectQueue.length) return;
  const wait = effectShownAt + EFFECT_MIN_MS - Date.now();
  if (effectShown.value && wait > 0) {
    effectPump = setTimeout(pumpEffects, wait);
    return;
  }
  showEffect(effectQueue.shift(), false);
  if (effectQueue.length) effectPump = setTimeout(pumpEffects, EFFECT_MIN_MS);
}

watch(
  () => game.announces.map((item) => item.id).join(","),
  () => {
    for (const item of game.announces) {
      if (item.id > effectSeen) {
        effectSeen = item.id;
        effectQueue.push(item.id);
      }
    }
    pumpEffects();
  },
);

watch(
  () => [game.prompt, game.announce?.open],
  () => pumpEffects(),
);

watch(
  () => game.phase,
  () => {
    effectShown.value = null;
    effectQueue = [];
    effectPinned = false;
    clearTimeout(effectPump);
    setHold(false);
    effectSeen = game.announces.reduce(
      (max, item) => Math.max(max, item.id),
      0,
    );
  },
);

function onEffectClose() {
  if (effectBlocking.value) effectHidden.value = true;
  else {
    effectDismissed = effectShown.value;
    effectShown.value = null;
    pumpEffects();
  }
}

onBeforeUnmount(() => {
  clearTimeout(effectPump);
  clearTimeout(effectHide);
  setHold(false);
});

// Перегляд скиду (свого і суперника): скид відкритий для обох.
const discardView = ref(null);
const discardOrdered = ref(false);
const discardCards = computed(() =>
  discardView.value
    ? [...game.players[discardView.value].discard]
        .reverse()
        .map((id) => getCard(id))
        .filter(Boolean)
    : [],
);
const discardCount = computed(() => discardCards.value.length);

// Однакові карти складаємо стопкою: одразу видно, скільки копій уже в скиді.
const discardGroups = computed(() => {
  const groups = new Map();
  for (const card of discardCards.value) {
    const key = `${card.heroId}:${card.key}`;
    if (!groups.has(key)) groups.set(key, { key, cards: [] });
    groups.get(key).cards.push(card);
  }
  return [...groups.values()].sort((a, b) => b.cards.length - a.cards.length);
});

const deckView = ref(null);
const deckGroups = computed(() => {
  if (!deckView.value) return [];
  const state = game.players[deckView.value];
  const spent = new Map();
  for (const id of state.discard || []) spent.set(id, (spent.get(id) || 0) + 1);
  for (const seat of ["p1", "p2"]) {
    if (seat === deckView.value) continue;
    for (const id of game.players[seat].suit || []) {
      if ((state.roster || []).includes(id)) {
        spent.set(id, (spent.get(id) || 0) + 1);
      }
    }
  }
  const groups = new Map();
  for (const id of state.roster || []) {
    const card = getCard(id);
    if (!card) continue;
    const left = spent.get(id) || 0;
    if (left > 0) spent.set(id, left - 1);
    const key = `${card.heroId}:${card.key}`;
    if (!groups.has(key)) groups.set(key, { key, cards: [] });
    groups.get(key).cards.push({ card, gone: left > 0 });
  }
  for (const group of groups.values()) {
    group.cards.sort((a, b) => Number(b.gone) - Number(a.gone));
  }
  return [...groups.values()].sort((a, b) =>
    a.cards[0].card.name.localeCompare(b.cards[0].card.name),
  );
});
const deckTotal = computed(() =>
  deckGroups.value.reduce((n, group) => n + group.cards.length, 0),
);

const suitView = ref(null);
const suitGroups = computed(() => {
  const groups = new Map();
  const ids = suitView.value ? game.players[suitView.value].suit || [] : [];
  for (const card of ids.map((id) => getCard(id)).filter(Boolean)) {
    const key = `${card.heroId}:${card.key}`;
    if (!groups.has(key)) groups.set(key, { key, cards: [] });
    groups.get(key).cards.push(card);
  }
  return [...groups.values()];
});

watch(
  () => game.phase,
  () => {
    discardView.value = null;
    deckView.value = null;
    suitView.value = null;
  },
);

function pickText(pick) {
  const label = t(pick.key);
  return typeof pick.yes === "boolean"
    ? `${label} — ${t(pick.yes ? "gameYes" : "gameNo")}`
    : label;
}

watch(
  () => game.prompt,
  () => {
    selection.value = [];
    boostOpen.value = false;
  },
);

function promptTitle(prompt) {
  const base = t(prompt.title, prompt.params || {});
  const title = prompt.left ? `${base} (${prompt.left})` : base;
  return prompt.player ? `${playerLabel(prompt.player)}: ${title}` : title;
}

const boostPrompt = { title: "promptBoostMove", player: null };

const boostCards = computed(() =>
  spacePrompt.value?.boostOptions
    ? spacePrompt.value.boostOptions.map(getCard).filter(Boolean)
    : [],
);

function onBoost(cardId) {
  boostOpen.value = false;
  answerPrompt({ boost: cardId });
}

function toggleSelection(cardId) {
  const prompt = blockingPrompt.value;
  if (!prompt) return;
  const index = selection.value.indexOf(cardId);
  if (index === -1 && prompt.options && !prompt.options.includes(cardId))
    return;
  if (index !== -1) {
    selection.value.splice(index, 1);
  } else if (prompt.max === 1) {
    selection.value = [cardId];
  } else if (selection.value.length < prompt.max) {
    selection.value.push(cardId);
  }
}

const orderHintKey = (prompt) =>
  prompt.ordered === "bottom" ? "gameOrderBottomHint" : "gameOrderTopHint";

function orderOf(cardId) {
  if (!blockingPrompt.value?.ordered) return 0;
  return selection.value.indexOf(cardId) + 1;
}

function confirmCards() {
  answerPrompt([...selection.value]);
}

const missionRejected = computed(() =>
  (blockingPrompt.value?.missionReveal?.rejected || [])
    .map(getCard)
    .filter(Boolean),
);

const missionFound = computed(() =>
  blockingPrompt.value?.missionReveal?.found
    ? getCard(blockingPrompt.value.missionReveal.found)
    : null,
);

const mistsRejected = computed(() =>
  (blockingPrompt.value?.mists?.rejected || []).map(getCard).filter(Boolean),
);

const mistsFound = computed(() =>
  blockingPrompt.value?.mists?.found
    ? getCard(blockingPrompt.value.mists.found)
    : null,
);

const hubInfo = computed(() => {
  const prompt = blockingPrompt.value;
  return prompt && prompt.kind === "info" && prompt.combat
    ? prompt.combat
    : null;
});

const lastReveal = ref(null);
watch(hubInfo, (combat) => {
  if (combat && !combat.preview) lastReveal.value = combat;
});
watch(
  () => game.combat,
  (combat) => {
    if (!combat) lastReveal.value = null;
  },
);

const viewCombat = computed(
  () =>
    hubInfo.value || (game.combat && lastReveal.value) || game.combat || null,
);

const combatFx = ref(null);
watch(
  () => game.combat?.fxFrom,
  (value) => {
    if (value !== undefined && value !== null) combatFx.value = value;
  },
  { immediate: true },
);
const STEP_PHASES = [
  { phase: "immediate", title: "combatStepImmediate", kinds: ["immediate"] },
  {
    phase: "during",
    title: "combatStepDuring",
    kinds: ["during", "boosted"],
  },
  { phase: "result", title: "combatStepResult", kinds: [] },
  { phase: "after", title: "combatStepAfter", kinds: ["after"] },
];
const STAGE_OF = {
  immediate: "immediate",
  boost: "during",
  reveal: "result",
  after: "after",
};
const combatStepsAll = computed(() => {
  const from = combatFx.value;
  if (from === null) return [];
  const entries = game.announces.filter((item) => item.id > from);
  const end = entries.findIndex(
    (item) => !STEP_PHASES.some((step) => step.kinds.includes(item.kind)),
  );
  const mine = end === -1 ? entries : entries.slice(0, end);
  return STEP_PHASES.map((step) => ({
    phase: step.phase,
    title: step.title,
    items: mine
      .filter((item) => step.kinds.includes(item.kind))
      .map((item) => ({
        id: item.id,
        player: item.player,
        label: playerLabel(item.player),
        card: getCard(item.cardId),
        lines: [
          ...(item.picks || []).map((text) => ({ text, card: null })),
          ...(item.lines || []).map((line) => ({
            text: formatLog(line),
            card: line.params?.cardId ? getCard(line.params.cardId) : null,
          })),
        ],
      })),
  }));
});
const combatSteps = computed(() =>
  combatStepsAll.value.filter((step) => step.items.length),
);
const hubHidden = ref(false);
watch([blockingPrompt, () => game.announce?.id], () => {
  hubHidden.value = false;
});

const hubOpen = computed(
  () =>
    game.phase === "play" &&
    Boolean(viewCombat.value) &&
    !needsPass.value &&
    !spacePrompt.value &&
    !placingKid.value,
);

const hubShown = computed(() => hubOpen.value && !hubHidden.value);

watch(hubShown, (shown) => {
  if (shown) effectHidden.value = false;
});

function eventItem(item) {
  const kidName = heroOf(item.player)?.sidekick?.name;
  const who =
    playerLabel(item.player) +
    (item.fighter && item.fighter !== "hero" && kidName ? ` (${kidName})` : "");
  const base = { id: item.id, type: item.type, player: item.player };
  if (item.type === "damage") {
    return {
      ...base,
      text: t(item.src ? "fxDamageSrc" : "fxDamage")
        .replace("{player}", who)
        .replace("{n}", item.n)
        .replace("{card}", item.src || ""),
    };
  }
  if (item.type === "heal") {
    return {
      ...base,
      text: t("fxHeal").replace("{player}", who).replace("{n}", item.n),
    };
  }
  if (item.type === "draw") {
    return {
      ...base,
      text: t("fxDraw").replace("{player}", who).replace("{n}", item.n),
    };
  }
  if (item.type === "die") {
    return {
      ...base,
      text: formatLog({
        key: "logDoomRoll",
        params: { player: item.player, n: item.n || "X" },
      }),
    };
  }
  const card = getCard(item.cardId);
  if (!card) return null;
  const text = item.key
    ? formatLog({ key: item.key, params: item.params || {} })
    : t("fxDiscard").replace("{player}", who).replace("{card}", card.name);
  return { ...base, text, card };
}

const combatEvents = computed(() => {
  const from = combatFx.value;
  if (from === null) return [];
  return game.fx
    .filter(
      (item) =>
        item.combat &&
        item.id > from &&
        (!item.note || ["card", "discard", "die"].includes(item.type)),
    )
    .map(eventItem)
    .filter(Boolean);
});
const combatEventCards = computed(() =>
  combatEvents.value.filter((item) => item.card),
);
const combatEventLines = computed(() =>
  combatEvents.value.filter((item) => !item.card),
);

const dieQueue = ref([]);
const dieNow = computed(() => dieQueue.value[0] || null);
let lastDie = Math.max(0, ...game.fx.map((item) => item.id));

function nextDie() {
  dieQueue.value = dieQueue.value.slice(1);
}

watch(
  () => game.fx[game.fx.length - 1]?.id ?? 0,
  () => {
    const fresh = game.fx.filter(
      (item) => item.type === "die" && item.id > lastDie,
    );
    lastDie = Math.max(0, ...game.fx.map((item) => item.id));
    if (fresh.length) dieQueue.value = [...dieQueue.value, ...fresh];
  },
);

const { sceneEvent, sceneNow, sceneFlying } = useBoardScenes(() => game.fx);

watch(sceneNow, (event) => {
  if (event) nextTick(() => showBoard(0.7));
});

watch(
  () => Boolean(dieNow.value || sceneNow.value),
  (rolling) => {
    botPace.die = rolling;
  },
);

watch(
  () => game.phase,
  () => {
    lastDie = Math.max(0, ...game.fx.map((item) => item.id));
    if (game.phase !== "over") dieQueue.value = [];
  },
);

onBeforeUnmount(() => {
  botPace.die = false;
});

const eventGroup = ref(null);
let eventQueue = [];
let eventTimer = null;
let lastFx = Math.max(0, ...game.fx.map((item) => item.id));
const EVENT_MAX = 8;

const eventCovered = computed(
  () => effectVisible.value || hubShown.value || needsPass.value,
);
const eventCards = computed(() =>
  (eventGroup.value?.items || []).filter((item) => item.card),
);
const eventLines = computed(() =>
  (eventGroup.value?.items || []).filter((item) => !item.card),
);

const eventMs = (group) =>
  Math.min(9000, 3600 + 1200 * group.items.filter((item) => item.card).length);

function armEvent() {
  clearTimeout(eventTimer);
  eventTimer = setTimeout(closeEvent, eventMs(eventGroup.value));
}

function pumpEvents() {
  if (eventGroup.value || eventCovered.value || !eventQueue.length) return;
  eventGroup.value = eventQueue.shift();
  armEvent();
}

function closeEvent() {
  clearTimeout(eventTimer);
  eventGroup.value = null;
  pumpEvents();
}

function pushEvents(player, items) {
  const shown = eventGroup.value;
  const last = eventQueue[eventQueue.length - 1];
  const target =
    last ||
    (shown && !eventCovered.value && shown.player === player ? shown : null);
  if (target && target.player === player && target.items.length < EVENT_MAX) {
    target.items = [...target.items, ...items].slice(-EVENT_MAX);
    if (target === shown) armEvent();
    return;
  }
  eventQueue.push({
    id: items[0].id,
    player,
    label: playerLabel(player),
    items,
  });
  pumpEvents();
}

watch(
  () => game.fx.map((item) => item.id).join(","),
  () => {
    const fresh = game.fx.filter((item) => item.id > lastFx);
    lastFx = Math.max(lastFx, ...game.fx.map((item) => item.id));
    const byPlayer = new Map();
    for (const item of fresh) {
      if (item.combat || item.note) continue;
      if (item.type === "draw" && item.player === viewer.value) continue;
      const entry = eventItem(item);
      if (!entry) continue;
      const owner = game.turn;
      if (!byPlayer.has(owner)) byPlayer.set(owner, []);
      byPlayer.get(owner).push(entry);
    }
    for (const [player, items] of byPlayer) pushEvents(player, items);
  },
);

watch(eventCovered, () => pumpEvents());

watch(
  () => game.phase,
  () => {
    lastFx = Math.max(0, ...game.fx.map((item) => item.id));
    eventQueue = [];
    clearTimeout(eventTimer);
    eventGroup.value = null;
  },
);

onBeforeUnmount(() => clearTimeout(eventTimer));

const hubSides = computed(() => {
  const combat = viewCombat.value;
  if (!combat) return [];
  const seat = viewer.value;
  const known = Boolean(combat.values) && !combat.preview;
  const live = combat === game.combat;
  return [seat, opponentOf(seat)].map((player) => {
    const preview =
      live &&
      player === seat &&
      player === combat.defender &&
      combat.defense === "pending"
        ? blockPreview.value
        : null;
    const cardId = live
      ? combat.revealed?.[player] ||
        combat.shown?.[player] ||
        (player === seat ? combat.cardIds?.[player] : null) ||
        preview
      : combat.cardIds?.[player];
    const hidden =
      live &&
      !cardId &&
      (player === combat.attacker || Boolean(combat.cardIds?.[player]));
    const boostIds = known
      ? combat.boostCardLists?.[player] ||
        (combat.boostCardIds?.[player] ? [combat.boostCardIds[player]] : [])
      : [];
    const fighter = combat.fighters?.[player];
    const kid = game.players[player]?.sidekicks?.find((k) => k.id === fighter);
    const extras = known ? (combat.extras?.[player] ?? []) : [];
    return {
      player,
      label: solo.value
        ? t(player === seat ? "gameYouLabel" : "gameOpponentLabel")
        : playerLabel(player),
      roleKey: combat.attacker === player ? "gameAttacker" : "gameDefender",
      card: cardId ? getCard(cardId) : null,
      preview: Boolean(preview && !combat.cardIds?.[player]),
      cover: hidden
        ? coverImage(combat.covers?.[player] || game.players[player].heroId)
        : null,
      choosing:
        player === combat.defender && combat.defense === "pending" && live,
      known,
      boostCards: boostIds.map(getCard).filter(Boolean),
      fighterName:
        fighter && fighter !== "hero"
          ? (kid?.name ?? heroOf(player).sidekick?.name)
          : null,
      fighterImage:
        fighter && fighter !== "hero"
          ? (kid?.image ??
            heroOf(player).sidekick?.image ??
            heroOf(player).image)
          : (game.players[player].skin ?? heroOf(player).image),
      base: combat.base?.[player] ?? 0,
      boost: combat.boosts?.[player] ?? 0,
      tokenName: combat.tokenBoost?.[player] ?? null,
      extras,
      bonusCards: [
        ...new Set(
          extras
            .map((extra) => extra.cardId)
            .filter((id) => id && id !== combat.cardIds?.[player]),
        ),
      ]
        .map(getCard)
        .filter(Boolean),
      terrain: combat.attacker === player ? (combat.terrain ?? 0) : 0,
      total: combat.values?.[player] ?? 0,
      live:
        !known && live && cardId && !preview
          ? (liveValue(player, cardId) ??
            (combat.cardIds?.[player] === cardId || combat.shown?.[player]
              ? previewValue(player, cardId)
              : null))
          : null,
    };
  });
});

const hubWait = computed(() => {
  const combat = game.combat;
  if (!combat) return "";
  if (combat.stage === "defense") {
    return t("combatStageDefense").replace(
      "{player}",
      playerLabel(combat.defender),
    );
  }
  const keys = {
    immediate: "combatStageImmediate",
    boost: "combatStageBoost",
    reveal: "combatStageReveal",
    after: "combatStageAfter",
  };
  return keys[combat.stage] ? t(keys[combat.stage]) : "";
});

const liveStageId = computed(() =>
  hubShown.value && effectVisible.value && effectEntry.value
    ? effectEntry.value.id
    : null,
);
const hubStage = computed(() => {
  const combat = viewCombat.value;
  if (!combat || combat.preview) return null;
  const entry = liveStageId.value !== null ? effectEntry.value : null;
  const live = entry
    ? STEP_PHASES.find((step) => step.kinds.includes(entry.kind))
    : null;
  if (live) return live.phase;
  if (hubInfo.value) return "result";
  return STAGE_OF[game.combat?.stage] || null;
});
const hubStages = computed(() => {
  const current = STEP_PHASES.findIndex(
    (step) => step.phase === hubStage.value,
  );
  const known = Boolean(hubSides.value[0]?.known);
  return STEP_PHASES.map((step, index) => ({
    ...step,
    index,
    done: current !== -1 && index < current,
    has:
      step.phase === "result"
        ? known || current >= index
        : combatStepsAll.value[index]?.items.length > 0,
  })).filter((step) => step.has || step.phase === hubStage.value);
});
const viewStage = ref(null);
watch(hubStage, () => {
  viewStage.value = null;
});
const shownStage = computed(() => viewStage.value || hubStage.value);
const stageNow = computed(() => {
  const phase = shownStage.value;
  if (!phase) return null;
  const step = combatStepsAll.value.find((item) => item.phase === phase);
  const items = (step?.items || []).filter(
    (item) => phase !== hubStage.value || item.id !== liveStageId.value,
  );
  const events = phase === "result" && combatEvents.value.length > 0;
  return items.length || events ? { items, events } : null;
});
const fxHistoryOpen = ref(false);
watch(combatFx, () => {
  fxHistoryOpen.value = false;
});
const fxHistoryCount = computed(
  () =>
    combatSteps.value.reduce((sum, step) => sum + step.items.length, 0) +
    combatEvents.value.length,
);

function extraLabel(extra) {
  if (extra.name) return extra.name;
  if (extra.cardId) return getCard(extra.cardId)?.name ?? t("gameBonusPlain");
  return t(extra.key);
}

function formatLog(entry) {
  let text = t(entry.key);
  for (const [name, value] of Object.entries(entry.params)) {
    let shown = value;
    if (["player", "attacker", "defender"].includes(name)) {
      shown = playerLabel(value);
    }
    if (name === "token") shown = t("token_" + value);
    if (name === "gadget") {
      shown = t(value === "tonic" ? "gadgetTonic" : "gadgetHypnoray");
    }
    text = text.replace(`{${name}}`, shown);
  }
  return text;
}

const findDeck = (id) => allDecks.value.find((deck) => deck.id === id);
const gadgetView = ref(null);
const abilityView = ref(null);
const IDENTITY_ORDER = ["moon", "khonshu", "mr"];
const IDENTITY_NAMES = {
  moon: "Moon Knight",
  khonshu: "Khonshu",
  mr: "Mr. Knight",
};
const IDENTITY_IMAGES = {
  moon: "images/identity/moon_knight.webp",
  khonshu: "images/identity/khonshu.webp",
  mr: "images/identity/mr_knight.webp",
};
const identityBonus = (value) =>
  t(
    value === "moon"
      ? "identityMoonBonus"
      : value === "khonshu"
        ? "identityKhonshuBonus"
        : "identityMrBonus",
  );
const HELLBOY_FORMS = {
  detective: "images/tokens/hellboy_detective.webp",
  anung: "images/tokens/hellboy_anung.webp",
};
const hellboyForm = (player) =>
  destinyCount(player) >= 6 ? "anung" : "detective";
const hammerCount = (player) =>
  (game.players[player]?.discard || []).filter((id) =>
    getCard(id)?.key?.endsWith("pound-hammer"),
  ).length;
const shadowsPlaced = (player) =>
  (game.shadows || []).filter((item) => item.owner === player).length;
const gadgetImage = (value) =>
  HELLBOY_FORMS[value]
    ? HELLBOY_FORMS[value]
    : IDENTITY_IMAGES[value]
      ? IDENTITY_IMAGES[value]
      : value === "big"
        ? "images/tokens/alice_big.webp"
        : value === "small"
          ? "images/tokens/alice_small.webp"
          : value === "tonic"
            ? "images/tokens/tonic.webp"
            : "images/tokens/hypnoblaster.webp";
const gadgetName = (value) =>
  HELLBOY_FORMS[value]
    ? t(value === "anung" ? "gameFormAnung" : "gameFormDetective")
    : IDENTITY_NAMES[value]
      ? IDENTITY_NAMES[value]
      : value === "big"
        ? t("gameSizeBig")
        : value === "small"
          ? t("gameSizeSmall")
          : t(value === "tonic" ? "gadgetTonic" : "gadgetHypnoray");
const opponentOf = (player) => (player === "p1" ? "p2" : "p1");

const takenBy = (player, deck) =>
  online.value && game.lobby[opponentOf(player)]?.heroId === deck.heroId;

function ensureUnique(keep) {
  if (online.value) return;
  const other = opponentOf(keep);
  const mine = findDeck(selected.value[keep]);
  const theirs = findDeck(selected.value[other]);
  if (mine && theirs && mine.heroId === theirs.heroId) {
    const alt = decksFor(other).find((deck) => deck.heroId !== mine.heroId);
    if (alt) selected.value[other] = alt.id;
  }
}

function pickDeck(player, deck) {
  if (takenBy(player, deck)) return;
  selected.value[player] = deck.id;
  ensureUnique(player);
}

watch(
  deckSource,
  () => {
    for (const player of players) {
      const list = decksFor(player);
      if (list.some((deck) => deck.id === selected.value[player])) continue;
      const rival = findDeck(selected.value[opponentOf(player)]);
      const next = list.find(
        (deck) => online.value || !rival || deck.heroId !== rival.heroId,
      );
      selected.value[player] = next ? next.id : null;
    }
  },
  { deep: true },
);

const currentDeck = computed(() => {
  const deck = findDeck(selected.value[mySeat.value]);
  return deck && !takenBy(mySeat.value, deck) ? deck : null;
});

const canEditSeat = (player) => (online.value ? player === mySeat.value : true);

const slotDeck = (player) => {
  if (online.value && player !== mySeat.value) {
    const lobby = game.lobby[player];
    return lobby ? { ...lobby, cardIds: lobby.cardIds || [] } : null;
  }
  return findDeck(selected.value[player]) || null;
};

const rivalHero = (player) => slotDeck(opponentOf(player))?.heroId || null;

function choosePick(player, deck) {
  if (takenBy(player, deck)) return;
  pickDeck(player, deck);
  if (!online.value && player === "p1" && !pickTouched.value) {
    pickTouched.value = true;
    pickFor.value = "p2";
  }
}

function randomDeck(player) {
  const rival = rivalHero(player);
  const pool = decksFor(player).filter(
    (deck) => deck.heroId !== rival && !takenBy(player, deck),
  );
  if (!pool.length) return;
  pickFor.value = player;
  pickDeck(player, pool[Math.floor(Math.random() * pool.length)]);
}

function randomMap() {
  if (!canPickMap.value) return;
  setMap(maps[Math.floor(Math.random() * maps.length)].id);
}

watch(
  () => [online.value, mySeat.value],
  ([isOnline, seat]) => {
    if (isOnline && seat) pickFor.value = seat;
  },
  { immediate: true },
);

function onStart() {
  const deckA = findDeck(selected.value.p1);
  const deckB = findDeck(selected.value.p2);
  if (!deckA || !deckB || deckA.heroId === deckB.heroId) return;
  startLocalToss(deckA, deckB);
}

function onChooseDeck() {
  const deck = allDecks.value.find(
    (item) => item.id === selected.value[mySeat.value],
  );
  if (deck && !takenBy(mySeat.value, deck)) chooseDeck(deck);
}

const playerTag = (player) =>
  playerLabel(player) +
  (online.value && mySeat.value === player ? ` · ${t("packYou")}` : "") +
  (game.bot === player ? ` · ${t("gameBotLabel")}` : "");

function onSurrender() {
  surrenderOpen.value = false;
  boostOpen.value = false;
  selection.value = [];
  if (game.match?.ranked) concede(viewer.value);
  else surrender(viewer.value);
}

function onNewGame() {
  resetGame();
}

const resultOpen = ref(false);
let resultTimer = null;

const scopeKey = computed(() => {
  if (!solo.value || !game.players?.p1 || !game.players?.p2) return "";
  const me = game.players[meSeat.value];
  return [
    meSeat.value,
    game.players.p1.heroId,
    game.players.p2.heroId,
    online.value && netState.foe ? netState.foe.id : "",
    game.match?.id || "",
  ].join("|");
});

let myCards = new Set();
const collectMine = () => {
  const me = game.players?.[meSeat.value];
  if (!me) return;
  for (const id of [...me.deck, ...me.hand, ...me.discard])
    if (id !== "?") myCards.add(id);
};

watch(
  scopeKey,
  (key) => {
    if (!key) {
      setMatchScope(null);
      return;
    }
    myCards = new Set();
    collectMine();
    setMatchScope({
      mine: myCards,
      foeId: online.value && netState.foe ? netState.foe.id : "",
    });
  },
  { immediate: true },
);

watch(() => {
  const me = game.players?.[meSeat.value];
  return me ? [...me.hand, ...me.discard].join(",") : "";
}, collectMine);

onBeforeUnmount(() => setMatchScope(null));

watch(
  () => [
    game.players?.p1?.heroId || "",
    game.players?.p2?.heroId || "",
    lang.value,
    cardLang.value,
  ],
  ([first, second]) => warmUaCards([first, second], lang.value),
  { immediate: true },
);

function logMatch() {
  if (!solo.value || !game.winner) return;
  const me = meSeat.value;
  const foe = me === "p1" ? "p2" : "p1";
  const mine = game.players[me];
  const theirs = game.players[foe];
  if (!mine || !theirs) return;
  if (online.value && netState.foe?.id && game.match?.id)
    reportBpMatch({
      matchId: game.match.id,
      foeId: netState.foe.id,
      hero: mine.heroId,
      foeHero: theirs.heroId,
      map: game.mapId,
      win: game.winner === me,
      turns: game.turnNo || 0,
    });
  recordMatch({
    mode: online.value
      ? "online"
      : deckSource.value[me] === "draft"
        ? "packDraft"
        : "bot",
    win: game.winner === me,
    hero: mine.heroId,
    enemy: theirs.heroId,
    turns: game.turnNo || 0,
    hpLeft: mine.hp > 0 ? mine.hp : 0,
    foeHpLeft: theirs.hp > 0 ? theirs.hp : 0,
    map: game.mapId,
    first: game.first === me,
    foeId: online.value && netState.foe ? netState.foe.id : "",
    foeNick: online.value && netState.foe ? netState.foe.nick : "",
    foeRating: online.value && netState.foe ? netState.foe : null,
    ranked: online.value && Boolean(game.match?.ranked),
    matchId: game.match?.id || "",
    myNick: myProfile.nick || "",
    dealt: game.tally?.[me]?.dealt || 0,
    healed: game.tally?.[me]?.healed || 0,
    taken: game.tally?.[foe]?.dealt || 0,
  });
}

watch(
  () => game.phase,
  (phase, prev) => {
    clearTimeout(resultTimer);
    if (phase === "over") {
      if (prev && prev !== "over") logMatch();
      resultTimer = setTimeout(() => {
        resultOpen.value = true;
      }, 900);
    } else {
      resultOpen.value = false;
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => clearTimeout(resultTimer));

const resultMode = computed(() => {
  if (!solo.value) return "win";
  return game.winner === meSeat.value ? "win" : "lose";
});

const resultTitle = computed(() => {
  if (!solo.value) return t("gameVictory");
  return t(game.winner === meSeat.value ? "gameVictory" : "gameDefeat");
});

const resultKicker = computed(() =>
  solo.value ? "" : playerLabel(game.winner),
);

const resultSubtitle = computed(() =>
  t("gameResultSub")
    .replace("{hero}", heroOf(game.winner).name)
    .replace("{n}", game.turnNo),
);

const rematch = reactive({ me: false, foe: false });
const rankedOver = computed(
  () =>
    online.value &&
    game.phase === "over" &&
    Boolean(game.match?.ranked) &&
    Boolean(netState.role),
);
const rematchLeft = computed(() => {
  const foe = rivalInfo.value?.id;
  if (!foe) return 0;
  let used = rankedTodayWith(matchStats.history, foe);
  const id = game.match?.id;
  if (id && !matchStats.history.some((row) => row.matchId === id)) used += 1;
  return Math.max(0, DAILY_PAIR_LIMIT - used);
});

const tryRematch = () => {
  if (!rematch.me || !rematch.foe || netState.role !== "host") return;
  rematch.me = false;
  rematch.foe = false;
  resultOpen.value = false;
  resetGame();
};

const offRematch = onOnline("rematch", (want) => {
  rematch.foe = Boolean(want);
  tryRematch();
});
onBeforeUnmount(offRematch);

watch(
  () => game.phase,
  (phase) => {
    if (phase === "over") return;
    rematch.me = false;
    rematch.foe = false;
  },
);

function askRematch() {
  rematch.me = true;
  sendOnline("rematch", true);
  tryRematch();
}

function goTables() {
  resultOpen.value = false;
  if (netState.role) leaveRoom();
  resetGame();
}

const rematchHint = computed(() =>
  rankedOver.value && rematch.foe && !rematch.me ? t("gameRematchAsked") : "",
);

const resultExtraLabel = computed(() =>
  rankedOver.value && rematchLeft.value > 0 ? t("gameToTables") : "",
);

const resultActionLabel = computed(() => {
  if (props.resultLabel) return props.resultLabel;
  if (rankedOver.value) {
    if (!rematchLeft.value) return t("gameToTables");
    return rematch.me
      ? t("gameRematchWait")
      : t("gameRematch").replace("{n}", rematchLeft.value);
  }
  return isGuest.value ? "" : t("gameNewGame");
});

function onResultAction() {
  if (rankedOver.value) {
    if (!rematchLeft.value) goTables();
    else if (!rematch.me) askRematch();
    return;
  }
  resultOpen.value = false;
  if (props.resultLabel) emit("result-action");
  else onNewGame();
}
</script>

<style scoped>
.game-page {
  padding: 2rem 1rem;
}

.game-banner-result {
  all: unset;
  cursor: pointer;
  text-decoration: underline dotted;
  text-underline-offset: 4px;
}

.game-title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.game-beta {
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(var(--color-info-rgb), 0.15);
  border: 1px solid rgba(var(--color-info-rgb), 0.5);
  color: var(--color-info);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1px;
  text-transform: uppercase;
}

.game-note {
  margin: 8px 0 16px;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid rgba(var(--color-info-rgb), 0.4);
  background: rgba(var(--bg-slate-rgb), 0.8);
  color: var(--text-muted);
  font-size: 12.5px;
}

.game-subtitle {
  margin: 20px 0 12px;
  color: var(--text-white);
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 1px;
  text-transform: uppercase;
}

.game-setup {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: rgba(var(--bg-slate-rgb), 0.8);
  border: 1px solid var(--border-medium);
  border-radius: 12px;
}

.gs {
  gap: 16px;
}

.gs-duel {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: stretch;
  gap: 12px;
}

.gs-vs {
  align-self: center;
  color: var(--text-dim);
  font-size: 22px;
  font-weight: 900;
  letter-spacing: 2px;
}

.gs-slot {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
  padding: 12px;
  border: 2px solid var(--border-light);
  border-radius: 16px;
  background: rgba(var(--bg-dark-rgb), 0.45);
  cursor: pointer;
  transition:
    border-color 0.15s,
    background 0.15s;
}

.gs-slot.is-active {
  border-color: var(--color-proceed);
  background: rgba(var(--color-proceed-rgb), 0.1);
}

.gs-slot.is-locked {
  cursor: default;
}

.gs-slot-img {
  flex: none;
  width: 84px;
  height: 84px;
  border-radius: 14px;
  object-fit: cover;
  object-position: top;
  background: rgba(var(--bg-dark-rgb), 0.6);
}

.gs-slot-empty {
  display: grid;
  place-items: center;
  color: var(--text-dim);
  font-size: 34px;
  font-weight: 900;
}

.gs-slot-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  gap: 2px;
}

.gs-slot-text small {
  color: var(--text-dim);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.gs-slot-text b {
  overflow: hidden;
  color: var(--text-white);
  font-size: 20px;
  font-weight: 900;
  line-height: 1.15;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.gs-slot-meta {
  color: var(--text-muted);
  font-size: 12px;
}

.gs-slot-ready {
  color: var(--color-proceed);
  font-size: 12px;
  font-weight: 800;
}

.gs-dice {
  flex: none;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 1px solid var(--border-medium);
  border-radius: 12px;
  background: rgba(var(--bg-slate-rgb), 0.8);
  font-size: 20px;
  line-height: 1;
}

.gs-dice:hover {
  border-color: var(--color-info);
}

.gs-picker {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.gs-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.gs-for {
  color: var(--text-white);
  font-size: 14px;
  font-weight: 900;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.game-turn-clock {
  position: fixed;
  left: 50%;
  top: 8px;
  z-index: 2500;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  transform: translateX(-50%);
  background: rgba(10, 14, 26, 0.9);
  border: 1px solid rgba(148, 163, 184, 0.35);
  color: #cbd5e1;
  font-size: 13px;
  font-weight: 700;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
}

.game-turn-clock b {
  color: #fff;
  font-variant-numeric: tabular-nums;
}

.game-turn-clock.mine {
  border-color: rgba(245, 158, 11, 0.7);
  color: #fde68a;
}

.game-turn-clock.low b {
  color: #f87171;
}

.game-afk-note {
  position: fixed;
  left: 50%;
  top: 52px;
  z-index: 2500;
  max-width: min(92vw, 520px);
  padding: 10px 16px;
  border-radius: 12px;
  transform: translateX(-50%);
  background: rgba(30, 20, 6, 0.95);
  border: 1px solid rgba(245, 158, 11, 0.7);
  color: #fde68a;
  font-size: 13px;
  font-weight: 700;
  text-align: center;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
}

.game-afk-note.last {
  border-color: #ef4444;
  background: rgba(60, 10, 10, 0.95);
  color: #fecaca;
}

.game-reconnect-bp {
  color: #fde68a;
  font-weight: 700;
}

.game-leave-note {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 14px;
  padding: 10px 14px;
  border-radius: 12px;
  border: 1px solid rgba(239, 68, 68, 0.5);
  background: rgba(239, 68, 68, 0.12);
  color: #fecaca;
  font-weight: 700;
}

.gs-ranked-note {
  padding: 4px 10px;
  border-radius: 999px;
  background: linear-gradient(135deg, #b45309, #f59e0b, #fde68a);
  color: #1c1003;
  font-size: 12px;
  font-weight: 800;
}

.gs-sources {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 3px;
  border: 1px solid var(--border-light);
  border-radius: 10px;
  background: rgba(var(--bg-dark-rgb), 0.5);
}

.gs-source {
  padding: 6px 12px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--text-muted);
  font-size: 12px;
  font-weight: 800;
}

.gs-source.on {
  background: #e2e8f0;
  color: #0b1220;
}

.gs-search {
  flex: 1 1 200px;
  margin: 0 0 0 auto;
}

.gs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(108px, 1fr));
  gap: 8px;
}

.gs-hero {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  width: auto;
  padding: 4px 4px 6px;
  border: 2px solid var(--border-light);
  border-radius: 12px;
  background: rgba(var(--bg-slate-rgb), 0.8);
  color: var(--text-light);
  text-align: center;
  cursor: pointer;
  transition:
    border-color 0.15s,
    transform 0.15s;
}

.gs-hero:hover {
  border-color: var(--color-info);
  transform: translateY(-2px);
}

.gs-hero img {
  display: block;
  width: 100%;
  aspect-ratio: 1;
  margin-bottom: 5px;
  border-radius: 8px;
  object-fit: cover;
  object-position: top;
}

.gs-hero-name {
  overflow: hidden;
  color: var(--text-white);
  font-size: 12.5px;
  font-weight: 800;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.gs-hero-sub {
  overflow: hidden;
  color: var(--text-dim);
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.gs-hero.is-selected {
  border-color: var(--color-proceed);
  background: rgba(var(--color-proceed-rgb), 0.15);
  box-shadow: 0 0 0 2px rgba(var(--color-proceed-rgb), 0.35);
}

.gs-hero.is-rival {
  opacity: 0.45;
}

.gs-hero.is-disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.gs-badge {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 1px 6px;
  border-radius: 6px;
  background: rgba(15, 23, 42, 0.9);
  color: var(--text-white);
  font-size: 10px;
  font-weight: 800;
}

.gs-foot {
  position: sticky;
  bottom: 0;
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  margin: 0 -16px -16px;
  padding: 12px 16px;
  border-top: 1px solid var(--border-light);
  border-radius: 0 0 12px 12px;
  background: rgba(var(--bg-dark-rgb), 0.92);
  backdrop-filter: blur(6px);
}

.gs-foot .action-btn,
.ms .action-btn {
  align-self: center;
}

.gs-back {
  margin-right: auto;
  padding: 9px 14px;
  border: 1px solid var(--border-medium);
  border-radius: 10px;
  background: transparent;
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 800;
}

.gs-back:hover {
  border-color: var(--text-muted);
  color: var(--text-white);
}

.gs-random {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border: 1px solid rgba(250, 204, 21, 0.45);
  border-radius: 10px;
  background: rgba(250, 204, 21, 0.08);
  color: #facc15;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.02em;
  transition:
    background 0.15s,
    border-color 0.15s;
}

.gs-random > span:first-child {
  font-size: 16px;
  line-height: 1;
}

.gs-random:hover {
  border-color: #facc15;
  background: rgba(250, 204, 21, 0.16);
}

.ms-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.ms-bar .gs-back {
  margin-right: 0;
}

.ms-go {
  flex: 1;
  padding: 10px 18px;
}

.gs-go {
  padding: 10px 22px;
  font-size: 14px;
}

.ms-layout {
  display: grid;
  grid-template-columns: minmax(280px, 420px) 1fr;
  align-items: start;
  gap: 18px;
}

.ms-layout.is-view {
  grid-template-columns: minmax(0, 620px);
  justify-content: center;
}

.ms-preview {
  position: sticky;
  top: 80px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ms-frame {
  display: grid;
  place-items: center;
  aspect-ratio: 16 / 11;
  overflow: hidden;
  border: 2px solid var(--border-medium);
  border-radius: 14px;
  background: rgba(var(--bg-dark-rgb), 0.6);
}

.ms-frame img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.ms-wait {
  font-size: 48px;
  opacity: 0.5;
}

.ms-info b {
  display: block;
  color: var(--text-white);
  font-size: 22px;
  font-weight: 900;
}

.ms-info span {
  color: var(--text-dim);
  font-size: 13px;
}

.ms-list .game-search {
  max-width: none;
}

.ms-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 8px;
}

.ms-tile {
  width: auto;
  padding: 4px 4px 6px;
  border: 2px solid var(--border-light);
  border-radius: 12px;
  background: rgba(var(--bg-slate-rgb), 0.8);
  color: var(--text-light);
  font-size: 12px;
  font-weight: 800;
  text-align: center;
  transition: border-color 0.15s;
}

.ms-tile:hover {
  border-color: var(--color-info);
}

.ms-tile img {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10;
  margin-bottom: 4px;
  border-radius: 8px;
  object-fit: cover;
}

.ms-tile.is-selected {
  border-color: var(--color-proceed);
  background: rgba(var(--color-proceed-rgb), 0.15);
}

@media (max-width: 760px) {
  .gs,
  .ms {
    padding-bottom: 88px;
  }

  .gs-foot,
  .ms-bar {
    position: fixed;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 1000;
    flex-wrap: nowrap;
    gap: 8px;
    margin: 0;
    padding: 10px 12px calc(10px + env(safe-area-inset-bottom));
    border-top: 1px solid var(--border-medium);
    border-radius: 0;
    background: rgba(var(--bg-dark-rgb), 0.96);
    backdrop-filter: blur(8px);
  }

  .gs-foot .gs-back,
  .ms-bar .gs-back {
    flex: none;
    margin: 0;
    padding: 10px 12px;
  }

  .gs-foot .gs-go,
  .ms-bar .ms-go {
    flex: 1;
    margin: 0;
  }

  .gs-foot > *,
  .ms-bar > * {
    align-self: stretch;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 48px;
    min-width: 0;
  }

  .ms-bar .ms-go {
    padding: 8px 10px;
    font-size: 13px;
    line-height: 1.2;
  }

  .ms-bar .gs-random {
    flex: none;
    padding: 10px 12px;
  }

  .gs-foot .gs-txt,
  .ms-bar .gs-txt {
    display: none;
  }

  .gs-duel {
    gap: 6px;
  }

  .gs-vs {
    font-size: 13px;
    letter-spacing: 0;
  }

  .gs-slot {
    flex-direction: column;
    align-items: stretch;
    gap: 6px;
    padding: 6px;
    text-align: center;
  }

  .gs-slot-img {
    width: 100%;
    height: auto;
    aspect-ratio: 1;
  }

  .gs-slot-text b {
    font-size: 14px;
  }

  .gs-slot-meta {
    display: none;
  }

  .gs-dice {
    position: absolute;
    top: 10px;
    right: 10px;
    width: 32px;
    height: 32px;
    font-size: 16px;
  }

  .gs-slot-img {
    max-height: 140px;
    object-fit: cover;
  }

  .gs-search {
    margin: 0;
  }

  .gs-grid {
    grid-template-columns: repeat(auto-fill, minmax(72px, 1fr));
    gap: 6px;
  }

  .gs-hero-name {
    font-size: 11px;
    white-space: normal;
  }

  .ms-layout {
    grid-template-columns: 1fr;
  }

  .ms-preview {
    position: static;
  }

  .ms-grid {
    grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
  }
}

.game-setup-map {
  color: var(--text-dim);
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
}

.game-setup .action-btn {
  flex: 0 0 auto;
  align-self: flex-start;
}

.game-empty {
  color: var(--text-dim);
  font-size: 13px;
  font-style: italic;
}

.deck-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.deck-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 16px;
  background: rgba(var(--bg-slate-rgb), 0.8);
  border: 1px solid var(--border-medium);
  border-radius: 12px;
}

.game-banner {
  margin-bottom: 14px;
  padding: 14px;
  border-radius: 14px;
  color: var(--text-white);
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 2px;
  text-align: center;
  text-transform: uppercase;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.6);
  box-shadow: inset 0 0 20px var(--border-strong);
}

.game-banner.is-p1 {
  background: var(--color-player);
}

.game-banner.is-p2 {
  background: var(--color-opponent);
}

.game-banner.is-done {
  background: var(--color-proceed);
}

.game-search {
  width: 100%;
  max-width: 320px;
  margin: 0 0 10px;
  padding: 8px 12px;
  border: 1px solid var(--border-medium);
  border-radius: 10px;
  background: rgba(var(--bg-dark-rgb), 0.6);
  color: var(--text-white);
  font-size: 14px;
}

.game-search:focus {
  outline: none;
  border-color: var(--color-info);
}

.game-start {
  margin-top: 16px;
}

.game-lobby-line {
  color: var(--text-muted);
  font-size: 13px;
}

.game-prompt-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin: 0 0 12px;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid rgba(var(--color-proceed-rgb), 0.5);
  background: rgba(var(--bg-slate-rgb), 0.8);
  color: var(--text-white);
  font-size: 14px;
  font-weight: 700;
}

.float-eye {
  flex: 0 0 auto;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.08);
  color: var(--text-light);
  font-size: 15px;
  cursor: pointer;
}

.game-prompt-line.is-float {
  position: fixed;
  top: 72px;
  left: 50%;
  z-index: 1500;
  justify-content: center;
  width: max-content;
  max-width: min(94vw, 760px);
  margin: 0;
  background: rgba(var(--bg-dark-rgb), 0.95);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(6px);
  transform: translateX(-50%);
  animation: prompt-drop 0.2s ease-out;
}

@keyframes prompt-drop {
  from {
    opacity: 0;
    transform: translate(-50%, -10px);
  }
}

.game-skip {
  margin-left: auto;
  background: var(--bg-slate-hover);
  border: 1px solid var(--border-medium);
  color: var(--text-light);
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
}

.game-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 14px 0;
}

.game-player {
  margin-bottom: 12px;
  padding: 12px 14px;
  background: rgba(var(--bg-slate-rgb), 0.8);
  border: 1px solid var(--border-medium);
  border-radius: 12px;
}

.game-player.is-p1 {
  border-color: rgba(var(--color-player-rgb), 0.7);
}

.game-player.is-p2 {
  border-color: rgba(var(--color-opponent-rgb), 0.7);
}

.game-player {
  position: relative;
}

.game-gadget {
  position: relative;
  width: 100%;
  margin-top: 10px;
  border: 1px solid var(--border-medium);
  border-radius: 10px;
  overflow: hidden;
}

.game-gadget {
  cursor: pointer;
}

.game-size {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
  padding: 6px 10px;
  cursor: pointer;
  border: 1px solid var(--border-medium);
  border-radius: 10px;
}

.game-size-img {
  height: 48px;
  width: auto;
  flex: none;
}

.game-size-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  font-size: 12px;
  line-height: 1.25;
}

.game-size-text b {
  font-size: 13px;
}

.game-identity {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  margin-top: 10px;
}

.game-identity-now {
  position: relative;
  width: 100%;
  max-width: 110px;
  cursor: pointer;
  border: 1px solid var(--color-proceed, #d4a84b);
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 0 10px rgba(var(--color-proceed-rgb), 0.45);
}

.game-identity-now .game-gadget-name {
  font-size: 10px;
  padding: 3px 4px;
}

.game-identity-bonus {
  font-size: 11px;
  text-align: center;
  opacity: 0.85;
}

.game-gadget-full {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 10px;
}

.game-gadget-img {
  display: block;
  width: 100%;
  height: auto;
}

.game-gadget-name {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 6px 10px;
  font-size: 13px;
  font-weight: 700;
  text-align: center;
  color: #fff;
  background: rgba(0, 0, 0, 0.6);
}

.game-player.is-active {
  box-shadow: 0 0 16px rgba(var(--color-proceed-rgb), 0.45);
}

.game-player-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.game-player-avatar {
  flex: 0 0 auto;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  border: 3px solid var(--border-medium);
  object-fit: cover;
  object-position: top;
}

.game-player.is-p1 .game-player-avatar {
  border-color: rgba(var(--color-player-rgb), 0.9);
}

.game-player.is-p2 .game-player-avatar {
  border-color: rgba(var(--color-opponent-rgb), 0.9);
}

.game-player-who {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
}

.game-player-name {
  color: var(--text-dim);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1px;
  text-transform: uppercase;
}

.game-player-hero {
  color: var(--text-white);
  font-size: 16px;
  font-weight: 800;
}

.game-player-hp {
  display: flex;
  align-items: baseline;
  gap: 4px;
  color: var(--color-danger);
}

.game-hp-icon {
  font-size: 18px;
}

.game-hp-value {
  color: var(--text-white);
  font-size: 30px;
  font-weight: 900;
  line-height: 1;
}

.game-player-avatar.is-clickable {
  cursor: pointer;
}

.game-hero-chips {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}

.game-hero-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border: 1px solid var(--border-medium);
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.pile-top-mini {
  width: 56px;
  margin-top: 4px;
  border-radius: 4px;
  cursor: pointer;
}
.game-reconnect {
  position: fixed;
  inset: 0;
  z-index: 2500;
  display: grid;
  place-items: center;
  background: rgba(5, 8, 16, 0.72);
}
.game-reconnect-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  max-width: min(360px, 90vw);
  padding: 22px 26px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 14px;
  background: #172033;
  text-align: center;
}
.game-reconnect-box p {
  margin: 0;
}
.game-reconnect-spin {
  width: 28px;
  height: 28px;
  border: 3px solid rgba(255, 255, 255, 0.2);
  border-top-color: #fff;
  border-radius: 50%;
  animation: game-reconnect-spin 0.9s linear infinite;
}
@keyframes game-reconnect-spin {
  to {
    transform: rotate(360deg);
  }
}
.game-modal-box.is-logcard.is-glamour {
  width: min(480px, 94vw);
}
.glamour-view {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.glamour-view-big {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 10px;
}
.glamour-view-title {
  margin-top: 4px;
  font-size: 0.85rem;
  opacity: 0.8;
}
.glamour-view-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.glamour-view-thumb {
  width: calc((100% - 12px) / 3);
  max-width: 140px;
  border-radius: 6px;
  cursor: pointer;
}
.glamour-view-thumb.is-discarded {
  filter: grayscale(0.7) brightness(0.6);
}
.glamour-view-empty {
  opacity: 0.6;
}
.glamour-face {
  width: 120px;
  max-width: 100%;
  margin-top: 4px;
  border-radius: 6px;
  cursor: pointer;
}
.line-mini {
  width: 30px;
  border-radius: 3px;
  cursor: pointer;
}
.game-modal-actions.has-tiles {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
}
.choice-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 6px;
  border: 2px solid transparent;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
  color: inherit;
  font-weight: 600;
  cursor: pointer;
  transition:
    border-color 0.15s,
    transform 0.15s;
}
.choice-tile:hover {
  border-color: #3ddc97;
  transform: translateY(-2px);
}
.choice-tile-img.is-small {
  width: 64px;
  border-radius: 5px;
}
.choice-tile-img {
  width: 180px;
  max-width: 38vw;
  border-radius: 8px;
}
.cauldron-panel {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border: 1px solid rgba(140, 220, 80, 0.35);
  border-radius: 10px;
  background: linear-gradient(
    135deg,
    rgba(60, 30, 70, 0.7),
    rgba(30, 50, 25, 0.7)
  );
  color: inherit;
  cursor: pointer;
  text-align: left;
}
.cauldron-panel.is-ready {
  border-color: #9be34a;
  box-shadow: 0 0 12px rgba(155, 227, 74, 0.45);
}
.cauldron-pot {
  position: relative;
  flex: 0 0 auto;
}
.cauldron-pot img {
  width: 52px;
  display: block;
}
.cauldron-pot b {
  position: absolute;
  right: -4px;
  bottom: -2px;
  min-width: 20px;
  padding: 0 5px;
  border-radius: 10px;
  background: #3d1f48;
  border: 1px solid #9be34a;
  font-size: 12px;
  text-align: center;
}
.cauldron-side {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.cauldron-label {
  font-weight: 700;
  font-size: 13px;
}
.cauldron-icons {
  display: flex;
  gap: 4px;
}
.cauldron-icons img {
  width: 24px;
  height: 24px;
  padding: 2px;
  border-radius: 50%;
  background: #efe3c8;
  opacity: 0.22;
  filter: grayscale(1);
  transition:
    opacity 0.2s,
    filter 0.2s;
}
.cauldron-icons img.is-on {
  opacity: 1;
  filter: none;
  box-shadow: 0 0 6px rgba(155, 227, 74, 0.7);
}
.cauldron-icons.is-big img {
  width: 44px;
  height: 44px;
  padding: 4px;
  opacity: 1;
  filter: none;
  box-shadow: none;
}
.cauldron-ready {
  font-size: 12px;
  font-weight: 700;
  color: #9be34a;
}
.game-modal-box.is-cauldron {
  max-width: 640px;
}
.cauldron-head {
  display: flex;
  align-items: center;
  gap: 14px;
}
.cauldron-big {
  width: 110px;
}
.cauldron-icons.is-big {
  gap: 10px;
}
.cauldron-ing {
  position: relative;
  opacity: 0.3;
  filter: grayscale(1);
}
.cauldron-ing.is-on {
  opacity: 1;
  filter: none;
}
.cauldron-ing b {
  position: absolute;
  right: -6px;
  bottom: -4px;
  font-size: 12px;
  padding: 0 4px;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.7);
}
.cauldron-sub {
  margin: 14px 0 6px;
  font-size: 14px;
  opacity: 0.85;
}
.spell-book {
  display: grid;
  gap: 6px;
  padding: 10px;
  border-radius: 10px;
  background: #efe3c8;
  color: #2b2118;
}
.spell-row {
  display: grid;
  grid-template-columns: 76px 1fr auto;
  align-items: center;
  gap: 8px;
  padding: 4px 6px;
  border-radius: 8px;
  opacity: 0.45;
}
.spell-row.is-ready {
  opacity: 1;
  background: rgba(155, 227, 74, 0.35);
}
.spell-needs {
  display: flex;
  gap: 2px;
}
.spell-needs img {
  width: 24px;
  height: 24px;
}
.spell-text {
  font-size: 13px;
  font-weight: 600;
}
.spell-state {
  font-size: 11px;
  text-transform: uppercase;
  font-weight: 700;
}
.cauldron-cards {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.cauldron-card {
  position: relative;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
}
.cauldron-card img:first-child {
  width: 72px;
  border-radius: 6px;
  display: block;
}
.cauldron-cards.is-spent .cauldron-card img:first-child {
  width: 52px;
  opacity: 0.75;
}
.cauldron-card-ing {
  position: absolute;
  top: -6px;
  right: -6px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #efe3c8;
  padding: 2px;
}
.choice-icons {
  display: inline-flex;
  gap: 2px;
  margin-right: 6px;
  vertical-align: middle;
}
.choice-icons img {
  width: 20px;
  height: 20px;
}
.lookpick-confirm {
  display: block;
  margin: 0 auto;
}
.lookpick-row {
  display: flex;
  gap: 16px;
  justify-content: center;
  margin: 12px 0 16px;
}
.lookpick-token {
  flex: 0 0 64px;
  width: 64px;
  height: 64px;
  aspect-ratio: 1;
  padding: 0;
  border: 0;
  background: none;
  perspective: 600px;
  cursor: pointer;
}
.lookpick-inner {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  transition: transform 0.45s;
  transform-style: preserve-3d;
}
.lookpick-token.is-flipped .lookpick-inner {
  transform: rotateY(180deg);
}
.lookpick-face {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
  backface-visibility: hidden;
}
.lookpick-face.is-back {
  transform: rotateY(180deg);
}
.pandora-box-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  justify-content: center;
}
.pandora-misery {
  width: 140px;
  max-width: 30%;
  border-radius: 6px;
}
.pandora-misery.is-next {
  outline: 2px dashed #e9c46a;
  outline-offset: 2px;
}
.pandora-panel {
  cursor: pointer;
}
.pandora-misery.is-left {
  opacity: 0.85;
}
.pandora-panel-row {
  display: flex;
  flex-wrap: wrap;
  gap: 3px;
  margin-top: 3px;
}
.pandora-mini {
  width: 34px;
  border-radius: 3px;
}
.game-player.is-enraged {
  border-color: #dc2626;
  box-shadow:
    0 0 0 1px #dc2626,
    0 0 22px rgba(220, 38, 38, 0.55);
}

.game-player.is-enraged .game-player-avatar {
  box-shadow: 0 0 0 3px #dc2626;
}

.game-rage {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 5px 8px;
  border: 1px solid var(--border-medium);
  border-radius: 8px;
  text-align: center;
}

.game-rage-label {
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.6;
}

.game-rage-sub {
  font-size: 11px;
  opacity: 0.8;
}

.game-coins img {
  width: 20px;
  height: 20px;
  vertical-align: -4px;
}

.game-resurrect-icon {
  width: 30px;
  height: auto;
  filter: drop-shadow(0 0 3px rgba(255, 255, 255, 0.85));
}

.game-resurrect-off img {
  width: 14px;
  height: auto;
  vertical-align: -2px;
  opacity: 0.85;
}

.game-rage.is-ready {
  border-color: #f97316;
  background: linear-gradient(180deg, #7c2d12, #431407);
}

.game-rage.is-ready .game-rage-label {
  opacity: 1;
  color: #fed7aa;
}

.game-rage.is-on {
  border-color: #dc2626;
  background: linear-gradient(180deg, #7f1d1d, #450a0a);
  color: #fecaca;
  animation: rage-pulse 1.6s ease-in-out infinite;
}

.game-rage.is-on .game-rage-label {
  opacity: 1;
  color: #fff;
}

@keyframes rage-pulse {
  0%,
  100% {
    box-shadow: 0 0 6px rgba(220, 38, 38, 0.5);
  }
  50% {
    box-shadow: 0 0 16px rgba(248, 113, 113, 0.9);
  }
}

.game-callme-btn {
  width: 100%;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.mackerel-gone-label {
  margin-top: 12px;
}

.mackerel-gone {
  opacity: 0.4;
  filter: grayscale(1);
  pointer-events: none;
}

.comic-flash {
  position: fixed;
  inset: 0;
  z-index: 3000;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.comic-flash span {
  padding: 18px 42px;
  border: 6px solid #111;
  border-radius: 18px;
  background: radial-gradient(circle, #fde047 0%, #f59e0b 100%);
  color: #dc2626;
  font-family: "Bangers", "Impact", "Arial Black", sans-serif;
  font-size: clamp(56px, 12vw, 140px);
  font-weight: 900;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  text-shadow:
    4px 4px 0 #111,
    -2px -2px 0 #fff;
  transform: rotate(-8deg);
  box-shadow: 10px 10px 0 #111;
}

.flash-pop-enter-active {
  animation: flash-pop 0.45s cubic-bezier(0.2, 1.6, 0.4, 1);
}

.flash-pop-leave-active {
  transition: opacity 0.3s;
}

.flash-pop-leave-to {
  opacity: 0;
}

@keyframes flash-pop {
  0% {
    transform: scale(0.2) rotate(-30deg);
    opacity: 0;
  }
  100% {
    transform: scale(1) rotate(0);
    opacity: 1;
  }
}

.game-modal-box.is-callme {
  max-width: 520px;
}

.callme-card {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  margin: 10px 0 16px;
}

.callme-card img {
  width: 160px;
  border-radius: 10px;
  flex-shrink: 0;
}

.callme-names {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.callme-names li {
  padding: 4px 10px;
  border: 1px dashed var(--border-medium);
  border-radius: 8px;
  font-family: "Comic Sans MS", "Comic Neue", cursive;
  font-size: 15px;
  transform: rotate(-2deg);
}

.callme-names li.is-foe {
  border-color: #ef4444;
  color: #fecaca;
}

.callme-names li.is-empty {
  opacity: 0.6;
  border-style: none;
  transform: none;
}

@media (max-width: 640px) {
  .callme-card {
    flex-direction: column;
    align-items: center;
  }
}

.game-upgrades {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
  padding: 5px 6px;
  border: 1px solid var(--border-medium);
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.game-upgrades:hover {
  border-color: #38bdf8;
}

.game-upgrades-head {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  opacity: 0.85;
}

.game-page.is-scene :deep(.combat-wrap),
.game-page.is-scene .comic-flash,
.game-page.is-rolling .game-modal,
.game-page.is-rolling .fx-wrap {
  visibility: hidden;
}

.game-machines {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
  padding: 5px 6px;
  border: 1px solid var(--border-medium);
  border-radius: 8px;
}

.game-machines-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px;
}

.game-machine {
  display: block;
  width: 100%;
  max-width: 90px;
  margin: 0 auto;
}

.game-upgrades-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
}

.game-upgrade {
  display: block;
  width: 100%;
  max-width: 64px;
  margin: 0 auto;
  aspect-ratio: 786 / 1024;
  object-fit: contain;
  opacity: 0.5;
  filter: grayscale(0.6);
}

.game-upgrade.is-active {
  opacity: 1;
  filter: drop-shadow(0 0 6px rgba(56, 189, 248, 0.6));
}

.game-modal-box.is-upgrades {
  max-width: 760px;
}

.upgrades-big {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin: 12px 0 16px;
}

.upgrades-big-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  text-align: center;
  font-size: 13px;
  opacity: 0.6;
}

.upgrades-big-item.is-active {
  opacity: 1;
}

.upgrades-big-item img {
  width: 100%;
  max-width: 150px;
  aspect-ratio: 786 / 1024;
  object-fit: contain;
}

.upgrades-big-pos {
  position: absolute;
  top: 0;
  left: 4px;
  font-weight: 800;
  font-size: 14px;
}

.upgrades-big-state {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.upgrades-big-item.is-active .upgrades-big-state {
  color: #38bdf8;
}

.upgrades-big-text {
  font-size: 12px;
  line-height: 1.35;
  opacity: 0.9;
}

@media (max-width: 640px) {
  .upgrades-big {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.game-sidekick {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 4px 10px;
  border: 1px solid var(--border-medium);
  border-radius: 8px;
  font-size: 13px;
  font-weight: 700;
}

.game-sidekick-name {
  color: var(--text-white);
}

.game-hellboy {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.game-kid-icon {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  object-fit: cover;
}

.game-kid-attack {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 11px;
  opacity: 0.85;
}

.game-hellfire-row {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.game-hellfire-token {
  width: 9px;
  height: 19px;
  object-fit: contain;
}

.game-inventions {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 6px;
}

.game-inventions-title {
  color: var(--text-light);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.game-invention {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: 6px;
  row-gap: 1px;
  padding: 4px 8px;
  border: 1px solid rgba(168, 85, 247, 0.25);
  border-radius: 8px;
  color: var(--text-light);
  font-size: 12px;
  opacity: 0.55;
  cursor: pointer;
}

.game-invention.is-active {
  border-color: rgba(168, 85, 247, 0.8);
  background: rgba(168, 85, 247, 0.18);
  color: var(--text-white);
  opacity: 1;
  box-shadow: 0 0 10px rgba(168, 85, 247, 0.35);
}

.game-invention-mark {
  color: #c084fc;
  font-weight: 900;
}

.game-invention-name {
  font-weight: 800;
}

.game-invention-bonus {
  flex-basis: 100%;
  padding-left: 16px;
  font-size: 11px;
}

.game-track-token {
  width: 14px;
  height: auto;
}

.game-sidekick.game-tracks {
  box-sizing: border-box;
  flex-wrap: wrap;
  justify-content: center;
  gap: 3px;
  width: 100%;
  padding: 6px 8px;
}

.game-paths {
  gap: 6px;
}

.game-paths.is-done {
  border-color: #facc15;
  box-shadow: 0 0 8px rgba(250, 204, 21, 0.45);
}

.game-paths.is-done .game-sidekick-hp {
  color: #facc15;
}

.game-tracks .game-track-token {
  width: 12px;
}

.game-tracks .game-track-token.is-spent {
  opacity: 0.2;
  filter: grayscale(1);
}

.game-sidekick.game-kids {
  flex-wrap: wrap;
  justify-content: center;
  column-gap: 10px;
  row-gap: 2px;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
  padding: 6px 10px;
  text-align: center;
}

.game-kids .game-sidekick-name,
.game-kids .game-kid-attack,
.game-kids .game-kid-icon {
  flex-basis: 100%;
}

.game-kids .game-sidekick-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.game-kids .game-kid-attack {
  justify-content: center;
}

.game-kids .game-kid-icon {
  flex-basis: auto;
  margin: 0 calc(50% - 13px);
}

.game-kids .game-sidekick-hp {
  white-space: nowrap;
}

.game-ruse-token {
  width: 24px;
  height: auto;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.5));
}

.game-ruse-token.is-spent {
  opacity: 0.2;
  filter: grayscale(1);
}

.game-intuition-token {
  width: 34px;
  height: auto;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.5));
}

.game-source-token {
  width: 20px;
  height: 20px;
  margin-right: 4px;
}

.game-rage-token {
  width: 15px;
  height: 18px;
  object-fit: contain;
}

.game-sidekick.game-basket {
  width: 100%;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.game-sidekick.game-basket:hover:not(:disabled) {
  border-color: var(--color-info);
}

.game-sidekick.game-basket:disabled {
  cursor: default;
}

.game-basket-card {
  flex: none;
  width: 30px;
  border-radius: 3px;
}

.game-sidekick.game-stance {
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  text-align: center;
}

.game-stance-icon {
  width: 88px;
  height: 88px;
  object-fit: contain;
}

.game-stance-hint {
  color: var(--color-danger, #f87171);
  font-size: 14px;
  font-weight: 800;
  line-height: 1.25;
}

.game-willow-form {
  width: 22px;
  height: 22px;
  object-fit: contain;
}

.game-form-token {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  object-fit: cover;
}

.game-trap-token {
  width: 18px;
  height: 18px;
  object-fit: contain;
}

.game-coil-token {
  width: 12px;
  height: 20px;
  object-fit: contain;
}

.game-rage-token.is-spent,
.game-coil-token.is-spent,
.game-hellfire-token.is-spent {
  opacity: 0.2;
  filter: grayscale(1);
}

.game-sidekick-hp {
  color: var(--color-danger);
  font-weight: 800;
}

.game-sidekick-hp.is-down {
  color: var(--text-dim);
}

.game-hp-max {
  color: var(--text-dim);
  font-size: 13px;
  font-weight: 700;
}

.game-hp {
  height: 10px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(var(--bg-dark-rgb), 0.9);
}

.game-hp-fill {
  height: 100%;
  background: var(--color-success);
  transition: width 0.3s ease;
}

.game-counters {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: 10px;
}

.game-counter {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 6px 4px;
  border-radius: 10px;
  background: rgba(var(--bg-dark-rgb), 0.6);
  border: 1px solid var(--border-light);
}

.game-counter-icon {
  font-size: 16px;
  line-height: 1;
}

.game-counter-value {
  color: var(--text-white);
  font-size: 22px;
  font-weight: 900;
  line-height: 1.2;
}

.game-counter-label {
  color: var(--text-dim);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}

.game-player-passive {
  margin-top: 10px;
  color: var(--text-dim);
  font-size: 11.5px;
  line-height: 1.4;
}

.game-boost {
  background: linear-gradient(180deg, #ffb347, #f08c00);
  border: 2px solid #ffd27a;
  color: #1a1a1a;
  font-weight: 800;
  box-shadow: 0 0 10px rgba(255, 170, 40, 0.45);
}

.game-boost:not(:disabled):hover {
  filter: brightness(1.12);
}

.game-boost:disabled {
  box-shadow: none;
  filter: grayscale(0.6);
}

.game-surrender.is-danger {
  background: #c62828;
  border: 2px solid #ff8a80;
  color: #fff;
  font-weight: 800;
  box-shadow: 0 0 10px rgba(255, 80, 80, 0.35);
}

.game-surrender.is-danger:hover {
  background: #e53935;
  color: #fff;
}

.game-cancel {
  background: var(--bg-slate-hover);
  border: 2px solid var(--text-light);
  color: var(--text-white);
  font-weight: 700;
}

.game-cancel:hover {
  background: var(--text-light);
  color: #1a1a1a;
}

.game-notice {
  margin: 0 0 12px;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid #ff8a80;
  background: rgba(198, 40, 40, 0.25);
  color: var(--text-white);
  font-weight: 700;
}

.game-log-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  padding: 7px 14px;
  border: 1px solid var(--border-medium);
  border-radius: 999px;
  background: rgba(var(--bg-slate-rgb), 0.8);
  color: var(--text-muted);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 1px;
  text-transform: uppercase;
  cursor: pointer;
  transition:
    border-color 0.2s,
    color 0.2s;
}

.game-page:has(.game-board.is-dragging) .game-prompt-line.is-float {
  opacity: 0;
  pointer-events: none;
}

.game-log-btn.is-move {
  margin-left: 8px;
}

.game-move-style {
  display: grid;
  gap: 2px;
  width: 100%;
  margin: 14px 0;
  padding: 12px 16px;
  border: 1px solid var(--border-medium);
  border-radius: 12px;
  background: rgba(var(--bg-slate-rgb), 0.6);
  color: var(--text-white);
  text-align: left;
  cursor: pointer;
}

.game-move-style:hover {
  border-color: var(--color-info);
}

.game-move-style span,
.game-move-style small {
  color: var(--text-muted);
}

.game-log-btn:hover {
  border-color: var(--color-info);
  color: var(--text-white);
}

.game-log-btn-count {
  min-width: 22px;
  padding: 1px 7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  text-align: center;
}

.game-modal-box.is-logcard {
  width: min(340px, 90vw);
}

.game-modal,
.game-pass {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  overflow-y: auto;
  padding: 24px 12px;
  background: rgba(var(--bg-dark-rgb), 0.9);
}

.game-pass {
  z-index: 2100;
  align-items: center;
  background: var(--bg-dark);
}

.game-modal-box,
.game-pass-box {
  width: 100%;
  max-width: 760px;
  padding: 18px;
  background: var(--bg-slate);
  border: 1px solid var(--border-medium);
  border-radius: 16px;
}

.game-pass-box {
  max-width: 420px;
  text-align: center;
}

.game-pass-box h3 {
  margin: 0 0 16px;
  color: var(--text-white);
  font-size: 18px;
  font-weight: 800;
}

.toss-order {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 12px;
}

.game-steps {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin: 12px 0 20px;
}

.game-step {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border-light);
  border-radius: 8px;
  color: var(--text-dim);
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.game-step b {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  font-size: 0.75rem;
}

.game-step.active {
  background: rgba(var(--color-player-rgb), 0.12);
  border-color: rgba(var(--color-player-rgb), 0.6);
  color: var(--text-white);
}

.game-step.done {
  border-color: rgba(var(--color-proceed-rgb), 0.5);
  color: var(--color-success-light);
}

.game-step.is-link {
  cursor: pointer;
}

.game-step.is-link:hover {
  border-color: var(--color-success-light);
}

.game-setup-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.game-setup-room {
  padding: 4px 12px;
  border: 1px solid var(--border-medium);
  border-radius: 8px;
  color: var(--text-white);
  font-weight: 800;
  letter-spacing: 3px;
}

.dice-overlay {
  position: fixed;
  inset: 0;
  z-index: 1200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(3, 6, 14, 0.78);
  backdrop-filter: blur(6px);
}

.dice-modal {
  width: min(640px, 100%);
  padding: 22px 24px;
  background: rgba(var(--bg-slate-rgb), 0.97);
  border: 1px solid var(--border-medium);
  border-radius: 16px;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.6);
  text-align: center;
}

.dice-title {
  margin: 0 0 4px;
  color: var(--text-white);
  font-size: 1.1rem;
  font-weight: 800;
  letter-spacing: 1px;
  text-transform: uppercase;
}

.dice-names {
  display: flex;
  justify-content: space-around;
  gap: 12px;
  margin-bottom: 12px;
}

.dice-name {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 6px 14px;
  border: 1px solid transparent;
  border-radius: 10px;
  color: var(--text-light);
  font-size: 13px;
  font-weight: 800;
}

.dice-name-value {
  color: var(--text-white);
  font-size: 1.8rem;
  font-weight: 900;
}

.dice-name.is-winner {
  border-color: #f59e0b;
  box-shadow: 0 0 18px rgba(245, 158, 11, 0.45);
}

.game-modal-box.is-mulligan {
  max-width: min(1180px, 96vw);
  max-height: 92vh;
  padding: 24px;
  overflow-y: auto;
}

.game-modal-box.is-mulligan .game-modal-title {
  font-size: 20px;
}

.mulligan-hand {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 14px;
}

.game-modal-actions.is-center {
  justify-content: center;
}

@media (max-width: 900px) {
  .mulligan-hand {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .mulligan-hand {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.game-modal-box.is-kidpick {
  max-width: min(1080px, 96vw);
  max-height: 92vh;
  padding: 24px;
  overflow-y: auto;
}

.gearpick-group {
  margin-bottom: 14px;
}

.gearpick-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 180px));
  gap: 14px;
  margin-top: 8px;
}

.gearpick-card {
  padding: 4px;
  border: 2px solid var(--border-medium);
  border-radius: 12px;
  background: transparent;
  cursor: pointer;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}

.gearpick-card.is-picked {
  border-color: #22c55e;
  box-shadow: 0 0 18px rgba(34, 197, 94, 0.45);
}

.gearpick-confirm {
  margin-top: 6px;
}

.leadpick-options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-top: 10px;
}

.leadpick-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 10px;
  border: 2px solid var(--border-medium);
  border-radius: 12px;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.leadpick-option:hover {
  border-color: #22c55e;
}

.leadpick-card {
  width: 100%;
  max-width: 300px;
  border-radius: 10px;
}

.leadpick-roles {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
}

.leadpick-roles span,
.leadpick-summary span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.leadpick-roles img,
.leadpick-summary img {
  width: 26px;
  height: 26px;
  border-radius: 50%;
}

.leadpick-summary {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 16px;
  margin: 4px 0 8px;
  font-size: 14px;
  font-weight: 700;
}

@media (max-width: 640px) {
  .leadpick-options {
    grid-template-columns: 1fr;
  }
}

.discard-modes {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.discard-order {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
  gap: 10px;
}

.discard-order-item {
  position: relative;
}

.discard-order-pos {
  position: absolute;
  top: -6px;
  left: -6px;
  z-index: 2;
  min-width: 26px;
  padding: 2px 7px;
  border-radius: 999px;
  background: #f97316;
  color: #111;
  font-size: 12px;
  font-weight: 800;
  text-align: center;
}

.kidpick-options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.kidpick-option {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
  border: 2px solid var(--border-medium);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.04);
  color: var(--text-white);
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.15s,
    box-shadow 0.15s,
    transform 0.15s;
}

.kidpick-option:hover {
  border-color: #f59e0b;
  box-shadow: 0 0 22px rgba(245, 158, 11, 0.35);
  transform: translateY(-2px);
}

.kidpick-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.kidpick-portrait {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  object-fit: cover;
  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.6);
}

.kidpick-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
}

.kidpick-name {
  font-size: 20px;
  font-weight: 900;
}

.kidpick-stats {
  color: var(--text-light);
  font-size: 13px;
  font-weight: 700;
}

.kidpick-label {
  margin: 0;
  color: var(--text-light);
  font-size: 13px;
  font-weight: 700;
}

.kidpick-cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.kidpick-card {
  position: relative;
}

.kidpick-count {
  position: absolute;
  top: 6px;
  right: 6px;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.75);
  color: #fbbf24;
  font-size: 13px;
  font-weight: 900;
}

@media (max-width: 640px) {
  .kidpick-options {
    grid-template-columns: 1fr;
  }
}

.mulligan-note {
  margin: 0 0 14px;
  color: var(--text-light);
  font-size: 14px;
}

.mulligan-reveal {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mulligan-reveal-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  border: 1px solid var(--border-medium);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
  color: var(--text-white);
  font-weight: 800;
}

.mulligan-reveal-row.is-mulligan {
  border-color: rgba(245, 158, 11, 0.6);
  background: rgba(245, 158, 11, 0.12);
}

.game-modal-title {
  margin: 0 0 14px;
  color: var(--text-white);
  font-size: 16px;
  font-weight: 800;
}

.game-modal-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 16px;
}

.reveal-label {
  margin-bottom: 8px;
  color: var(--text-dim);
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
}

.reveal-empty {
  padding: 24px 12px;
  border: 1px dashed var(--border-medium);
  border-radius: 12px;
  color: var(--text-dim);
  text-align: center;
}

.reveal-value {
  margin-top: 8px;
  color: var(--text-white);
  font-size: 16px;
  font-weight: 800;
}

.reveal-result {
  margin: 14px 0 0;
  color: var(--color-warning);
  font-size: 14px;
  font-weight: 800;
}

.game-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px 14px;
  grid-column: 1 / -1;
  grid-row: 1;
}

.game-bar .game-banner {
  flex: 1 1 260px;
  margin: 0;
  padding: 10px 14px;
}

.game-bar .game-actions {
  flex: 0 1 auto;
  margin: 0;
}

.game-layout {
  display: grid;
  grid-template-columns: 160px minmax(0, 1fr) 160px;
  gap: 12px;
  align-items: start;
}

.game-layout .slot-p1 {
  grid-column: 1;
  grid-row: 2;
}

.game-layout .slot-p2 {
  grid-column: 3;
  grid-row: 2;
}

.game-center {
  grid-column: 2;
  grid-row: 2;
  min-width: 0;
}

@media (max-width: 991px) {
  .game-layout {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .game-layout .slot-p1 {
    grid-column: 1;
    grid-row: 1;
  }

  .game-layout .slot-p2 {
    grid-column: 2;
    grid-row: 1;
  }

  .game-bar {
    grid-row: 2;
  }

  .game-center {
    grid-column: 1 / -1;
    grid-row: 3;
  }
}

.game-layout .game-player {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 12px 8px;
  text-align: center;
  overflow-wrap: break-word;
}

.game-layout .game-player > * {
  box-sizing: border-box;
  min-width: 0;
  max-width: 100%;
}

.game-layout .game-sidekick,
.game-layout .game-hellboy,
.game-layout .game-inventions,
.game-layout .game-size {
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
}

.game-layout .game-sidekick > *,
.game-layout .game-hero-chip {
  max-width: 100%;
}

.game-layout .game-sidekick {
  flex-wrap: wrap;
  justify-content: center;
  row-gap: 2px;
}

.game-layout .game-sidekick-hp {
  white-space: nowrap;
}

.game-layout .cauldron-panel,
.game-layout .game-suit {
  flex-wrap: wrap;
  justify-content: center;
  width: 100%;
}

.game-layout .cauldron-side {
  min-width: 0;
  max-width: 100%;
}

.game-layout .cauldron-icons {
  flex-wrap: wrap;
}

.game-layout .game-suit-title {
  flex: 1 1 auto;
}

.game-layout .game-sidekick-name.game-hellfire-row {
  flex-wrap: wrap;
}

.game-layout .game-kids .game-sidekick-name {
  overflow: visible;
  white-space: normal;
}

.game-layout .game-player-avatar {
  width: 76px;
  height: 76px;
}

.game-layout .game-player-hp {
  justify-content: center;
}

.game-layout .game-hp {
  width: 100%;
}

.game-layout .game-counters {
  grid-template-columns: 1fr;
  width: 100%;
  gap: 6px;
}

.game-layout .game-counter {
  box-sizing: border-box;
  min-width: 0;
  flex-direction: row;
  justify-content: space-between;
  gap: 6px;
  padding: 4px 10px;
}

.game-layout .game-counter-value {
  font-size: 18px;
}

.game-layout .game-counter-label {
  flex: 1 1 0;
  min-width: 0;
  text-align: left;
}

.game-player-passive summary {
  cursor: pointer;
  color: var(--text-muted);
  font-weight: 700;
}

.game-player-passive p {
  margin: 6px 0 0;
  text-align: left;
}

.game-suit {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  margin-top: 8px;
  padding: 7px 10px;
  border: 1px solid var(--color-warning);
  border-radius: 10px;
  background: rgba(var(--bg-slate-rgb), 0.6);
  color: var(--text-light);
  font: inherit;
  font-size: 13px;
  font-weight: 800;
  text-align: left;
  cursor: pointer;
}

.game-suit:hover {
  background: rgba(var(--bg-slate-rgb), 0.9);
}

.game-suit-title {
  flex: 1;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.game-suit-count {
  min-width: 26px;
  padding: 1px 8px;
  border-radius: 999px;
  background: var(--color-warning);
  color: #111827;
  text-align: center;
}

.game-modal-box {
  position: relative;
}

.game-modal-close {
  position: absolute;
  top: 10px;
  right: 12px;
  z-index: 2500;
  width: 36px;
  height: 36px;
  border: 1px solid var(--border-medium);
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.4);
  color: var(--text-white);
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
}

.game-modal-close:hover {
  background: var(--color-warning);
  color: #111827;
}

.game-hand .is-dim {
  opacity: 0.4;
}

.game-boost.is-on,
.game-boost.is-on:disabled {
  opacity: 1;
  background: var(--color-warning) !important;
  border-color: var(--color-warning) !important;
  color: #1a1a1a !important;
}

.game-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin: 16px 0;
}

.game-confirm-box {
  max-width: 420px;
  text-align: center;
}

.game-modal.is-top {
  z-index: 2300;
}

.evt-wrap {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 2100;
  width: min(380px, calc(100vw - 24px));
  pointer-events: none;
}

.evt-box {
  position: relative;
  max-height: calc(100dvh - 120px);
  padding: 12px 14px 14px;
  overflow-y: auto;
  border: 2px solid var(--border-strong);
  border-radius: 16px;
  background: linear-gradient(180deg, #1e293b, #0f172a);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6);
  color: var(--text-white);
  cursor: pointer;
  pointer-events: auto;
}

.evt-box.side-p1 {
  border-color: var(--color-player);
}

.evt-box.side-p2 {
  border-color: var(--color-opponent);
}

.evt-close {
  position: absolute;
  top: 8px;
  right: 10px;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  background: rgba(var(--bg-dark-rgb), 0.8);
  color: var(--text-light);
  font-size: 14px;
  cursor: pointer;
}

.evt-head {
  margin: 0 36px 10px 0;
  color: var(--color-warning);
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 1.2px;
  text-transform: uppercase;
}

.evt-box.side-p1 .evt-head {
  color: var(--color-player);
}

.evt-box.side-p2 .evt-head {
  color: var(--color-opponent);
}

.evt-cards {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.evt-card {
  width: 104px;
  cursor: zoom-in;
}

.evt-card :deep(.pack-card) {
  width: 100%;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55);
}

.evt-caption {
  margin-top: 4px;
  color: var(--text-light);
  font-size: 12px;
  font-weight: 700;
  line-height: 1.3;
  text-align: center;
}

.evt-lines,
.vs-event-lines {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}

.evt-lines li,
.vs-event-lines li {
  padding: 6px 10px;
  border-left: 5px solid var(--text-light);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.05);
  font-size: 13px;
  font-weight: 700;
}

.vs-event-lines li {
  font-size: 13px;
}

.evt-lines .is-damage,
.vs-event-lines .is-damage {
  border-left-color: #ff5252;
}

.evt-lines .is-heal,
.vs-event-lines .is-heal {
  border-left-color: #4cd964;
}

.evt-lines .is-draw,
.vs-event-lines .is-draw {
  border-left-color: #4aa8ff;
}

.vs-reveal {
  cursor: zoom-in;
}

@media (max-width: 575px) {
  .evt-wrap {
    right: 8px;
    bottom: 8px;
    width: calc(100vw - 16px);
  }

  .evt-box {
    padding: 10px 12px 12px;
  }

  .evt-card {
    width: 84px;
  }

  .evt-caption {
    font-size: 12px;
  }

  .evt-lines li {
    font-size: 13px;
  }
}

.evt-enter-active,
.evt-leave-active {
  transition:
    opacity 0.3s ease,
    transform 0.3s ease;
}

.evt-enter-from,
.evt-leave-to {
  opacity: 0;
  transform: translateX(40px) scale(0.96);
}

/* активний герой виділений, неактивний - приглушений */
.game-layout .game-player {
  transition:
    opacity 0.3s ease,
    filter 0.3s ease,
    box-shadow 0.3s ease;
}

.game-layout .game-player.is-active {
  z-index: 2;
}

.game-layout .game-player.is-idle {
  opacity: 0.5;
  filter: grayscale(0.55) brightness(0.7);
}

/* попап бою лежить поверх мапи */
.game-center {
  position: relative;
}

.game-hint {
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px solid rgba(var(--color-info-rgb), 0.6);
  background: rgba(var(--color-info-rgb), 0.15);
  color: var(--text-light);
  font-size: 12px;
  font-weight: 800;
}

.game-hint.is-spidey {
  padding: 4px 12px;
  border: 2px solid #e23636;
  background: rgba(226, 54, 54, 0.3);
  color: #fff;
  font-size: 14px;
  max-width: 100%;
  border-radius: 12px;
  overflow-wrap: anywhere;
}

@media (max-width: 575px) {
  .game-hint.is-spidey {
    font-size: 12.5px;
  }
}

/* ---------- кнопки в рядку підказки ---------- */
.game-prompt-line .btn,
.game-prompt-line .action-btn {
  flex: 0 0 auto;
  width: auto;
  min-width: 0;
  padding: 6px 14px !important;
  font-size: 12px;
}

.game-prompt-line .btn-outline-light.action-btn {
  border: 2px solid var(--border-strong) !important;
  background: rgba(255, 255, 255, 0.08) !important;
  color: var(--text-white) !important;
}

.game-prompt-line .btn-outline-light.action-btn:hover {
  border-color: var(--color-info) !important;
  color: var(--color-info) !important;
}

.game-footer .game-bug {
  margin-right: auto;
}

/* ---------- вікно бою VS ---------- */
.game-modal-box.is-versus .game-modal-actions {
  justify-content: center;
}

.game-modal-box.is-versus {
  max-width: 800px;
  background: linear-gradient(180deg, #1e293b, #0f172a);
}

.game-modal-box.is-hub {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 680px;
}

.hub-view {
  order: 1;
}

.hub-now {
  order: 2;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.hub-now .vs-step-item {
  margin-top: 0;
}

.hub-foot {
  order: 4;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.hub-foot .vs-steps {
  align-self: stretch;
  margin-top: 0;
}

.hub-history-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border: 1px solid var(--border-medium);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.04);
  color: var(--text-muted);
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
}

.hub-history-btn:hover {
  color: var(--text-white);
  background: rgba(255, 255, 255, 0.1);
}

.hub-stages {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: 12px;
}

.hub-stage {
  background: none;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px 4px 4px;
  border: 1px solid var(--border-medium);
  border-radius: 999px;
  color: var(--text-dim);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.6px;
  text-transform: uppercase;
}

.hub-stage-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  font-size: 10px;
}

.hub-stage.is-done {
  color: var(--text-muted);
  opacity: 0.7;
}

.hub-stage.is-current {
  border-color: var(--color-warning);
  background: rgba(250, 204, 21, 0.12);
  color: var(--color-warning);
}

.hub-stage.is-current .hub-stage-num {
  background: var(--color-warning);
  color: #0f172a;
}

.hub-stage.is-viewed:not(.is-current) {
  border-color: var(--text-muted);
  color: var(--text-white);
  opacity: 1;
}

.hub-stage-sep {
  width: 14px;
  height: 1px;
  background: var(--border-medium);
}

.hub-event-cards {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.hub-event-card {
  display: flex;
  flex: 1 1 220px;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-left: 3px solid rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-light);
  font-size: 13px;
  font-weight: 600;
  cursor: zoom-in;
}

.hub-event-card.is-p1 {
  border-left-color: #4f7cff;
}

.hub-event-card.is-p2 {
  border-left-color: #e0485a;
}

.hub-event-card img {
  width: 40px;
  border-radius: 4px;
}

.hub-ask {
  order: 3;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.hub-ask:empty {
  display: none;
}

.hub-ask .game-modal-title {
  margin: 0;
  padding: 0 34px;
  text-align: center;
}

.hub-hint {
  margin: 0;
  text-align: center;
}

.hub-hand {
  display: flex;
  gap: 8px;
  padding: 2px 2px 6px;
  overflow-x: auto;
  justify-content: safe center;
}

.hub-hand-card {
  flex: none;
  width: 120px;
}

.card-bonus {
  position: absolute;
  top: 6px;
  right: 6px;
  z-index: 3;
  min-width: 30px;
  padding: 3px 7px;
  border: 2px solid #fff;
  border-radius: 999px;
  background: #16a34a;
  color: #fff;
  font-size: 0.95rem;
  font-weight: 900;
  line-height: 1.1;
  text-align: center;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.6);
  pointer-events: none;
}

.hub-hand-card.is-off {
  filter: grayscale(0.85);
  opacity: 0.4;
  cursor: not-allowed;
}

.hub-wait {
  margin: 0;
  color: var(--text-muted);
  font-size: 14px;
  font-weight: 700;
  text-align: center;
}

.hub-go {
  min-width: 180px;
}

.reveal-cover {
  width: 120px;
  aspect-ratio: 63 / 88;
  overflow: hidden;
  border: 2px solid var(--border-medium);
  border-radius: 10px;
  background: #0f172a;
}

.reveal-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.vs-grid .reveal-card.is-preview {
  opacity: 0.7;
  outline: 2px dashed var(--color-proceed);
  outline-offset: 2px;
}

.vs-grid {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 16px;
  align-items: start;
}

.vs-side {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.vs-side:nth-child(1) {
  grid-column: 1;
  grid-row: 1;
}

.vs-side:nth-child(2) {
  grid-column: 3;
  grid-row: 1;
}

.vs-center {
  grid-column: 2;
  grid-row: 1;
  align-self: center;
  text-align: center;
}

.vs-avatar {
  width: 54px;
  height: 54px;
  border: 3px solid var(--border-strong);
  border-radius: 50%;
  object-fit: cover;
  object-position: top;
}

.vs-side.is-p1 .vs-avatar {
  border-color: var(--color-player);
}

.vs-side.is-p2 .vs-avatar {
  border-color: var(--color-opponent);
}

.vs-reveals {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--border-medium);
}

.vs-reveals-label {
  margin-bottom: 8px;
  color: var(--color-warning);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1px;
  text-align: center;
  text-transform: uppercase;
}

.vs-reveals-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
}

.vs-reveal {
  width: 110px;
}

.vs-reveal :deep(.pack-card) {
  width: 100%;
}

.vs-reveal-owner {
  margin-top: 4px;
  color: var(--text-dim);
  font-size: 11px;
  font-weight: 700;
  text-align: center;
}

.vs-grid .reveal-card {
  width: 120px;
  max-width: 120px;
}

.vs-grid .reveal-label {
  text-align: center;
}

.vs-calc {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: center;
  gap: 4px 10px;
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 700;
}

.vs-calc .is-cut {
  color: #ff8a8a;
}

.vs-calc .is-boost {
  color: var(--color-warning);
}

.vs-calc strong {
  color: var(--text-white);
  font-size: 24px;
}

.vs-boost {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 6px 10px;
  border: 1px dashed var(--color-warning);
  border-radius: 10px;
  color: var(--color-warning);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.6px;
  text-transform: uppercase;
}

.vs-boost.is-bonus {
  border-color: var(--color-success, #22c55e);
  color: var(--color-success, #22c55e);
}

.vs-boost-row {
  display: flex;
  gap: 6px;
}

.vs-boost-card {
  width: 92px;
}

.vs-mark {
  color: var(--color-warning);
  font-size: 38px;
  font-style: italic;
  font-weight: 900;
  line-height: 1;
  text-shadow: 0 0 18px rgba(250, 204, 21, 0.6);
}

.vs-score {
  margin-top: 6px;
  color: var(--text-white);
  font-size: 22px;
  font-weight: 800;
}

.vs-damage {
  margin-top: 6px;
  color: #ff7a8c;
  font-size: 14px;
  font-weight: 800;
}

.game-modal-actions .action-btn {
  flex: 0 0 auto;
  width: auto;
  min-width: 160px;
}

.game-modal-combat {
  position: static;
  width: 100%;
  margin-bottom: 12px;
  transform: none;
  pointer-events: auto;
}

.game-modal-box :deep(.fx-wrap.is-embedded) {
  padding-top: 0;
}
.coach-dock {
  position: fixed;
  left: 8px;
  right: 8px;
  bottom: 8px;
  margin: 0 auto;
  max-width: 640px;
  max-height: 45vh;
  overflow-y: auto;
  z-index: 55;
  padding: 12px 14px;
  border-radius: 14px;
  background: var(--surface, #1d1b22);
  border: 1px solid rgba(255, 255, 255, 0.18);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
}
.coach-dock :deep(.coach-embed) {
  border-bottom: 0;
  margin-bottom: 0;
  padding-bottom: 0;
}
.vs-steps {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-align: left;
}
.vs-step-item {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  padding: 6px 8px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.05);
  border-left: 3px solid rgba(255, 255, 255, 0.2);
  margin-top: 4px;
  font-size: 13px;
}
.vs-step-item.is-p1 {
  border-left-color: #4f7cff;
}
.vs-step-item.is-p2 {
  border-left-color: #e0485a;
}
.vs-step-line {
  display: flex;
  align-items: center;
  gap: 6px;
}

.vs-line-thumb {
  width: 34px;
  border-radius: 4px;
  cursor: zoom-in;
  flex-shrink: 0;
}

.vs-step-thumb {
  width: 40px;
  border-radius: 4px;
  cursor: zoom-in;
}
.vs-step-owner {
  opacity: 0.7;
}
.modal-peek {
  position: fixed;
  bottom: 24px;
  left: 50%;
  z-index: 2050;
  padding: 10px 20px;
  border: 2px solid var(--color-warning);
  border-radius: 999px;
  background: var(--bg-dark);
  color: var(--color-warning);
  font-size: 14px;
  font-weight: 800;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);
  transform: translateX(-50%);
  cursor: pointer;
}

@media (max-width: 575px) {
  .vs-grid {
    grid-template-columns: 1fr 1fr;
  }

  .vs-center {
    grid-column: 1 / -1;
    grid-row: 2;
  }

  .vs-side:nth-child(2) {
    grid-column: 2;
  }

  .vs-grid .reveal-card {
    width: 110px;
  }

  .reveal-cover {
    width: 110px;
  }

  .vs-avatar {
    width: 40px;
    height: 40px;
  }

  .hub-stage {
    font-size: 10px;
  }

  .hub-stage-sep {
    width: 6px;
  }

  .hub-hand-card {
    width: 96px;
  }
}

/* лічильник скиду - кнопка для перегляду */
.game-counter.is-button {
  cursor: pointer;
  font: inherit;
  color: inherit;
  transition:
    border-color 0.15s ease,
    background 0.15s ease;
}

.game-counter.is-button:hover {
  border-color: var(--color-info, #38bdf8);
  background: rgba(var(--bg-slate-rgb), 0.8);
}

.game-hint-empty {
  margin: 0;
  color: var(--text-muted);
  font-size: 14px;
}

/* перегляд скиду: великі карти, однакові складені стопкою */
.game-modal-box.is-discard {
  max-width: min(1180px, 96vw);
  max-height: 92vh;
  overflow-y: auto;
}

.discard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 22px 16px;
  padding: 6px 6px 18px;
}

.discard-stack {
  --offset-x: 16px;
  --offset-y: 12px;
  position: relative;
  display: grid;
  width: 100%;
  max-width: 230px;
  padding-right: calc((var(--n) - 1) * var(--offset-x));
  padding-bottom: calc((var(--n) - 1) * var(--offset-y));
}

.discard-stack-card {
  grid-area: 1 / 1;
  width: 100%;
  transform: translate(
    calc(var(--i) * var(--offset-x)),
    calc(var(--i) * var(--offset-y))
  );
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.5));
}

.discard-stack-card.is-gone {
  filter: grayscale(1) brightness(0.55);
  opacity: 0.7;
}

.discard-count {
  position: absolute;
  top: -8px;
  left: -8px;
  z-index: 5;
  min-width: 34px;
  padding: 3px 9px;
  text-align: center;
  border-radius: 999px;
  background: var(--color-warning);
  color: #111827;
  font-size: 14px;
  font-weight: 800;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
}

@media (max-width: 575px) {
  .discard-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
}
</style>
