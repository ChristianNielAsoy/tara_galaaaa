<template>
  <q-dialog
    :model-value="modelValue"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <q-card class="add-sheet">
      <div class="add-sheet__handle" aria-hidden="true" />
      <h2 class="add-sheet__title">
        {{
          isEditMode ? t('pera.editExpense.title') : t('pera.addExpense.title')
        }}
      </h2>

      <!-- Amount -->
      <div class="add-field">
        <label class="add-label" for="exp-amount">
          {{ t('pera.addExpense.amount') }}
          <span v-if="form.currency !== 'PHP'" class="add-label__curr-chip">{{
            form.currency
          }}</span>
        </label>
        <AmountInput
          v-model="form.amountCentavos"
          :aria-label="t('pera.addExpense.amount')"
          :disabled="saving"
        />

        <!-- Multi-currency expander -->
        <button
          type="button"
          class="add-currency-toggle"
          :aria-expanded="showCurrencyRow"
          :disabled="saving"
          @click="showCurrencyRow = !showCurrencyRow"
        >
          <span class="ms ms--sm" aria-hidden="true">currency_exchange</span>
          {{
            form.currency === 'PHP'
              ? t('pera.addExpense.changeCurrency')
              : `${form.currency} × ${form.exchangeRate}`
          }}
        </button>

        <div v-if="showCurrencyRow" class="add-currency-row">
          <div class="add-currency-row__col">
            <label class="add-label add-label--sm" for="exp-curr">{{
              t('pera.addExpense.currency')
            }}</label>
            <select
              id="exp-curr"
              v-model="form.currency"
              class="gala-input gala-select"
              :disabled="saving"
            >
              <option v-for="c in CURRENCY_OPTIONS" :key="c" :value="c">{{
                c
              }}</option>
            </select>
          </div>
          <div v-if="form.currency !== 'PHP'" class="add-currency-row__col">
            <label class="add-label add-label--sm" for="exp-rate">{{
              t('pera.addExpense.exchangeRate')
            }}</label>
            <div class="rate-row">
              <input
                id="exp-rate"
                v-model.number="form.exchangeRate"
                type="number"
                class="gala-input"
                min="0"
                step="0.0001"
                inputmode="decimal"
                :disabled="saving"
              />
              <button
                type="button"
                class="rate-fetch-btn"
                :disabled="saving || fxRateStatus === 'fetching'"
                :aria-label="t('pera.addExpense.fetchRate')"
                @click="fetchFxRate"
              >
                <span
                  class="ms ms--sm"
                  aria-hidden="true"
                  :class="{ 'rate-spin': fxRateStatus === 'fetching' }"
                  >{{ fxRateStatus === 'fetching' ? 'sync' : 'download' }}</span
                >
                {{
                  fxRateStatus === 'fetching'
                    ? t('pera.addExpense.fetchingRate')
                    : t('pera.addExpense.fetchRate')
                }}
              </button>
            </div>
          </div>
        </div>

        <p
          v-if="fxRateStatus === 'ok' && fxRateAsOf"
          class="add-currency-preview"
          aria-live="polite"
        >
          {{ t('pera.addExpense.rateAsOf', { date: fxRateAsOf }) }}
        </p>
        <p
          v-else-if="fxRateStatus === 'error'"
          class="add-currency-preview add-currency-preview--err"
          role="alert"
        >
          {{ t('pera.addExpense.rateError') }}
        </p>

        <!-- Converted amount preview -->
        <p
          v-if="
            form.currency !== 'PHP' &&
            form.amountCentavos > 0 &&
            form.exchangeRate > 0
          "
          class="add-currency-preview"
          aria-live="polite"
        >
          ≈ {{ formatPHP(Math.round(form.amountCentavos * form.exchangeRate)) }}
        </p>
      </div>

      <!-- Description -->
      <div class="add-field">
        <label class="add-label" for="exp-desc">{{
          t('pera.addExpense.description')
        }}</label>
        <input
          id="exp-desc"
          v-model="form.description"
          type="text"
          class="gala-input"
          :placeholder="t('pera.addExpense.descriptionPlaceholder')"
          :disabled="saving"
          maxlength="120"
          @blur="maybeSmartCategorize"
        />
        <!-- 6c-3: smart category feedback. Pre-selects a chip; user can still
             tap a different category. Hidden until the first suggestion lands. -->
        <p
          v-if="smartCategoryText"
          class="smart-cat"
          role="status"
          aria-live="polite"
        >
          <span class="ms ms--sm" aria-hidden="true">auto_awesome</span>
          {{ smartCategoryText }}
        </p>
      </div>

      <!-- Receipt photo (optional) -->
      <div class="add-field">
        <span class="add-label" id="photo-label">{{
          previewUrl
            ? t('pera.addExpense.changePhoto')
            : t('pera.addExpense.addPhoto')
        }}</span>
        <div class="photo-row" aria-labelledby="photo-label">
          <button
            type="button"
            class="photo-btn"
            :disabled="saving"
            :aria-label="
              previewUrl
                ? t('pera.addExpense.changePhoto')
                : t('pera.addExpense.addPhoto')
            "
            @click="triggerPhotoPick"
          >
            <span class="ms ms--sm" aria-hidden="true">add_a_photo</span>
            {{
              previewUrl
                ? t('pera.addExpense.changePhoto')
                : t('pera.addExpense.addPhoto')
            }}
          </button>
          <img
            v-if="previewUrl"
            :src="previewUrl"
            class="photo-preview"
            :alt="t('pera.addExpense.receiptAlt')"
          />
        </div>
        <input
          ref="fileInput"
          type="file"
          accept="image/*"
          class="photo-input-hidden"
          tabindex="-1"
          aria-hidden="true"
          @change="onFileChange"
        />

        <!-- OCR status -->
        <p v-if="ocrStatus === 'reading'" class="ocr-status" aria-live="polite">
          <span class="ms ms--sm" aria-hidden="true">auto_fix_high</span>
          {{ t('pera.addExpense.ocr.reading') }}
        </p>
        <p
          v-else-if="ocrStatus === 'filled'"
          class="ocr-status ocr-status--ok"
          role="status"
        >
          <span class="ms ms--sm" aria-hidden="true">check_circle</span>
          {{ t('pera.addExpense.ocr.prefilled') }}
        </p>
        <p v-else-if="ocrStatus === 'low'" class="ocr-status ocr-status--muted">
          <span class="ms ms--sm" aria-hidden="true">info</span>
          {{ t('pera.addExpense.ocr.lowConfidence') }}
        </p>

        <!-- 6c-4: Describe-with-AI — appears when OCR couldn't prefill confidently -->
        <button
          v-if="
            ai.enabled.value &&
            pendingPhoto &&
            (ocrStatus === 'low' || ocrStatus === 'error')
          "
          type="button"
          class="describe-ai-btn"
          :disabled="describing"
          @click="describeReceiptWithAI"
        >
          <span class="ms ms--sm" aria-hidden="true">auto_awesome</span>
          {{
            describing
              ? t('ai.describeReceipt.running')
              : t('ai.describeReceipt.cta')
          }}
        </button>
        <p v-if="describeError" class="ocr-status ocr-status--err" role="alert">
          <span class="ms ms--sm" aria-hidden="true">error</span>
          {{ describeError }}
        </p>
      </div>

      <!-- Category -->
      <div class="add-field">
        <span class="add-label">{{ t('pera.addExpense.category') }}</span>
        <CategoryChips v-model="form.category" />
      </div>

      <!-- Who paid -->
      <div class="add-field">
        <label class="add-label" for="exp-paidby">{{
          t('pera.addExpense.paidBy')
        }}</label>
        <select
          id="exp-paidby"
          v-model="form.paidBy"
          class="gala-input gala-select"
          :disabled="saving"
          @change="onPayerChange"
        >
          <option
            v-for="m in members"
            :key="m.profile_id"
            :value="m.profile_id"
          >
            {{
              m.profile_id === currentUserId
                ? `${m.display_name} (${t('expense.you')})`
                : m.display_name
            }}
          </option>
        </select>
      </div>

      <!-- Split mode selector -->
      <div class="add-field">
        <span class="add-label" id="split-mode-label">{{
          t('split.title')
        }}</span>

        <!-- Primary modes row (Pantay + Per item) -->
        <div
          class="split-mode-chips"
          role="group"
          aria-labelledby="split-mode-label"
        >
          <button
            v-for="mode in PRIMARY_SPLIT_MODES"
            :key="mode.value"
            type="button"
            class="split-chip"
            :class="{ 'split-chip--active': form.splitMode === mode.value }"
            :aria-pressed="form.splitMode === mode.value"
            @click="setSplitMode(mode.value)"
          >
            <span class="ms ms--sm" aria-hidden="true">{{ mode.icon }}</span>
            {{ mode.label }}
          </button>

          <!-- More ways toggle -->
          <button
            type="button"
            class="split-chip split-chip--more"
            :class="{ 'split-chip--more-active': isMoreMode }"
            :aria-expanded="showMoreModes"
            @click="toggleMoreModes"
          >
            <span class="ms ms--sm" aria-hidden="true">{{
              showMoreModes ? 'expand_less' : 'more_horiz'
            }}</span>
            {{ showMoreModes ? t('split.fewerModes') : t('split.moreModes') }}
          </button>
        </div>

        <!-- Expanded: custom / shares / libre -->
        <div
          v-if="showMoreModes"
          class="split-mode-chips split-mode-chips--more"
          role="group"
        >
          <button
            v-for="mode in MORE_SPLIT_MODES"
            :key="mode.value"
            type="button"
            class="split-chip"
            :class="{ 'split-chip--active': form.splitMode === mode.value }"
            :aria-pressed="form.splitMode === mode.value"
            @click="setSplitMode(mode.value)"
          >
            <span class="ms ms--sm" aria-hidden="true">{{ mode.icon }}</span>
            {{ mode.label }}
          </button>
        </div>
      </div>

      <!-- Mode sub-forms -->

      <!-- PANTAY: equal -->
      <div
        v-if="form.splitMode === 'equal'"
        class="split-subform split-subform--info"
      >
        <span class="ms ms--sm" aria-hidden="true">groups</span>
        {{ t('split.splitAmong', { n: members.length }) }}
        <span v-if="perPersonEqual > 0" class="split-subform__per-person">
          · {{ formatPHP(perPersonEqual) }} {{ t('split.each') }}
        </span>
      </div>

      <!-- CUSTOM: exact amounts per person -->
      <div v-if="form.splitMode === 'custom'" class="split-subform">
        <ul class="split-member-list" role="list">
          <li v-for="m in members" :key="m.profile_id" class="split-member-row">
            <MemberAvatar :name="m.display_name" size="sm" />
            <span class="split-member-name">
              {{
                m.profile_id === currentUserId
                  ? `${m.display_name} (${t('expense.you')})`
                  : m.display_name
              }}
            </span>
            <div class="split-amount-wrap">
              <span class="split-currency" aria-hidden="true">₱</span>
              <input
                type="tel"
                inputmode="decimal"
                :value="toDisplay(form.customAmounts[m.profile_id] ?? 0)"
                class="split-amount-input"
                :aria-label="`${m.display_name} amount`"
                :disabled="saving"
                @input="onCustomInput($event, m.profile_id)"
                @blur="onCustomBlur($event, m.profile_id)"
              />
            </div>
          </li>
        </ul>
        <div class="split-remaining" :class="remainingClass">
          <span class="ms ms--sm" aria-hidden="true">{{ remainingIcon }}</span>
          <span v-if="remaining === 0">{{ t('split.balanced') }}</span>
          <span v-else-if="remaining > 0"
            >{{ formatPHP(remaining) }} {{ t('split.unassigned') }}</span
          >
          <span v-else>{{ formatPHP(-remaining) }} {{ t('split.over') }}</span>
        </div>
      </div>

      <!-- PASALO: ratio / shares -->
      <div v-if="form.splitMode === 'shares'" class="split-subform">
        <ul class="split-member-list" role="list">
          <li v-for="m in members" :key="m.profile_id" class="split-member-row">
            <MemberAvatar :name="m.display_name" size="sm" />
            <span class="split-member-name">
              {{
                m.profile_id === currentUserId
                  ? `${m.display_name} (${t('expense.you')})`
                  : m.display_name
              }}
            </span>
            <div class="split-weight-wrap">
              <button
                type="button"
                class="split-stepper"
                :aria-label="`Decrease ${m.display_name} share`"
                :disabled="(form.weights[m.profile_id] ?? 1) <= 0"
                @click="adjustWeight(m.profile_id, -1)"
                >−</button
              >
              <span class="split-weight-val">{{
                form.weights[m.profile_id] ?? 1
              }}</span>
              <button
                type="button"
                class="split-stepper"
                :aria-label="`Increase ${m.display_name} share`"
                @click="adjustWeight(m.profile_id, 1)"
                >+</button
              >
            </div>
            <span class="split-computed-amount">
              {{
                computedShares[m.profile_id]
                  ? formatPHP(computedShares[m.profile_id]!)
                  : '—'
              }}
            </span>
          </li>
        </ul>
      </div>

      <!-- PER ITEM: line items, assign each to members -->
      <div v-if="form.splitMode === 'item'" class="split-subform">
        <p class="split-subform__hint">{{ t('split.perItemHint') }}</p>
        <ul class="item-list" role="list">
          <li
            v-for="(line, idx) in form.lineItems"
            :key="line.id"
            class="item-row"
          >
            <div class="item-row__top">
              <input
                v-model="line.description"
                type="text"
                class="gala-input item-desc"
                :placeholder="t('split.itemDescPlaceholder')"
                :aria-label="t('split.itemDescAria', { n: idx + 1 })"
                maxlength="60"
              />
              <div class="item-amount-wrap">
                <span class="split-currency" aria-hidden="true">₱</span>
                <input
                  type="tel"
                  inputmode="decimal"
                  :value="toDisplay(line.amountCentavos)"
                  class="split-amount-input"
                  :aria-label="t('split.itemAmountAria', { n: idx + 1 })"
                  @input="
                    e =>
                      (line.amountCentavos = Math.round(
                        (parseFloat(
                          (e.target as HTMLInputElement).value.replace(
                            /[^\d.]/g,
                            ''
                          )
                        ) || 0) * 100
                      ))
                  "
                />
              </div>
              <button
                type="button"
                class="item-remove"
                :aria-label="t('split.removeItem')"
                @click="removeLineItem(line.id)"
              >
                <span class="ms ms--sm" aria-hidden="true">close</span>
              </button>
            </div>
            <div
              class="item-row__members"
              role="group"
              :aria-label="t('split.itemMembersAria')"
            >
              <button
                v-for="m in attendingMembers"
                :key="m.profile_id"
                type="button"
                class="item-member-chip"
                :class="{
                  'item-member-chip--on': line.memberIds.includes(m.profile_id)
                }"
                :aria-pressed="line.memberIds.includes(m.profile_id)"
                @click="toggleItemMember(line, m.profile_id)"
              >
                {{
                  m.profile_id === currentUserId
                    ? t('expense.you')
                    : m.display_name
                }}
              </button>
            </div>
          </li>
        </ul>
        <button type="button" class="item-add-btn" @click="addLineItem">
          <span class="ms ms--sm" aria-hidden="true">add</span>
          {{ t('split.addItem') }}
        </button>
        <div
          class="split-remaining"
          :class="{
            'split-remaining--ok':
              lineItemsRemaining === 0 && form.lineItems.length > 0,
            'split-remaining--warn': lineItemsRemaining > 0,
            'split-remaining--over': lineItemsRemaining < 0
          }"
        >
          <span class="ms ms--sm" aria-hidden="true">
            {{
              lineItemsRemaining === 0
                ? 'check_circle'
                : lineItemsRemaining > 0
                  ? 'info'
                  : 'warning'
            }}
          </span>
          <span v-if="lineItemsRemaining === 0 && form.lineItems.length > 0">{{
            t('split.balanced')
          }}</span>
          <span v-else-if="lineItemsRemaining > 0"
            >{{ formatPHP(lineItemsRemaining) }}
            {{ t('split.unassigned') }}</span
          >
          <span v-else-if="lineItemsRemaining < 0"
            >{{ formatPHP(-lineItemsRemaining) }} {{ t('split.over') }}</span
          >
          <span v-else>{{ t('split.noItems') }}</span>
        </div>
      </div>

      <!-- EXCLUSION: skip people from an equal split -->
      <div v-if="form.splitMode === 'exclusion'" class="split-subform">
        <p class="split-subform__hint">{{ t('split.exclusionHint') }}</p>
        <ul class="split-member-list" role="list">
          <li
            v-for="m in attendingMembers"
            :key="m.profile_id"
            class="split-member-row split-exc-row"
          >
            <input
              :id="`exc-${m.profile_id}`"
              type="checkbox"
              class="disc-check"
              :checked="form.skipIds.includes(m.profile_id)"
              @change="
                form.skipIds.includes(m.profile_id)
                  ? (form.skipIds = form.skipIds.filter(
                      x => x !== m.profile_id
                    ))
                  : (form.skipIds = [...form.skipIds, m.profile_id])
              "
            />
            <label
              :for="`exc-${m.profile_id}`"
              class="split-member-name split-exc-label"
            >
              {{
                m.profile_id === currentUserId
                  ? `${m.display_name} (${t('expense.you')})`
                  : m.display_name
              }}
            </label>
            <select
              v-if="
                form.skipIds.includes(m.profile_id) &&
                form.skipOverflow === 'partner'
              "
              v-model="form.partnerMap[m.profile_id]"
              class="gala-input gala-select split-partner-select"
              :aria-label="t('split.partnerFor', { name: m.display_name })"
            >
              <option value="">{{ t('split.partnerPick') }}</option>
              <option
                v-for="p in attendingMembers.filter(
                  x =>
                    x.profile_id !== m.profile_id &&
                    !form.skipIds.includes(x.profile_id)
                )"
                :key="p.profile_id"
                :value="p.profile_id"
              >
                {{ p.display_name }}
              </option>
            </select>
          </li>
        </ul>
        <div
          class="exc-overflow"
          role="radiogroup"
          :aria-label="t('split.overflowLabel')"
        >
          <label class="exc-overflow__opt">
            <input type="radio" value="spread" v-model="form.skipOverflow" />
            {{ t('split.overflowSpread') }}
          </label>
          <label class="exc-overflow__opt">
            <input type="radio" value="partner" v-model="form.skipOverflow" />
            {{ t('split.overflowPartner') }}
          </label>
        </div>
      </div>

      <!-- PASALO (kontri): voluntary pledges per person -->
      <div v-if="form.splitMode === 'pasalo'" class="split-subform">
        <p class="split-subform__hint">{{ t('split.pasaloHint') }}</p>
        <ul class="split-member-list" role="list">
          <li
            v-for="m in attendingMembers"
            :key="m.profile_id"
            class="split-member-row"
          >
            <MemberAvatar :name="m.display_name" size="sm" />
            <span class="split-member-name">
              {{
                m.profile_id === currentUserId
                  ? `${m.display_name} (${t('expense.you')})`
                  : m.display_name
              }}
            </span>
            <div class="split-amount-wrap">
              <span class="split-currency" aria-hidden="true">₱</span>
              <input
                type="tel"
                inputmode="decimal"
                :value="toDisplay(form.pledges[m.profile_id] ?? 0)"
                class="split-amount-input"
                :aria-label="t('split.pledgeAria', { name: m.display_name })"
                @input="
                  e =>
                    (form.pledges[m.profile_id] = Math.round(
                      (parseFloat(
                        (e.target as HTMLInputElement).value.replace(
                          /[^\d.]/g,
                          ''
                        )
                      ) || 0) * 100
                    ))
                "
              />
            </div>
          </li>
        </ul>
        <div
          class="pledge-bar"
          role="progressbar"
          :aria-valuenow="pledgeRatio"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-label="t('split.pledgeBarAria')"
        >
          <div
            class="pledge-bar__fill"
            :class="{
              'pledge-bar__fill--full':
                totalPledgedCentavos >= form.amountCentavos &&
                form.amountCentavos > 0
            }"
            :style="{ width: pledgeRatio + '%' }"
          />
        </div>
        <p
          class="pledge-status"
          :class="{
            'pledge-status--full':
              totalPledgedCentavos === form.amountCentavos &&
              form.amountCentavos > 0,
            'pledge-status--over': totalPledgedCentavos > form.amountCentavos
          }"
        >
          <span class="ms ms--sm" aria-hidden="true">
            {{
              totalPledgedCentavos === form.amountCentavos
                ? 'check_circle'
                : totalPledgedCentavos > form.amountCentavos
                  ? 'warning'
                  : 'savings'
            }}
          </span>
          {{
            t('split.pledgedOf', {
              pledged: formatPHP(totalPledgedCentavos),
              total: formatPHP(form.amountCentavos)
            })
          }}
        </p>
      </div>

      <!-- ROOM COUNT: per-room split (fallback until Data 5d rooms ship) -->
      <div v-if="form.splitMode === 'roomCount'" class="split-subform">
        <p class="split-subform__hint">{{ t('split.roomCountHint') }}</p>
        <div class="room-count-row">
          <label class="add-label--sm" for="exp-rooms">{{
            t('split.roomCountLabel')
          }}</label>
          <input
            id="exp-rooms"
            v-model.number="form.roomCount"
            type="number"
            class="gala-input room-count-input"
            min="1"
            max="20"
            step="1"
            inputmode="numeric"
          />
          <span
            class="room-cost-hint"
            v-if="form.amountCentavos > 0 && form.roomCount > 0"
          >
            ≈
            {{
              formatPHP(
                Math.floor(form.amountCentavos / Math.max(1, form.roomCount))
              )
            }}
            {{ t('split.perRoom') }}
          </span>
        </div>
        <div
          v-for="(room, idx) in form.roomMembers"
          :key="`room-${idx}`"
          class="room-slot"
        >
          <span class="room-slot__label">{{
            t('split.roomN', { n: idx + 1 })
          }}</span>
          <div
            class="item-row__members"
            role="group"
            :aria-label="t('split.roomMembersAria', { n: idx + 1 })"
          >
            <button
              v-for="m in attendingMembers"
              :key="m.profile_id"
              type="button"
              class="item-member-chip"
              :class="{ 'item-member-chip--on': room.includes(m.profile_id) }"
              :aria-pressed="room.includes(m.profile_id)"
              @click="toggleRoomMember(idx, m.profile_id)"
            >
              {{
                m.profile_id === currentUserId
                  ? t('expense.you')
                  : m.display_name
              }}
            </button>
          </div>
        </div>
        <p class="pera-caveat">{{ t('split.roomCountCaveat') }}</p>
      </div>

      <!-- LIBRE: one person treats -->
      <div v-if="form.splitMode === 'libre'" class="split-subform">
        <p class="split-subform__hint">{{ t('split.whoTreats') }}</p>
        <ul
          class="split-member-list"
          role="radiogroup"
          :aria-label="t('split.whoTreats')"
        >
          <li
            v-for="m in members"
            :key="m.profile_id"
            class="split-member-row split-libre-row"
          >
            <label class="split-libre-label">
              <input
                type="radio"
                :value="m.profile_id"
                v-model="form.treaterId"
                class="split-radio"
                :aria-label="m.display_name"
              />
              <MemberAvatar :name="m.display_name" size="sm" />
              <span class="split-member-name">
                {{
                  m.profile_id === currentUserId
                    ? `${m.display_name} (${t('expense.you')})`
                    : m.display_name
                }}
              </span>
            </label>
          </li>
        </ul>
        <div class="split-subform--info">
          <span class="ms ms--sm" aria-hidden="true">volunteer_activism</span>
          {{ treaterName }} {{ t('split.libreInfo') }}
        </div>
      </div>

      <!-- Discounts (voucher + senior/PWD) — only on equal split -->
      <div v-if="form.splitMode === 'equal'" class="add-field">
        <button
          type="button"
          class="disc-toggle"
          :aria-expanded="showDiscounts"
          @click="showDiscounts = !showDiscounts"
        >
          <span class="ms ms--sm" aria-hidden="true">
            {{ showDiscounts ? 'expand_less' : 'local_offer' }}
          </span>
          {{ t('discount.title') }}
          <span v-if="hasActiveDiscount" class="disc-toggle__badge">{{
            t('discount.active')
          }}</span>
        </button>

        <div v-if="showDiscounts" class="disc-panel">
          <!-- Voucher -->
          <label class="disc-label" for="disc-voucher">{{
            t('discount.voucher')
          }}</label>
          <div class="disc-voucher-row">
            <input
              id="disc-voucher"
              v-model.number="voucherPesos"
              type="number"
              class="gala-input disc-input"
              min="0"
              step="1"
              inputmode="numeric"
              :disabled="saving"
              :placeholder="t('discount.voucherPlaceholder')"
            />
            <select
              v-model="form.voucherTargetId"
              class="gala-input gala-select disc-select"
              :disabled="saving || voucherPesos === 0"
              :aria-label="t('discount.voucherTarget')"
            >
              <option value="">{{ t('discount.voucherSpread') }}</option>
              <option
                v-for="m in members"
                :key="m.profile_id"
                :value="m.profile_id"
              >
                {{
                  m.profile_id === currentUserId
                    ? `${m.display_name} (${t('expense.you')})`
                    : m.display_name
                }}
              </option>
            </select>
          </div>

          <!-- Senior / PWD -->
          <label class="disc-label">{{ t('discount.seniorPWD') }}</label>
          <ul class="disc-member-list" role="list">
            <li
              v-for="m in members"
              :key="m.profile_id"
              class="disc-member-row"
            >
              <input
                :id="`disc-sr-${m.profile_id}`"
                v-model="form.seniorPWDIds"
                type="checkbox"
                :value="m.profile_id"
                class="disc-check"
                :disabled="saving"
              />
              <label :for="`disc-sr-${m.profile_id}`" class="disc-member-label">
                {{
                  m.profile_id === currentUserId
                    ? `${m.display_name} (${t('expense.you')})`
                    : m.display_name
                }}
              </label>
            </li>
          </ul>

          <p class="disc-hint">{{ t('discount.hint') }}</p>
        </div>
      </div>

      <!-- Partial attendance (5f-7) — who was here for this expense? -->
      <div class="add-field">
        <button
          type="button"
          class="disc-toggle"
          :aria-expanded="showAttendance"
          @click="showAttendance = !showAttendance"
        >
          <span class="ms ms--sm" aria-hidden="true">
            {{ showAttendance ? 'expand_less' : 'people' }}
          </span>
          {{ t('split.whoWasHere') }}
          <span
            v-if="form.attendingIds.length !== members.length"
            class="disc-toggle__badge"
            >{{ form.attendingIds.length }}/{{ members.length }}</span
          >
        </button>
        <div v-if="showAttendance" class="disc-panel">
          <p class="disc-hint">{{ t('split.whoWasHereHint') }}</p>
          <ul class="disc-member-list" role="list">
            <li
              v-for="m in members"
              :key="m.profile_id"
              class="disc-member-row"
            >
              <input
                :id="`att-${m.profile_id}`"
                type="checkbox"
                class="disc-check"
                :checked="form.attendingIds.includes(m.profile_id)"
                @change="
                  form.attendingIds.includes(m.profile_id)
                    ? (form.attendingIds = form.attendingIds.filter(
                        x => x !== m.profile_id
                      ))
                    : (form.attendingIds = [...form.attendingIds, m.profile_id])
                "
              />
              <label :for="`att-${m.profile_id}`" class="disc-member-label">
                {{
                  m.profile_id === currentUserId
                    ? `${m.display_name} (${t('expense.you')})`
                    : m.display_name
                }}
              </label>
            </li>
          </ul>
        </div>
      </div>

      <!-- Group units (5f-4) — couple / family linking -->
      <div class="add-field">
        <button
          type="button"
          class="disc-toggle"
          :aria-expanded="showGroupUnits"
          @click="showGroupUnits = !showGroupUnits"
        >
          <span class="ms ms--sm" aria-hidden="true">
            {{ showGroupUnits ? 'expand_less' : 'family_restroom' }}
          </span>
          {{ t('split.groupUnits') }}
          <span v-if="form.groupUnits.length > 0" class="disc-toggle__badge">{{
            form.groupUnits.length
          }}</span>
        </button>
        <div v-if="showGroupUnits" class="disc-panel">
          <p class="disc-hint">{{ t('split.groupUnitsHint') }}</p>
          <div
            v-for="(unit, uIdx) in form.groupUnits"
            :key="`gu-${uIdx}`"
            class="group-unit"
          >
            <div class="group-unit__header">
              <span class="group-unit__label">{{
                t('split.unitN', { n: uIdx + 1 })
              }}</span>
              <button
                type="button"
                class="group-unit__remove"
                :aria-label="t('split.removeUnit')"
                @click="removeGroupUnit(uIdx)"
              >
                <span class="ms ms--sm" aria-hidden="true">close</span>
              </button>
            </div>
            <div
              class="item-row__members"
              role="group"
              :aria-label="t('split.unitMembersAria')"
            >
              <button
                v-for="m in attendingMembers"
                :key="m.profile_id"
                type="button"
                class="item-member-chip"
                :class="{
                  'item-member-chip--on': unit.includes(m.profile_id),
                  'item-member-chip--disabled':
                    !unit.includes(m.profile_id) &&
                    memberInAnyGroup(m.profile_id, uIdx)
                }"
                :aria-pressed="unit.includes(m.profile_id)"
                :disabled="
                  !unit.includes(m.profile_id) &&
                  memberInAnyGroup(m.profile_id, uIdx)
                "
                @click="toggleGroupMember(uIdx, m.profile_id)"
              >
                {{
                  m.profile_id === currentUserId
                    ? t('expense.you')
                    : m.display_name
                }}
              </button>
            </div>
          </div>
          <button type="button" class="item-add-btn" @click="startGroupUnit">
            <span class="ms ms--sm" aria-hidden="true">add_link</span>
            {{ t('split.addUnit') }}
          </button>

          <!-- Kids pay 0 -->
          <label class="disc-label" style="margin-top: 8px">{{
            t('split.kidsLabel')
          }}</label>
          <ul class="disc-member-list" role="list">
            <li
              v-for="m in attendingMembers"
              :key="`kid-${m.profile_id}`"
              class="disc-member-row"
            >
              <input
                :id="`kid-${m.profile_id}`"
                type="checkbox"
                class="disc-check"
                :checked="form.kidsIds.includes(m.profile_id)"
                @change="toggleKid(m.profile_id)"
              />
              <label :for="`kid-${m.profile_id}`" class="disc-member-label">
                {{
                  m.profile_id === currentUserId
                    ? `${m.display_name} (${t('expense.you')})`
                    : m.display_name
                }}
              </label>
            </li>
          </ul>
          <p class="disc-hint">{{ t('split.kidsHint') }}</p>
        </div>
      </div>

      <!-- Add-ons (5f-9) — service charge, tax, tip -->
      <div class="add-field">
        <button
          type="button"
          class="disc-toggle"
          :aria-expanded="showAddOns"
          @click="showAddOns = !showAddOns"
        >
          <span class="ms ms--sm" aria-hidden="true">
            {{ showAddOns ? 'expand_less' : 'receipt_long' }}
          </span>
          {{ t('split.addOns') }}
          <span
            v-if="
              form.serviceChargePct > 0 ||
              form.taxPct > 0 ||
              form.tipCentavos > 0
            "
            class="disc-toggle__badge"
            >{{ t('discount.active') }}</span
          >
        </button>
        <div v-if="showAddOns" class="disc-panel">
          <div class="addon-grid">
            <div class="addon-col">
              <label class="add-label--sm" for="addon-svc">{{
                t('split.serviceCharge')
              }}</label>
              <div class="addon-input-wrap">
                <input
                  id="addon-svc"
                  v-model.number="form.serviceChargePct"
                  type="number"
                  min="0"
                  max="30"
                  step="0.5"
                  inputmode="decimal"
                  class="gala-input addon-input"
                />
                <span class="addon-input-unit" aria-hidden="true">%</span>
              </div>
            </div>
            <div class="addon-col">
              <label class="add-label--sm" for="addon-tax">{{
                t('split.tax')
              }}</label>
              <div class="addon-input-wrap">
                <input
                  id="addon-tax"
                  v-model.number="form.taxPct"
                  type="number"
                  min="0"
                  max="30"
                  step="0.5"
                  inputmode="decimal"
                  class="gala-input addon-input"
                />
                <span class="addon-input-unit" aria-hidden="true">%</span>
              </div>
            </div>
            <div class="addon-col">
              <label class="add-label--sm" for="addon-tip">{{
                t('split.tip')
              }}</label>
              <div class="addon-input-wrap">
                <span
                  class="addon-input-unit addon-input-unit--leading"
                  aria-hidden="true"
                  >₱</span
                >
                <input
                  id="addon-tip"
                  v-model.number="tipPesos"
                  type="number"
                  min="0"
                  step="1"
                  inputmode="numeric"
                  class="gala-input addon-input addon-input--leading"
                />
              </div>
            </div>
          </div>
          <p class="disc-hint">{{ t('split.addOnsHint') }}</p>
        </div>
      </div>

      <!-- Error -->
      <p v-if="saveError" class="add-error" role="alert">{{ saveError }}</p>

      <!-- Actions -->
      <div class="add-sheet__actions">
        <button
          type="button"
          class="gala-btn gala-btn--outline"
          :disabled="saving"
          @click="emit('update:modelValue', false)"
        >
          {{ t('trip.create.cancel') }}
        </button>
        <button
          type="button"
          class="gala-btn gala-btn--primary"
          :disabled="saving || !canSave"
          @click="handleSave"
        >
          {{
            saving
              ? t('pera.addExpense.saving')
              : isEditMode
                ? t('pera.editExpense.cta')
                : t('pera.addExpense.cta')
          }}
        </button>
      </div>

      <!-- Delete (edit mode only) -->
      <button
        v-if="isEditMode"
        type="button"
        class="add-sheet__delete"
        :disabled="saving"
        @click="
          emit('deleted', props.expense!.id);
          emit('update:modelValue', false)
        "
      >
        <span class="ms ms--sm" aria-hidden="true">delete</span>
        {{ t('pera.editExpense.delete') }}
      </button>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { splitWeighted } from '@/engine/split/weighted'
import { splitMixedBill } from '@/engine'
import type { MixedBill } from '@/engine/types'
import {
  useExpenses,
  type SplitConfig,
  type DiscountConfig,
  type Expense
} from '@/composables/useExpenses'
import { useAI } from '@/composables/useAI'
import type { Member } from '@/composables/useMembers'
import AmountInput from '@/components/AmountInput.vue'
import CategoryChips from '@/components/CategoryChips.vue'
import MemberAvatar from '@/components/MemberAvatar.vue'
import { formatPHP } from '@/composables/useCurrency'
import { supabase } from '@/boot/supabase'

const props = defineProps<{
  modelValue: boolean
  tripId: string
  members: Member[]
  currentUserId: string
  /** When provided the sheet is in edit mode; form is pre-filled and save calls editExpense */
  expense?: Expense
}>()

const emit = defineEmits<{
  'update:modelValue': [v: boolean]
  saved: []
  deleted: [id: string]
}>()

const { t, locale } = useI18n()
const { addExpense, editExpense } = useExpenses()

const isEditMode = computed(() => !!props.expense)

type SplitMode =
  | 'equal'
  | 'item'
  | 'custom'
  | 'shares'
  | 'libre'
  | 'exclusion'
  | 'pasalo'
  | 'roomCount'

// Primary split modes shown above "More ways"
const PRIMARY_SPLIT_MODES = computed(() => [
  { value: 'equal' as SplitMode, icon: 'group', label: t('split.pantay') },
  { value: 'item' as SplitMode, icon: 'list_alt', label: t('split.perItem') }
])

// "More ways" modes live under a toggle
const MORE_SPLIT_MODES = computed(() => [
  { value: 'custom' as SplitMode, icon: 'edit', label: t('split.custom') },
  {
    value: 'shares' as SplitMode,
    icon: 'bar_chart',
    label: t('split.byShares')
  },
  { value: 'pasalo' as SplitMode, icon: 'savings', label: t('split.pasalo') },
  {
    value: 'exclusion' as SplitMode,
    icon: 'person_remove',
    label: t('split.exclusion')
  },
  {
    value: 'libre' as SplitMode,
    icon: 'volunteer_activism',
    label: t('split.libre')
  },
  { value: 'roomCount' as SplitMode, icon: 'bed', label: t('split.roomCount') }
])

const showMoreModes = ref(false)
const isMoreMode = computed(
  () => form.splitMode !== 'equal' && form.splitMode !== 'item'
)

interface LineItem {
  id: string
  description: string
  amountCentavos: number
  memberIds: string[]
}

const form = reactive({
  amountCentavos: 0,
  description: '',
  category: null as string | null,
  paidBy: props.currentUserId,
  splitMode: 'equal' as SplitMode,
  customAmounts: {} as Record<string, number>,
  weights: {} as Record<string, number>,
  treaterId: props.currentUserId,
  currency: 'PHP',
  exchangeRate: 1,
  voucherTargetId: '' as string,
  seniorPWDIds: [] as string[],

  // 5f-1 Per-item split: lines summed into a MixedBill
  lineItems: [] as LineItem[],

  // 5f-2 Exclusion split: who's skipped on an otherwise-equal line
  skipIds: [] as string[],
  skipOverflow: 'spread' as 'spread' | 'partner',
  partnerMap: {} as Record<string, string>,

  // 5f-3 Pasalo (kontri) pledges — voluntary contributions per person
  pledges: {} as Record<string, number>, // centavos

  // 5f-4 Group units: linked members (couple/family = 1 unit). Each sub-array is one unit.
  groupUnits: [] as string[][],
  // Kids pay 0: marked member IDs (within a group unit, children owe nothing)
  kidsIds: [] as string[],

  // 5f-7 Partial attendance — defaults to all members; toggled off = excluded.
  attendingIds: [] as string[],

  // 5f-8 Room-based lodging fallback (manual N rooms + per-room member picker)
  roomCount: 2,
  roomMembers: [] as string[][], // index = room, value = memberIds

  // 5f-9 Service charge / tax / tip add-ons (whole-bill proportional)
  serviceChargePct: 0,
  taxPct: 0,
  tipCentavos: 0
})

const CURRENCY_OPTIONS = [
  'PHP',
  'USD',
  'EUR',
  'JPY',
  'KRW',
  'THB',
  'SGD',
  'HKD',
  'MYR',
  'IDR',
  'VND',
  'TWD',
  'CNY',
  'AUD',
  'GBP'
]
const showCurrencyRow = ref(false)

// ── Discounts (voucher + senior/PWD) ─────────────────────────────────────────
const voucherPesos = ref(0)
const showDiscounts = ref(false)
const voucherCentavos = computed(() =>
  Math.max(0, Math.round(voucherPesos.value * 100))
)
const hasActiveDiscount = computed(
  () => voucherCentavos.value > 0 || form.seniorPWDIds.length > 0
)

// ── Phase 5f UI toggles ───────────────────────────────────────────────────────
const showAttendance = ref(false)
const showAddOns = ref(false)
const showGroupUnits = ref(false)
const tipPesos = ref(0)
const fxRateStatus = ref<null | 'fetching' | 'ok' | 'error'>(null)
const fxRateAsOf = ref<string | null>(null)

// ── 6c-3: Smart category (opt-in via useAI) ──────────────────────────────
// Fires on description blur when the category is still empty + AI is enabled.
// Keeps the suggestion non-destructive: prefills the chip but the user can
// tap any other category to override (CategoryChips is already two-way bound
// to form.category, so no extra handling needed).
const ai = useAI()
const smartCategoryText = ref('')
const CATEGORY_KEYS = ['food', 'transport', 'stay', 'activities', 'other']

async function maybeSmartCategorize() {
  if (!ai.enabled.value) return
  if (form.category) return
  const desc = form.description.trim()
  if (desc.length < 3) return
  const result = await ai.smartCategory(desc)
  if (!result.ok) return
  const suggested = result.value.toLowerCase().trim()
  if (!CATEGORY_KEYS.includes(suggested)) return
  if (form.category) return // user may have tapped during the roundtrip
  form.category = suggested
  smartCategoryText.value = t('ai.smartCat.suggested', {
    label: t(`category.${suggested}`)
  })
}

// 6c-4 Describe-with-AI: shown only when OCR couldn't prefill (low confidence
// or error). Reuses the receipt blob we already have in `pendingPhoto`.
const describing = ref(false)
const describeError = ref('')

async function describeReceiptWithAI() {
  if (!ai.enabled.value) return
  if (!pendingPhoto.value) return
  describing.value = true
  describeError.value = ''
  try {
    const dataUrl = await blobToDataUrl(pendingPhoto.value)
    const result = await ai.describeReceipt(
      dataUrl,
      pendingPhoto.value.type || 'image/jpeg'
    )
    if (!result.ok) {
      describeError.value =
        result.reason === 'rate_limited'
          ? t('ai.rateLimited')
          : t('ai.describeReceipt.error')
      return
    }
    const { amount_candidates, description_candidates } = result.value
    // Only fill empty fields so manual input isn't clobbered.
    if (form.amountCentavos === 0 && amount_candidates.length > 0) {
      const raw = amount_candidates[0]!.replace(/[^0-9.]/g, '')
      const n = parseFloat(raw)
      if (isFinite(n) && n > 0) form.amountCentavos = Math.round(n * 100)
    }
    if (!form.description.trim() && description_candidates.length > 0) {
      form.description = description_candidates[0]!.slice(0, 60)
    }
    ocrStatus.value = 'filled'
  } catch {
    describeError.value = t('ai.describeReceipt.error')
  } finally {
    describing.value = false
  }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('read failed'))
    reader.readAsDataURL(blob)
  })
}

// Pledged (pasalo) running total
const totalPledgedCentavos = computed(() => {
  let t = 0
  for (const v of Object.values(form.pledges)) t += Math.max(0, v)
  return t
})

const pledgeRatio = computed(() => {
  if (form.amountCentavos === 0) return 0
  return Math.min(
    100,
    Math.round((totalPledgedCentavos.value / form.amountCentavos) * 100)
  )
})

// Members who count for the current expense — "who was here?" picker filter.
const attendingMembers = computed(() => {
  const set = new Set(form.attendingIds)
  return props.members.filter(m => set.has(m.profile_id))
})

// Keep tipCentavos in sync with the display input
watch(tipPesos, v => {
  form.tipCentavos = Math.max(0, Math.round(v * 100))
})

const saving = ref(false)
const saveError = ref('')

// ── Receipt photo ───────────────────────────────────────────────────────────
const fileInput = ref<HTMLInputElement | null>(null)
const pendingPhoto = ref<Blob | null>(null)
const previewUrl = ref<string | null>(null)

// OCR state: null | 'reading' | 'filled' | 'low' | 'error'
const ocrStatus = ref<null | 'reading' | 'filled' | 'low' | 'error'>(null)

function triggerPhotoPick() {
  fileInput.value?.click()
}

async function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const compressed = await compressImage(file)
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  pendingPhoto.value = compressed
  previewUrl.value = URL.createObjectURL(compressed)
  void runOcr(compressed)
}

// On-device OCR via Tesseract.js (no API, free). Fails silently on any error —
// receipt photos are always editable per CLAUDE.md hard rule 1.
// 6c-2: when the UI locale is Filipino, run 'eng+fil' so Tagalog receipts
// (sari-sari, carinderia handwriting) parse better. The fil traineddata
// downloads on first use from tessdata.projectnaptha.com (already in CSP);
// cached by the browser afterward.
async function runOcr(blob: Blob) {
  ocrStatus.value = 'reading'
  try {
    const { recognize } = await import('tesseract.js')
    const langs = locale.value === 'fil' ? 'eng+fil' : 'eng'
    const { data } = await recognize(blob, langs, { logger: () => {} })
    const text = data.text ?? ''
    const confidence = data.confidence ?? 0

    if (confidence < 40) {
      ocrStatus.value = 'low'
      return
    }

    const prefilled = prefillFromOcr(text)
    ocrStatus.value = prefilled ? 'filled' : 'low'
  } catch {
    ocrStatus.value = 'error'
  }
}

// Extract amount + description candidates from raw OCR text.
// Pre-fills only empty fields so the user never loses manual input.
function prefillFromOcr(text: string): boolean {
  let didPrefill = false

  // Amount: look for the largest ₱/PHP/total pattern.
  const amountCandidates: number[] = []
  const lines = text.split(/\r?\n/)
  const amtRe =
    /(?:₱|PHP|P)?\s*([0-9]{1,3}(?:[,.][0-9]{3})*(?:[.,][0-9]{2})?)/gi
  const totalLineRe = /\b(total|amount due|grand total|total amount)\b/i

  for (const line of lines) {
    const matches = [...line.matchAll(amtRe)]
    for (const m of matches) {
      const raw = (m[1] ?? '').replace(/,/g, '')
      const n = parseFloat(raw)
      if (!isFinite(n) || n <= 0) continue
      // Weight "total" lines more heavily
      amountCandidates.push(totalLineRe.test(line) ? n * 1000 : n)
    }
  }
  if (amountCandidates.length > 0 && form.amountCentavos === 0) {
    const best = Math.max(...amountCandidates)
    const real = best >= 1000 ? best / 1000 : best
    form.amountCentavos = Math.round(real * 100)
    didPrefill = true
  }

  // Description: first non-empty line that isn't a date/amount/short tag.
  if (!form.description.trim()) {
    for (const raw of lines) {
      const line = raw.trim()
      if (line.length < 3 || line.length > 60) continue
      if (/^\d[\d\s:,\/.-]*$/.test(line)) continue
      if (/receipt|invoice|order|tel/i.test(line)) continue
      form.description = line.slice(0, 60)
      didPrefill = true
      break
    }
  }

  return didPrefill
}

function compressImage(file: File, maxDim = 1200): Promise<Blob> {
  return new Promise(resolve => {
    const img = new Image()
    const src = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(src)
      let { width, height } = img
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width)
          width = maxDim
        } else {
          width = Math.round((width * maxDim) / height)
          height = maxDim
        }
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      canvas.getContext('2d')!.drawImage(img, 0, 0, width, height)
      canvas.toBlob(blob => resolve(blob!), 'image/jpeg', 0.82)
    }
    img.src = src
  })
}

async function uploadReceiptPhoto(
  tripId: string,
  expenseId: string
): Promise<string | null> {
  if (!pendingPhoto.value) return null
  const path = `${tripId}/${expenseId}`
  const { error } = await supabase.storage
    .from('proof-photos')
    .upload(path, pendingPhoto.value, {
      contentType: 'image/jpeg',
      upsert: true
    })
  if (error) return null
  return supabase.storage.from('proof-photos').getPublicUrl(path).data.publicUrl
}

function clearPhoto() {
  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value)
    previewUrl.value = null
  }
  pendingPhoto.value = null
  ocrStatus.value = null
}

// Detect the split mode for an existing expense (best-effort; falls back to custom)
function detectSplitMode(expense: Expense): SplitMode {
  const n = props.members.length
  if (n === 0 || expense.expense_shares.length === 0) return 'equal'
  const perPerson = expense.amount_centavos / n
  const allEqual = expense.expense_shares.every(
    s => Math.abs(s.final_centavos - perPerson) <= 1
  )
  return allEqual ? 'equal' : 'custom'
}

// Reset / pre-fill form when dialog opens
watch(
  () => props.modelValue,
  open => {
    if (!open) {
      clearPhoto()
      return
    }
    saveError.value = ''
    showMoreModes.value = false

    if (props.expense) {
      // Edit mode — pre-fill from existing expense
      form.amountCentavos = props.expense.amount_centavos
      form.description = props.expense.description
      form.category = props.expense.category
      form.paidBy = props.expense.paid_by
      form.treaterId = props.expense.paid_by
      form.splitMode = detectSplitMode(props.expense)
      form.currency = props.expense.currency ?? 'PHP'
      form.exchangeRate = props.expense.exchange_rate ?? 1
      showCurrencyRow.value = form.currency !== 'PHP'

      // Discount pre-fill
      const vc = props.expense.voucher_centavos ?? 0
      voucherPesos.value = vc > 0 ? Math.round(vc / 100) : 0
      form.voucherTargetId = props.expense.voucher_target_id ?? ''
      form.seniorPWDIds = [
        ...(props.expense.discount_metadata?.seniorPwdIds ?? [])
      ]
      showDiscounts.value = vc > 0 || form.seniorPWDIds.length > 0

      initMemberData()
      if (form.splitMode === 'custom') {
        for (const share of props.expense.expense_shares) {
          form.customAmounts[share.profile_id] = share.final_centavos
        }
        showMoreModes.value = true
      }
    } else {
      // Add mode — blank form
      form.amountCentavos = 0
      form.description = ''
      form.category = null
      form.paidBy = props.currentUserId
      form.splitMode = 'equal'
      form.treaterId = props.currentUserId
      form.currency = 'PHP'
      form.exchangeRate = 1
      form.voucherTargetId = ''
      form.seniorPWDIds = []
      voucherPesos.value = 0
      showCurrencyRow.value = false
      showDiscounts.value = false
      initMemberData()
    }

    // Reset the Phase 5f state on every open (edit or add).
    // Edit mode doesn't yet reconstruct line items / pledges / etc. from the
    // persisted shares — keep the UI blank so a user editing an old expense
    // doesn't accidentally see the wrong sub-form.
    form.lineItems = []
    form.skipIds = []
    form.skipOverflow = 'spread'
    form.partnerMap = {}
    form.pledges = {}
    form.groupUnits = []
    form.kidsIds = []
    form.attendingIds = props.members.map(m => m.profile_id)
    form.roomCount = 2
    form.roomMembers = []
    form.serviceChargePct = 0
    form.taxPct = 0
    form.tipCentavos = 0
    showAttendance.value = false
    showAddOns.value = false
    showGroupUnits.value = false
    tipPesos.value = 0
    fxRateStatus.value = null
    fxRateAsOf.value = null
  }
)

// Also init when members change
watch(() => props.members, initMemberData, { immediate: true })

function initMemberData() {
  for (const m of props.members) {
    form.customAmounts[m.profile_id] ??= 0
    form.weights[m.profile_id] ??= 1
    form.pledges[m.profile_id] ??= 0
  }
  if (form.attendingIds.length === 0) {
    form.attendingIds = props.members.map(m => m.profile_id)
  }
}

// ── 5f-1 Per-item helpers ────────────────────────────────────────────────────
function addLineItem() {
  form.lineItems.push({
    id: `li-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    description: '',
    amountCentavos: 0,
    memberIds: attendingMembers.value.map(m => m.profile_id)
  })
}

function removeLineItem(id: string) {
  form.lineItems = form.lineItems.filter(l => l.id !== id)
}

function toggleItemMember(line: LineItem, profileId: string) {
  const idx = line.memberIds.indexOf(profileId)
  if (idx === -1) line.memberIds.push(profileId)
  else line.memberIds.splice(idx, 1)
}

const lineItemsTotal = computed(() =>
  form.lineItems.reduce((a, l) => a + l.amountCentavos, 0)
)
const lineItemsRemaining = computed(
  () => form.amountCentavos - lineItemsTotal.value
)

// ── 5f-4 Group units helpers ────────────────────────────────────────────────
function startGroupUnit() {
  form.groupUnits.push([])
}
function removeGroupUnit(idx: number) {
  form.groupUnits.splice(idx, 1)
}

function memberInAnyGroup(profileId: string, exceptIdx = -1): boolean {
  return form.groupUnits.some(
    (g, i) => i !== exceptIdx && g.includes(profileId)
  )
}

function toggleGroupMember(unitIdx: number, profileId: string) {
  const unit = form.groupUnits[unitIdx]
  if (!unit) return
  const pos = unit.indexOf(profileId)
  if (pos >= 0) {
    unit.splice(pos, 1)
    form.kidsIds = form.kidsIds.filter(k => k !== profileId)
  } else if (!memberInAnyGroup(profileId, unitIdx)) {
    unit.push(profileId)
  }
}

function toggleKid(profileId: string) {
  const idx = form.kidsIds.indexOf(profileId)
  if (idx >= 0) form.kidsIds.splice(idx, 1)
  else form.kidsIds.push(profileId)
}

// ── 5f-8 Room-count helpers ─────────────────────────────────────────────────
function ensureRoomSlots(n: number) {
  while (form.roomMembers.length < n) form.roomMembers.push([])
  while (form.roomMembers.length > n) form.roomMembers.pop()
}

function toggleRoomMember(roomIdx: number, profileId: string) {
  // Remove from every other room first (member can only be in one room)
  form.roomMembers.forEach((room, i) => {
    if (i !== roomIdx) {
      const pos = room.indexOf(profileId)
      if (pos >= 0) room.splice(pos, 1)
    }
  })
  const room = form.roomMembers[roomIdx]
  if (!room) return
  const pos = room.indexOf(profileId)
  if (pos >= 0) room.splice(pos, 1)
  else room.push(profileId)
}

watch(
  () => form.roomCount,
  n => {
    if (form.splitMode === 'roomCount') ensureRoomSlots(Math.max(1, n))
  }
)

// ── 5f-5 Multi-currency rate fetch ──────────────────────────────────────────
// Free, no key: open.er-api.com. Returns rates with USD base; we pivot to PHP.
// Cached in-memory for the session.
const fxCache = new Map<string, { rate: number; asOf: string }>()
async function fetchFxRate() {
  if (form.currency === 'PHP' || !form.currency) return
  const key = form.currency
  const cached = fxCache.get(key)
  if (cached) {
    form.exchangeRate = cached.rate
    fxRateAsOf.value = cached.asOf
    fxRateStatus.value = 'ok'
    return
  }
  fxRateStatus.value = 'fetching'
  try {
    const res = await fetch(`https://open.er-api.com/v6/latest/${key}`)
    if (!res.ok) throw new Error('fx http ' + res.status)
    const data = (await res.json()) as {
      rates?: Record<string, number>
      time_last_update_utc?: string
    }
    const phpRate = data.rates?.['PHP']
    if (!phpRate || phpRate <= 0) throw new Error('no php rate')
    const asOf = (data.time_last_update_utc ?? new Date().toUTCString()).slice(
      0,
      16
    )
    form.exchangeRate = Math.round(phpRate * 10000) / 10000
    fxRateAsOf.value = asOf
    fxCache.set(key, { rate: form.exchangeRate, asOf })
    fxRateStatus.value = 'ok'
  } catch {
    fxRateStatus.value = 'error'
  }
}

function onPayerChange() {
  if (form.splitMode === 'libre') {
    form.treaterId = form.paidBy
  }
}

function setSplitMode(mode: SplitMode) {
  form.splitMode = mode
  if (mode === 'libre') form.treaterId = form.paidBy
  if (mode === 'custom') distributeEqually()
  if (mode === 'item' && form.lineItems.length === 0) addLineItem()
  if (mode === 'roomCount') ensureRoomSlots(Math.max(1, form.roomCount))
  if (mode !== 'equal' && mode !== 'item') showMoreModes.value = true
  else showMoreModes.value = false
}

function toggleMoreModes() {
  if (showMoreModes.value && isMoreMode.value) return // keep open when a more-mode is active
  showMoreModes.value = !showMoreModes.value
}

function distributeEqually() {
  if (props.members.length === 0 || form.amountCentavos === 0) {
    for (const m of props.members) form.customAmounts[m.profile_id] = 0
    return
  }
  const base = Math.trunc(form.amountCentavos / props.members.length)
  const remainder = form.amountCentavos - base * props.members.length
  props.members.forEach((m, i) => {
    form.customAmounts[m.profile_id] = base + (i === 0 ? remainder : 0)
  })
}

// Watch amount change to re-distribute if in custom mode
watch(
  () => form.amountCentavos,
  () => {
    if (form.splitMode === 'custom') distributeEqually()
  }
)

// Computed values

const perPersonEqual = computed(() => {
  if (props.members.length === 0 || form.amountCentavos === 0) return 0
  return Math.round(form.amountCentavos / props.members.length)
})

const remaining = computed(() => {
  const assigned = Object.values(form.customAmounts).reduce((a, b) => a + b, 0)
  return form.amountCentavos - assigned
})

const remainingClass = computed(() => ({
  'split-remaining--ok': remaining.value === 0,
  'split-remaining--warn': remaining.value > 0,
  'split-remaining--over': remaining.value < 0
}))

const remainingIcon = computed(() => {
  if (remaining.value === 0) return 'check_circle'
  if (remaining.value > 0) return 'info'
  return 'warning'
})

const computedShares = computed(() => {
  const activeWeights: Record<string, number> = {}
  for (const m of props.members) {
    const w = form.weights[m.profile_id] ?? 1
    if (w > 0) activeWeights[m.profile_id] = w
  }
  if (form.amountCentavos === 0 || Object.keys(activeWeights).length === 0)
    return {}
  return splitWeighted(form.amountCentavos, activeWeights)
})

const treaterName = computed(() => {
  const m = props.members.find(m => m.profile_id === form.treaterId)
  if (!m) return '?'
  return m.profile_id === props.currentUserId
    ? t('expense.you')
    : m.display_name
})

const canSave = computed(() => {
  if (form.amountCentavos === 0 || !form.description.trim()) return false
  if (form.splitMode === 'custom' && remaining.value !== 0) return false
  if (form.splitMode === 'shares') {
    const totalWeight = Object.values(form.weights).reduce((a, b) => a + b, 0)
    if (totalWeight === 0) return false
  }
  if (form.splitMode === 'item') {
    if (form.lineItems.length === 0) return false
    if (lineItemsRemaining.value !== 0) return false
    if (
      form.lineItems.some(
        l => l.memberIds.length === 0 || l.amountCentavos <= 0
      )
    )
      return false
  }
  if (form.splitMode === 'pasalo') {
    if (totalPledgedCentavos.value !== form.amountCentavos) return false
  }
  if (form.splitMode === 'exclusion' && form.skipOverflow === 'partner') {
    if (form.skipIds.some(id => !form.partnerMap[id])) return false
  }
  if (form.splitMode === 'roomCount') {
    if (form.roomCount < 1) return false
    const assigned = new Set<string>()
    for (const r of form.roomMembers) r.forEach(id => assigned.add(id))
    if (assigned.size === 0) return false
  }
  return true
})

// Amount input helpers
function toDisplay(centavos: number): string {
  return centavos > 0 ? (centavos / 100).toFixed(2) : ''
}

function onCustomInput(e: Event, profileId: string) {
  const raw = (e.target as HTMLInputElement).value.replace(/[^\d.]/g, '')
  ;(e.target as HTMLInputElement).value = raw
  form.customAmounts[profileId] = Math.round((parseFloat(raw) || 0) * 100)
}

function onCustomBlur(e: Event, profileId: string) {
  const val = form.customAmounts[profileId] ?? 0
  ;(e.target as HTMLInputElement).value = val > 0 ? (val / 100).toFixed(2) : ''
}

function adjustWeight(profileId: string, delta: number) {
  const current = form.weights[profileId] ?? 1
  form.weights[profileId] = Math.max(0, current + delta)
}

// True when any Phase 5f modifier is in play on top of a base mode.
// Triggers engine-run-locally → custom shares so the composable gets final numbers.
const hasEngineOnlyModifiers = computed(
  () =>
    form.lineItems.length > 0 ||
    form.skipIds.length > 0 ||
    form.groupUnits.length > 0 ||
    form.kidsIds.length > 0 ||
    form.attendingIds.length !== props.members.length ||
    form.serviceChargePct > 0 ||
    form.taxPct > 0 ||
    form.tipCentavos > 0 ||
    form.splitMode === 'item' ||
    form.splitMode === 'exclusion' ||
    form.splitMode === 'pasalo' ||
    form.splitMode === 'roomCount'
)

function buildSplitConfig(): SplitConfig {
  // Engine-only modes + modifiers → compute locally, feed as custom.
  if (hasEngineOnlyModifiers.value || hasActiveDiscount.value) {
    return buildEngineCustomShares()
  }
  if (form.splitMode === 'custom') {
    return { mode: 'custom', customShares: { ...form.customAmounts } }
  }
  if (form.splitMode === 'shares') {
    return { mode: 'shares', weights: { ...form.weights } }
  }
  if (form.splitMode === 'libre') {
    return { mode: 'libre', treaterId: form.treaterId }
  }
  return { mode: 'equal' }
}

// Runs the full engine locally and returns shares as a custom map. Handles every
// Phase 5f modifier (line items, group units, exclusions, service/tax/tip,
// discounts). Any mode not caught here falls back to a single equal line.
function buildEngineCustomShares(): SplitConfig {
  const allMembers = props.members.map(m => m.profile_id)
  const attending =
    form.attendingIds.length > 0
      ? form.attendingIds.filter(id => allMembers.includes(id))
      : allMembers

  const lines: MixedBill['lines'] = []

  if (form.splitMode === 'item' && form.lineItems.length > 0) {
    // Each line item becomes its own BillLine split equally among its members.
    for (const li of form.lineItems) {
      const participants = li.memberIds.filter(id => attending.includes(id))
      if (participants.length === 0 || li.amountCentavos <= 0) continue
      lines.push({
        id: li.id,
        description: li.description,
        amountCentavos: li.amountCentavos,
        mode: 'equal',
        participants,
        skipOverflow: 'spread'
      })
    }
  } else if (form.splitMode === 'exclusion') {
    lines.push({
      id: 'excl-1',
      description: form.description || '',
      amountCentavos: form.amountCentavos,
      mode: 'exclusion',
      participants: attending,
      skipIds: [...form.skipIds],
      skipOverflow: form.skipOverflow,
      partnerMap: { ...form.partnerMap }
    })
  } else if (form.splitMode === 'pasalo') {
    // Pledges act as exact amounts per contributor. Anyone not pledging owes 0.
    const customShares: Record<string, number> = {}
    for (const id of attending)
      customShares[id] = Math.max(0, form.pledges[id] ?? 0)
    lines.push({
      id: 'pasalo-1',
      description: form.description || '',
      amountCentavos: form.amountCentavos,
      mode: 'custom',
      participants: attending,
      skipOverflow: 'spread',
      customShares
    })
  } else if (form.splitMode === 'roomCount') {
    // Split the bill into N equal room buckets, then each bucket equally among its members.
    const nRooms = Math.max(1, form.roomCount)
    const perRoom = Math.floor(form.amountCentavos / nRooms)
    const remainder = form.amountCentavos - perRoom * nRooms
    for (let i = 0; i < nRooms; i++) {
      const roomAmt = perRoom + (i === 0 ? remainder : 0)
      const occupants = (form.roomMembers[i] ?? []).filter(id =>
        attending.includes(id)
      )
      if (occupants.length === 0) continue
      lines.push({
        id: `room-${i}`,
        description: `${form.description || ''} · ${t('split.roomN', { n: i + 1 })}`,
        amountCentavos: roomAmt,
        mode: 'equal',
        participants: occupants,
        skipOverflow: 'spread'
      })
    }
  } else if (form.splitMode === 'custom') {
    lines.push({
      id: 'cust-1',
      description: form.description || '',
      amountCentavos: form.amountCentavos,
      mode: 'custom',
      participants: attending,
      skipOverflow: 'spread',
      customShares: { ...form.customAmounts }
    })
  } else if (form.splitMode === 'shares') {
    lines.push({
      id: 'shr-1',
      description: form.description || '',
      amountCentavos: form.amountCentavos,
      mode: 'shares',
      participants: attending,
      skipOverflow: 'spread',
      customShares: { ...form.weights }
    })
  } else if (form.splitMode === 'libre') {
    lines.push({
      id: 'libre-1',
      description: form.description || '',
      amountCentavos: form.amountCentavos,
      mode: 'libre',
      participants: attending,
      treaterId: form.treaterId,
      skipOverflow: 'spread'
    })
  } else {
    lines.push({
      id: 'eq-1',
      description: form.description || '',
      amountCentavos: form.amountCentavos,
      mode: 'equal',
      participants: attending,
      skipOverflow: 'spread'
    })
  }

  const bill: MixedBill = {
    id: 'tmp',
    lines,
    allParticipants: allMembers,
    serviceChargeCentavos:
      form.serviceChargePct > 0
        ? Math.round(form.amountCentavos * (form.serviceChargePct / 100))
        : 0,
    taxCentavos:
      form.taxPct > 0
        ? Math.round(form.amountCentavos * (form.taxPct / 100))
        : 0,
    tipCentavos: form.tipCentavos,
    seniorPWDIds: [...form.seniorPWDIds],
    voucherCentavos: voucherCentavos.value || undefined,
    voucherTargetId: form.voucherTargetId || null,
    roundingRule: 'peso',
    roundingAbsorberId: form.paidBy
  }

  const result = splitMixedBill(bill)
  const shares: Record<string, number> = {}
  for (const id of allMembers) shares[id] = 0
  for (const s of result) shares[s.profileId] = s.shareCentavos

  // Group units: redistribute within each unit — one head bears the unit's
  // whole burden, kids (opt-in) are forced to 0.
  for (const unit of form.groupUnits) {
    if (unit.length < 2) continue
    const headId = unit[0]!
    let sum = 0
    for (const id of unit) {
      sum += shares[id] ?? 0
      if (id !== headId) shares[id] = 0
    }
    shares[headId] = sum
  }
  // Kids pay 0: strip remaining to others proportionally
  if (form.kidsIds.length > 0) {
    let kidSum = 0
    for (const id of form.kidsIds) {
      kidSum += shares[id] ?? 0
      shares[id] = 0
    }
    if (kidSum > 0) {
      const adults = allMembers.filter(
        id => !form.kidsIds.includes(id) && (shares[id] ?? 0) > 0
      )
      const n = adults.length
      if (n > 0) {
        const perAdult = Math.floor(kidSum / n)
        const rem = kidSum - perAdult * n
        adults.forEach((id, i) => {
          shares[id] = (shares[id] ?? 0) + perAdult + (i === 0 ? rem : 0)
        })
      }
    }
  }

  return { mode: 'custom', customShares: shares }
}

// Voucher + senior/PWD go through the composable so the values persist on the
// expenses row (voucher_centavos, voucher_target_id, discount_metadata).
// Only applied on equal split for now (the engine supports more, UI doesn't).
function buildDiscountConfig(): DiscountConfig {
  if (form.splitMode !== 'equal' || !hasActiveDiscount.value) return {}
  return {
    voucherCentavos: voucherCentavos.value || undefined,
    voucherTargetId: form.voucherTargetId || null,
    seniorPwdIds:
      form.seniorPWDIds.length > 0 ? [...form.seniorPWDIds] : undefined
  }
}

async function handleSave() {
  saving.value = true
  saveError.value = ''

  if (isEditMode.value && props.expense) {
    const editSplitConfig = buildSplitConfig()

    const ok = await editExpense(
      props.expense.id,
      {
        description: form.description,
        category: form.category,
        amount_centavos: form.amountCentavos,
        paid_by: form.paidBy
      },
      props.members,
      editSplitConfig
    )
    saving.value = false
    if (!ok) {
      saveError.value = t('pera.editExpense.saveError')
      return
    }

    // Currency + discount columns aren't in editExpense's typed updates —
    // patch directly so BakitSheet can show them on next load.
    const patch: Record<string, unknown> = {}
    if (form.currency !== (props.expense.currency ?? 'PHP'))
      patch['currency'] = form.currency
    if (form.exchangeRate !== (props.expense.exchange_rate ?? 1))
      patch['exchange_rate'] = form.exchangeRate

    const discount = buildDiscountConfig()
    patch['voucher_centavos'] = discount.voucherCentavos ?? 0
    patch['voucher_target_id'] = discount.voucherTargetId ?? null
    patch['discount_metadata'] =
      discount.seniorPwdIds && discount.seniorPwdIds.length > 0
        ? { seniorPwdIds: discount.seniorPwdIds }
        : {}

    if (Object.keys(patch).length > 0) {
      await supabase.from('expenses').update(patch).eq('id', props.expense.id)
    }
    if (pendingPhoto.value) {
      const url = await uploadReceiptPhoto(props.tripId, props.expense.id)
      if (url) {
        const { error: urlErr } = await supabase
          .from('expenses')
          .update({ receipt_url: url })
          .eq('id', props.expense.id)
        if (urlErr) saveError.value = t('pera.addExpense.photoError')
      } else {
        saveError.value = t('pera.addExpense.photoError')
      }
    }
  } else {
    const discount = buildDiscountConfig()
    const exp = await addExpense(
      props.tripId,
      form.paidBy,
      form.amountCentavos,
      form.description,
      form.category,
      props.members,
      buildSplitConfig(),
      form.currency,
      form.exchangeRate,
      discount
    )
    saving.value = false
    if (!exp) {
      saveError.value = t('pera.addExpense.saveError')
      return
    }
    if (pendingPhoto.value) {
      const url = await uploadReceiptPhoto(props.tripId, exp.id)
      if (url) {
        const { error: urlErr } = await supabase
          .from('expenses')
          .update({ receipt_url: url })
          .eq('id', exp.id)
        if (urlErr) saveError.value = t('pera.addExpense.photoError')
      } else {
        saveError.value = t('pera.addExpense.photoError')
      }
    }
  }

  clearPhoto()
  emit('update:modelValue', false)
  emit('saved')
}
</script>

<style scoped lang="scss">
.add-sheet {
  border-radius: 24px !important;
  padding: 12px 20px 32px;
  background: var(--gala-papel);
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: 92vh;
  overflow-y: auto;
}

// Phase 8c: on desktop the sheet widens and the "More ways" fold-out expands
// by default (no space pressure). The grab-bar handle also hides — we are no
// longer dragging anything on a mouse-driven desktop.
@media (min-width: 1024px) {
  .add-sheet {
    width: min(640px, calc(100vw - 48px));
    padding: 20px 28px 32px;
    gap: 18px;
  }
  .add-sheet__handle {
    display: none;
  }
}

.add-sheet__handle {
  width: 36px;
  height: 4px;
  border-radius: 2px;
  background: var(--gala-card-border);
  align-self: center;
  margin-bottom: 4px;
}

.add-sheet__title {
  font-family: var(--gala-font-title);
  font-size: 1.375rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.add-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.add-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--gala-tinta);
}

.add-error {
  font-size: 0.875rem;
  color: var(--gala-danger-text);
  margin: 0;
}

.gala-select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24'%3E%3Cpath fill='%236B6458' d='M7 10l5 5 5-5z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  padding-right: 36px;
  cursor: pointer;
}

// Split mode chips
.split-mode-chips {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;

  &--more {
    padding: 8px 12px;
    background: var(--gala-canvas);
    border-radius: 10px;
    margin-top: -4px; // tighten gap to primary row
  }
}

.split-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 36px;
  padding: 0 14px;
  border-radius: 99px;
  border: 1.5px solid var(--gala-card-border);
  background: #fff;
  color: var(--gala-muted);
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    border-color 0.12s,
    background 0.12s,
    color 0.12s;

  &--active {
    border-color: var(--gala-tinta);
    background: var(--gala-tinta);
    color: #fff;
  }

  &--more {
    border-color: var(--gala-card-border);
    color: var(--gala-muted);
    background: #fff;
  }

  &--more-active {
    border-color: var(--gala-dagat);
    color: var(--gala-dagat);
  }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

// Sub-form container
.split-subform {
  background: #fff;
  border: 1.5px solid var(--gala-card-border);
  border-radius: 12px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;

  &--info {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.875rem;
    color: var(--gala-muted);
    background: none;
    border: none;
    padding: 4px 0;
    border-radius: 0;
  }
}

.split-subform__hint {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--gala-tinta);
  margin: 0;
}

.split-subform__per-person {
  font-family: var(--gala-font-money);
  color: var(--gala-dahon-text);
  font-weight: 600;
}

// Member rows
.split-member-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.split-member-row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  border-bottom: 1px solid var(--gala-card-border);

  &:last-child {
    border-bottom: none;
  }
}

.split-member-name {
  flex: 1;
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--gala-tinta);
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

// Custom amount input
.split-amount-wrap {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.split-currency {
  font-family: var(--gala-font-money);
  font-size: 0.875rem;
  color: var(--gala-muted);
}

.split-amount-input {
  width: 72px;
  height: 44px;
  padding: 0 8px;
  border: 1.5px solid var(--gala-card-border);
  border-radius: 8px;
  font-family: var(--gala-font-money);
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--gala-tinta);
  text-align: right;
  outline: none;
  background: var(--gala-papel);

  &:focus {
    border-color: var(--gala-dagat);
  }
}

// Remaining indicator
.split-remaining {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8125rem;
  font-weight: 600;
  padding: 4px 0;

  .ms {
    font-size: 16px !important;
  }

  &--ok {
    color: var(--gala-dahon-text);
  }
  &--warn {
    color: var(--gala-warn-text);
  }
  &--over {
    color: var(--gala-danger-text);
  }
}

// Shares stepper
.split-weight-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.split-stepper {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1.5px solid var(--gala-card-border);
  background: #fff;
  color: var(--gala-tinta);
  font-size: 1.125rem;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;

  &:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.split-weight-val {
  min-width: 24px;
  text-align: center;
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}

.split-computed-amount {
  font-family: var(--gala-font-money);
  font-size: 0.875rem;
  color: var(--gala-muted);
  flex-shrink: 0;
  min-width: 60px;
  text-align: right;
}

// Libre radio rows
.split-libre-row {
  border-bottom: 1px solid var(--gala-card-border);
  &:last-child {
    border-bottom: none;
  }
}

.split-libre-label {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  cursor: pointer;
  min-height: 44px;
}

.split-radio {
  width: 20px;
  height: 20px;
  accent-color: var(--gala-jeep);
  flex-shrink: 0;
}

// Actions row
.add-sheet__actions {
  display: flex;
  gap: 10px;
  margin-top: 4px;
  .gala-btn {
    flex: 1;
  }
}

// Receipt photo
.photo-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

// OCR status
.ocr-status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  color: var(--gala-muted);
  margin: 6px 0 0;

  .ms {
    color: inherit;
  }

  &--ok {
    color: var(--gala-dahon-text);
  }
  &--muted {
    color: var(--gala-muted);
  }
  &--err {
    color: var(--gala-danger-text);
  }
}

// 6c-3: Smart category hint
.smart-cat {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
  color: var(--gala-dahon-text);
  margin: 6px 0 0;

  .ms {
    color: inherit;
  }
}

// 6c-4: Describe-with-AI button
.describe-ai-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 14px;
  margin-top: 6px;
  border-radius: 10px;
  border: 1.5px solid var(--gala-dagat);
  background: rgba(42, 111, 191, 0.08);
  color: var(--gala-dagat);
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.photo-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 10px;
  border: 1.5px dashed var(--gala-card-border);
  background: #fff;
  color: var(--gala-muted);
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: border-color 0.12s;

  &:hover {
    border-color: var(--gala-muted);
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.photo-preview {
  width: 56px;
  height: 56px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
  border: 1px solid var(--gala-card-border);
}

.photo-input-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

.add-sheet__delete {
  align-self: center;
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: var(--gala-font-ui);
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--gala-danger-text);
  background: none;
  border: none;
  cursor: pointer;
  padding: 10px 12px;
  min-height: 44px;
  -webkit-tap-highlight-color: transparent;
  transition: opacity 0.15s;

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 3px;
    border-radius: 4px;
  }
}

// ── Currency (multi-currency expense) ─────────────────────────────────────────

.add-label__curr-chip {
  display: inline-block;
  font-family: var(--gala-font-money);
  font-size: 0.6875rem;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 99px;
  background: rgba(42, 111, 191, 0.12);
  color: var(--gala-dagat);
  margin-left: 6px;
  vertical-align: middle;
}

.add-label--sm {
  font-size: 0.6875rem;
  margin-bottom: 4px;
}

.add-currency-toggle {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--gala-muted);
  background: none;
  border: none;
  cursor: pointer;
  min-height: 36px;
  padding: 4px 0;
  margin-top: 4px;
  align-self: flex-start;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 4px;
  }
  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
}

.add-currency-row {
  display: flex;
  gap: 10px;
  margin-top: 4px;

  &__col {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
}

.add-currency-preview {
  font-family: var(--gala-font-money);
  font-size: 0.8125rem;
  color: var(--gala-muted);
  margin: 4px 0 0;
}

// ── Discount panel (voucher + senior/PWD) ─────────────────────────────────────

.disc-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--gala-muted);
  background: none;
  border: none;
  cursor: pointer;
  min-height: 36px;
  padding: 4px 0;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 4px;
  }

  &__badge {
    font-size: 0.6875rem;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 99px;
    background: var(--gala-araw);
    color: var(--gala-tinta);
    margin-left: 2px;
  }
}

.disc-panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  background: var(--gala-papel);
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
}

.disc-label {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.disc-voucher-row {
  display: flex;
  gap: 8px;
}

.disc-input {
  flex: 1;
  min-width: 0;
}
.disc-select {
  flex: 1.3;
  min-width: 0;
}

.disc-member-list {
  list-style: none;
  margin: 0;
  padding: 0;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 10px;
  overflow: hidden;
}

.disc-member-row {
  display: flex;
  align-items: center;
  padding: 6px 10px;
  min-height: 44px;
  border-bottom: 1px solid var(--gala-card-border);

  &:last-child {
    border-bottom: none;
  }
}

.disc-check {
  width: 18px;
  height: 18px;
  accent-color: var(--gala-tinta);
  flex-shrink: 0;
  margin-right: 10px;
}

.disc-member-label {
  flex: 1;
  font-family: var(--gala-font-ui);
  font-size: 0.875rem;
  color: var(--gala-tinta);
  cursor: pointer;
  min-height: 32px;
  display: flex;
  align-items: center;
}

.disc-hint {
  font-size: 0.75rem;
  color: var(--gala-muted);
  margin: 0;
}

// ── 5f-1 Per-item split ──────────────────────────────────────────────────────
.item-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.item-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px;
  background: var(--gala-papel);
  border: 1px solid var(--gala-card-border);
  border-radius: 10px;
}

.item-row__top {
  display: flex;
  align-items: center;
  gap: 8px;
}

.item-desc {
  flex: 1;
  min-width: 0;
}

.item-amount-wrap {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.item-remove {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid var(--gala-card-border);
  background: #fff;
  color: var(--gala-muted);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &:hover {
    color: var(--gala-danger-text);
    border-color: var(--gala-danger-text);
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.item-row__members {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.item-member-chip {
  min-height: 44px;
  padding: 0 12px;
  border-radius: 99px;
  border: 1.5px solid var(--gala-card-border);
  background: #fff;
  color: var(--gala-muted);
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    border-color 0.12s,
    background 0.12s,
    color 0.12s;

  &--on {
    border-color: var(--gala-tinta);
    background: var(--gala-tinta);
    color: #fff;
  }

  &--disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.item-add-btn {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 10px;
  border: 1.5px dashed var(--gala-card-border);
  background: #fff;
  color: var(--gala-muted);
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:hover {
    border-color: var(--gala-tinta);
    color: var(--gala-tinta);
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

// ── 5f-2 Exclusion ───────────────────────────────────────────────────────────
.split-exc-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 0;
}
.split-exc-label {
  cursor: pointer;
  flex: 1;
}
.split-partner-select {
  min-width: 140px;
  flex-shrink: 0;
}
.exc-overflow {
  display: flex;
  gap: 16px;
  padding-top: 6px;
  border-top: 1px solid var(--gala-card-border);
}
.exc-overflow__opt {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
  cursor: pointer;
  min-height: 44px;

  input[type='radio'] {
    accent-color: var(--gala-jeep);
    width: 18px;
    height: 18px;
  }
}

// ── 5f-3 Pasalo (kontri) bar ─────────────────────────────────────────────────
.pledge-bar {
  width: 100%;
  height: 10px;
  border-radius: 99px;
  background: var(--gala-card-border);
  overflow: hidden;
}
.pledge-bar__fill {
  height: 100%;
  background: var(--gala-araw);
  transition: width 0.18s ease-out;
  &--full {
    background: var(--gala-dahon-fill);
  }
}
.pledge-status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.875rem;
  font-weight: 600;
  margin: 0;
  color: var(--gala-muted);

  &--full {
    color: var(--gala-dahon-text);
  }
  &--over {
    color: var(--gala-danger-text);
  }

  .ms {
    font-size: 16px !important;
  }
}

// ── 5f-4 Group units ────────────────────────────────────────────────────────
.group-unit {
  padding: 8px 10px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 8px;
}
.group-unit__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.group-unit__label {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.group-unit__remove {
  width: 44px;
  height: 44px;
  border: none;
  background: none;
  cursor: pointer;
  color: var(--gala-muted);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    color: var(--gala-danger-text);
    background: var(--gala-papel);
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

// ── 5f-5 FX fetch ────────────────────────────────────────────────────────────
.rate-row {
  display: flex;
  gap: 6px;
  align-items: stretch;

  .gala-input {
    flex: 1;
    min-width: 0;
  }
}
.rate-fetch-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 44px;
  padding: 0 10px;
  border-radius: 8px;
  border: 1.5px solid var(--gala-card-border);
  background: #fff;
  color: var(--gala-muted);
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  flex-shrink: 0;

  &:hover {
    color: var(--gala-tinta);
    border-color: var(--gala-tinta);
  }
  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.rate-spin {
  animation: rate-rot 1s linear infinite;
}
@keyframes rate-rot {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .rate-spin {
    animation: none;
  }
}
.add-currency-preview--err {
  color: var(--gala-danger-text);
}

// ── 5f-8 Room count ──────────────────────────────────────────────────────────
.room-count-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.room-count-input {
  width: 72px;
  flex-shrink: 0;
}
.room-cost-hint {
  font-family: var(--gala-font-money);
  font-size: 0.8125rem;
  color: var(--gala-muted);
}
.room-slot {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px;
  background: var(--gala-papel);
  border: 1px solid var(--gala-card-border);
  border-radius: 10px;
}
.room-slot__label {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.pera-caveat {
  font-size: 0.75rem;
  color: var(--gala-muted);
  margin: 0;
}

// ── 5f-9 Add-ons grid ────────────────────────────────────────────────────────
.addon-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.addon-col {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.addon-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.addon-input {
  width: 100%;
  padding-right: 28px;
  min-height: 44px;

  &--leading {
    padding-right: 8px;
    padding-left: 28px;
  }
}
.addon-input-unit {
  position: absolute;
  right: 10px;
  font-family: var(--gala-font-money);
  color: var(--gala-muted);
  pointer-events: none;

  &--leading {
    left: 10px;
    right: auto;
  }
}
</style>
