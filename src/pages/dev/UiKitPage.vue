<template>
  <!-- Dev-only showcase for src/components/g/*. Not in production build:
       the route is only registered when import.meta.env.DEV is true.
       Sample content is hardcoded and mirrors design/ui-kit.html. -->
  <main class="kit">
    <h1 class="kit__h1">Gala UI kit</h1>

    <!-- GTopBar -->
    <section class="kit__card">
      <h2 class="kit__name">GTopBar</h2>
      <p class="kit__desc">Back or close, title, one action</p>
      <GTopBar title="Members · 8" :back-to="'#'" back-label="Back">
        <template #action>
          <GButton variant="gold" size="sm" icon-left="person_add">Invite</GButton>
        </template>
      </GTopBar>
    </section>

    <!-- GSectionLabel -->
    <section class="kit__card">
      <h2 class="kit__name">GSectionLabel</h2>
      <p class="kit__desc">Above every group</p>
      <GSectionLabel label="Kailangan ka" meta="2 items" />
    </section>

    <!-- GHeroCard -->
    <section class="kit__card">
      <h2 class="kit__name">GHeroCard</h2>
      <p class="kit__desc">
        One per screen. Ink border, 3×3 yellow offset shadow, no blur.
      </p>
      <div class="kit__pad">
        <GHeroCard label="Your part">
          <GMoney :centavos="186000" tone="owing" size="lg" />
          <template #action>
            <GButton variant="red">Pay Bea</GButton>
          </template>
        </GHeroCard>
      </div>
      <div class="kit__pad kit__pad--spaced">
        <GHeroCard label="Pick dates · closes Fri" meta="7/9 answered">
          <p class="kit__hero-note">Group comfort range shown here.</p>
        </GHeroCard>
      </div>
    </section>

    <!-- GListCard + GRow -->
    <section class="kit__card">
      <h2 class="kit__name">GListCard + GRow</h2>
      <p class="kit__desc">All lists. One white card, hairlines between rows.</p>
      <div class="kit__pad">
        <GListCard>
          <GRow title="Bea paid" subtitle="Lunch sa Kermit">
            <template #avatar>
              <span class="kit__avatar kit__avatar--gold" aria-hidden="true">BS</span>
            </template>
            <template #right>
              <GMoney :centavos="248000" size="md" />
            </template>
          </GRow>
          <GRow title="Migs paid" subtitle="Tricycle">
            <template #avatar>
              <span class="kit__avatar kit__avatar--dark" aria-hidden="true">MG</span>
            </template>
            <template #right>
              <GMoney :centavos="50000" size="md" />
            </template>
          </GRow>
        </GListCard>
      </div>
    </section>

    <!-- GButton -->
    <section class="kit__card">
      <h2 class="kit__name">GButton</h2>
      <p class="kit__desc">
        dark = main action, red = pay/add, gold = invite, line = second choice
      </p>
      <div class="kit__row">
        <GButton>Save</GButton>
        <GButton variant="red">Pay</GButton>
        <GButton variant="gold">Invite</GButton>
        <GButton variant="outline">Cancel</GButton>
      </div>
    </section>

    <!-- GChip -->
    <section class="kit__card">
      <h2 class="kit__name">GChip</h2>
      <p class="kit__desc">Filters and split modes</p>
      <div class="kit__row">
        <GChip label="Pantay" :active="true" />
        <GChip label="Per item" />
        <GChip label="More ways" />
      </div>
    </section>

    <!-- GSwitch -->
    <section class="kit__card">
      <h2 class="kit__name">GSwitch</h2>
      <p class="kit__desc">Settings rows</p>
      <div class="kit__pad">
        <GListCard>
          <GSwitch
            v-model="switchA"
            label="Members can invite"
            subtitle="Links need approval"
          />
          <GSwitch
            v-model="switchB"
            label="Only organizers edit"
            subtitle="Members edit their own"
          />
        </GListCard>
      </div>
    </section>

    <!-- GStatus -->
    <section class="kit__card">
      <h2 class="kit__name">GStatus</h2>
      <p class="kit__desc">Word plus colour, never colour alone</p>
      <div class="kit__row">
        <GStatus variant="verified" label="Verified" />
        <GStatus variant="marked-paid" label="Marked paid" />
        <GStatus variant="not-yet" label="Not yet" />
      </div>
    </section>

    <!-- GNote -->
    <section class="kit__card">
      <h2 class="kit__name">GNote</h2>
      <p class="kit__desc">Tips, warnings, good news</p>
      <div class="kit__stack">
        <GNote tone="info" icon="info">You can only see your own share.</GNote>
        <GNote tone="warning" icon="warning">Closes in 50 minutes.</GNote>
        <GNote tone="success" icon="check_circle">Fits Day 4.</GNote>
      </div>
    </section>

    <!-- GSegment -->
    <section class="kit__card">
      <h2 class="kit__name">GSegment</h2>
      <p class="kit__desc">Two to four views of one screen</p>
      <div class="kit__pad">
        <GSegment
          v-model="seg2"
          :options="[{ value: 'rooms', label: 'Rooms' }, { value: 'rides', label: 'Rides' }]"
          :ariaLabel="'Stay and rides'"
        />
      </div>
      <div class="kit__pad kit__pad--spaced">
        <GSegment
          v-model="seg4"
          :options="[
            { value: 'balances', label: 'Balances' },
            { value: 'gastos', label: 'Gastos' },
            { value: 'ambagan', label: 'Ambagan' },
            { value: 'budget', label: 'Budget' }
          ]"
          :ariaLabel="'Pera view'"
        />
      </div>
    </section>

    <!-- GMoney -->
    <section class="kit__card">
      <h2 class="kit__name">GMoney</h2>
      <p class="kit__desc">IBM Plex Mono. Big amounts use Bricolage.</p>
      <div class="kit__row">
        <GMoney :centavos="124000" size="md" />
        <GMoney :centavos="-186000" :signed="true" tone="owing" size="md" />
        <GMoney :centavos="45000" :signed="true" tone="owed" size="md" />
      </div>
      <div class="kit__row kit__row--spaced">
        <GMoney :centavos="186050" size="md" />
        <!-- Shows real centavos (.50) but hides .00 -->
        <GMoney :centavos="186000" size="md" />
      </div>
    </section>

    <!-- GStageStepper -->
    <section class="kit__card">
      <h2 class="kit__name">GStageStepper</h2>
      <p class="kit__desc">Six stages. Used by 2a, 3y, 4a, 7a.</p>
      <div class="kit__pad kit__pad--spaced">
        <GStageStepper current="decide" />
      </div>
      <div class="kit__pad kit__pad--spaced">
        <GStageStepper current="collect" />
      </div>
      <div class="kit__pad kit__pad--spaced">
        <GStageStepper current="settle" />
      </div>
    </section>

    <!-- TripHeader — compact, with headline, with eyebrow + headline + meta -->
    <section class="kit__card">
      <h2 class="kit__name">TripHeader</h2>
      <p class="kit__desc">
        Compact (3a / Pera / Chat / Mapa) vs expanded (2a / 4a / 5a / 7a).
      </p>

      <div class="kit__panel">
        <p class="kit__panel-label">Compact</p>
        <TripHeader name="Office Tropa" back-to="/" />
      </div>

      <div class="kit__panel">
        <p class="kit__panel-label">With headline + meta (4a)</p>
        <TripHeader
          name="Tropa ng UP"
          back-to="/"
          headline="SIARGAO SUMMER '27"
          meta="Apr 2–6 · 8 going · 23 araw na lang"
        />
      </div>

      <div class="kit__panel">
        <p class="kit__panel-label">With eyebrow + headline + meta (5a)</p>
        <TripHeader
          name="Tropa ng UP"
          back-to="/"
          eyebrow="Day 2 of 5 · Sat Apr 3"
          headline="Island hopping"
          meta="9:00 AM · Guyam pier"
        />
      </div>
    </section>

    <!-- GEmptyState — all nine from design/EMPTY_STATES.md -->
    <section class="kit__card">
      <h2 class="kit__name">GEmptyState</h2>
      <p class="kit__desc">
        Nine screens share one shape. Show after loading finishes with zero
        items. Hide filters and search. Members without permissions get
        different body copy.
      </p>

      <div class="kit__pad">
        <p class="kit__panel-label">6d · Pera, Balances</p>
        <GEmptyState
          icon="balance"
          title="Walang utang, walang problema"
          body="Balances show up after the first expense."
        >
          <GButton variant="red" icon-left="add">Add expense</GButton>
        </GEmptyState>
      </div>

      <div class="kit__pad kit__pad--spaced">
        <p class="kit__panel-label">6k · Pera, Gastos</p>
        <GEmptyState
          icon="receipt_long"
          title="Wala pang gastos"
          body="Log the first one. Three taps lang."
        >
          <GButton variant="red" icon-left="add">Add expense</GButton>
        </GEmptyState>
      </div>

      <div class="kit__pad kit__pad--spaced">
        <p class="kit__panel-label">4b · Ambagan</p>
        <GEmptyState
          icon="savings"
          title="Wala pang ambagan"
          body="Collect money before you book anything."
        >
          <GButton variant="dark" icon-left="savings">Set up ambagan</GButton>
        </GEmptyState>
      </div>

      <div class="kit__pad kit__pad--spaced">
        <p class="kit__panel-label">5c · Chat</p>
        <GEmptyState
          icon="forum"
          title="Tahimik pa dito"
          body="Say hi, or ask what time the ferry is."
        >
          <GButton variant="dark" icon-left="send">Send a message</GButton>
        </GEmptyState>
      </div>

      <div class="kit__pad kit__pad--spaced">
        <p class="kit__panel-label">1c · Inbox (no action)</p>
        <GEmptyState
          icon="inbox"
          title="Wala kang kailangang gawin"
          body="Payments, polls and invites will show here."
        />
      </div>

      <div class="kit__pad kit__pad--spaced">
        <p class="kit__panel-label">1j · Barkada</p>
        <GEmptyState
          icon="groups"
          title="Wala ka pang barkada"
          body="Make a group once, use it for every trip."
        >
          <GButton variant="dark" icon-left="add">New barkada</GButton>
        </GEmptyState>
      </div>

      <div class="kit__pad kit__pad--spaced">
        <p class="kit__panel-label">3b · Gawain</p>
        <GEmptyState
          icon="task_alt"
          title="Wala pang gagawin"
          body="List what needs booking, then share the load."
        >
          <GButton variant="dark" icon-left="add">Add a task</GButton>
        </GEmptyState>
      </div>

      <div class="kit__pad kit__pad--spaced">
        <p class="kit__panel-label">3c · Rooms</p>
        <GEmptyState
          icon="bed"
          title="Wala pang kwarto"
          body="Add rooms and Gala splits the cost by who sleeps where."
        >
          <GButton variant="dark" icon-left="add">Add a room</GButton>
        </GEmptyState>
      </div>

      <div class="kit__pad kit__pad--spaced">
        <p class="kit__panel-label">3g · Docs</p>
        <GEmptyState
          icon="folder_open"
          title="Wala pang files"
          body="Keep tickets, IDs and bookings here. They open offline."
        >
          <GButton variant="dark" icon-left="upload_file">Upload a file</GButton>
        </GEmptyState>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import GTopBar from '@/components/g/GTopBar.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GHeroCard from '@/components/g/GHeroCard.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'
import GButton from '@/components/g/GButton.vue'
import GChip from '@/components/g/GChip.vue'
import GSwitch from '@/components/g/GSwitch.vue'
import GStatus from '@/components/g/GStatus.vue'
import GNote from '@/components/g/GNote.vue'
import GSegment from '@/components/g/GSegment.vue'
import GMoney from '@/components/g/GMoney.vue'
import GStageStepper from '@/components/g/GStageStepper.vue'
import GEmptyState from '@/components/g/GEmptyState.vue'
import TripHeader from '@/components/TripHeader.vue'

const switchA = ref(true)
const switchB = ref(false)
const seg2 = ref<string>('rooms')
const seg4 = ref<string>('balances')
</script>

<style scoped lang="scss">
.kit {
  background: #ECE6D8;
  min-height: 100vh;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.kit__h1 {
  margin: 4px 4px 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 22px;
  color: var(--gala-tinta);
}
.kit__card {
  background: var(--gala-papel);
  border-radius: 18px;
  padding: 14px 0 18px;
}
.kit__name {
  margin: 0;
  padding: 0 20px;
  font-family: var(--gala-font-money);
  font-weight: 700;
  font-size: 13px;
  color: var(--gala-tinta);
}
.kit__desc {
  margin: 0 0 10px;
  padding: 0 20px;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 12px;
  line-height: 1.4;
  color: var(--gala-muted);
}
.kit__pad { margin: 10px 20px 0; }
.kit__pad--spaced { margin-top: 14px; }
.kit__row {
  padding: 0 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.kit__row--spaced { margin-top: 10px; }
.kit__stack {
  padding: 0 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 10px;
}

// Simple initials avatar for the list demo.
.kit__avatar {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 12px;
}
.kit__avatar--gold { background: var(--gala-araw); color: var(--gala-tinta); }
.kit__avatar--dark { background: var(--gala-tinta); color: var(--gala-papel); }

.kit__hero-note {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-size: 13px;
  color: var(--gala-muted);
}

// Panel wrapper for TripHeader demos — the component owns its own background,
// so we just border-box it inside the card.
.kit__panel { margin-top: 10px; }
.kit__panel-label {
  margin: 0 20px 6px;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 12px;
  color: var(--gala-muted);
}
.kit__panel :deep(.trip-head) {
  border-top: 1px solid var(--gala-card-border);
  border-bottom: 1px solid var(--gala-card-border);
}
</style>
