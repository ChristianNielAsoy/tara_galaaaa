<template>
  <!-- Dev-only mirror of design/screens/2e.png. Hardcoded sample.
       Availability · tap-to-paint grid. Day cells: ink = Free, dashed-gold
       on araw-light = Maybe, white border = untapped. Day 1 has a HOL mini
       sub-label for Labor Day. Legend row + Philippines-holiday hint note.
       Dark "Save my availability" CTA. -->
  <main class="s2e">
    <GTopBar title="When are you free?" back-icon="close" back-action />

    <p class="s2e__meta">Baguio Weekend · May 2027 · tap once = free, twice = maybe</p>

    <div class="s2e__grid" role="grid" aria-label="May 2027 availability">
      <span v-for="d in ['M','T','W','T','F','S','S']" :key="d + Math.random()" class="s2e__dow">{{ d }}</span>

      <!-- Offset: May 1 starts on Saturday (col 6) -->
      <div v-for="i in 5" :key="'o' + i" class="s2e__blank" />

      <div class="s2e__cell s2e__cell--on">
        <span>1</span>
        <span class="s2e__hol">HOL</span>
      </div>
      <div class="s2e__cell s2e__cell--on"><span>2</span></div>
      <div class="s2e__cell"><span>3</span></div>
      <div class="s2e__cell"><span>4</span></div>
      <div class="s2e__cell"><span>5</span></div>
      <div class="s2e__cell"><span>6</span></div>
      <div class="s2e__cell"><span>7</span></div>
      <div class="s2e__cell s2e__cell--on"><span>8</span></div>
      <div class="s2e__cell s2e__cell--on"><span>9</span></div>
      <div class="s2e__cell"><span>10</span></div>
      <div class="s2e__cell"><span>11</span></div>
      <div class="s2e__cell"><span>12</span></div>
      <div class="s2e__cell"><span>13</span></div>
      <div class="s2e__cell"><span>14</span></div>
      <div class="s2e__cell s2e__cell--on"><span>15</span></div>
      <div class="s2e__cell s2e__cell--on"><span>16</span></div>
      <div class="s2e__cell"><span>17</span></div>
      <div class="s2e__cell"><span>18</span></div>
      <div class="s2e__cell"><span>19</span></div>
      <div class="s2e__cell"><span>20</span></div>
      <div class="s2e__cell s2e__cell--maybe"><span>21</span></div>
      <div class="s2e__cell s2e__cell--on"><span>22</span></div>
      <div class="s2e__cell s2e__cell--on"><span>23</span></div>
      <div class="s2e__cell s2e__cell--on"><span>24</span></div>
      <div class="s2e__cell"><span>25</span></div>
      <div class="s2e__cell"><span>26</span></div>
      <div class="s2e__cell"><span>27</span></div>
      <div class="s2e__cell s2e__cell--maybe"><span>28</span></div>
      <div class="s2e__cell s2e__cell--on"><span>29</span></div>
      <div class="s2e__cell s2e__cell--on"><span>30</span></div>
    </div>

    <div class="s2e__legend">
      <span class="s2e__legend-item">
        <span class="s2e__chip s2e__chip--on" aria-hidden="true" />
        Free
      </span>
      <span class="s2e__legend-item">
        <span class="s2e__chip s2e__chip--maybe" aria-hidden="true" />
        Maybe
      </span>
    </div>

    <GNote tone="warning" icon="celebration" class="s2e__hint">
      May 1 is Labor Day. Long weekend Apr 30 – May 2?
    </GNote>

    <footer class="s2e__footer">
      <GButton variant="dark" size="lg" block>Save my availability</GButton>
    </footer>
  </main>
</template>

<script setup lang="ts">
import GTopBar from '@/components/g/GTopBar.vue'
import GButton from '@/components/g/GButton.vue'
import GNote from '@/components/g/GNote.vue'
</script>

<style scoped lang="scss">
.s2e {
  background: var(--gala-papel);
  min-height: 100vh;
  padding-bottom: 128px;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  position: relative;
}

.s2e__meta {
  margin: 0;
  padding: 6px 20px 0;
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}

.s2e__grid {
  margin: 16px 20px 0;
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 5px;
}
.s2e__dow {
  text-align: center;
  font-weight: 700;
  font-size: 0.75rem;
  color: var(--gala-muted);
}
.s2e__blank {
  height: 40px;
}
.s2e__cell {
  height: 40px;
  border-radius: 10px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-money);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s2e__cell--on {
  background: var(--gala-tinta);
  color: var(--gala-papel);
  border: 0;
}
.s2e__cell--maybe {
  background: #FDF0CC;
  border: 1.5px dashed var(--gala-araw);
  color: var(--gala-tinta);
}
.s2e__hol {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.4375rem;
  color: var(--gala-jeep);
}

.s2e__legend {
  display: flex;
  gap: 14px;
  padding: 14px 20px 0;
  font-weight: 600;
  font-size: 0.75rem;
}
.s2e__legend-item {
  display: flex;
  gap: 6px;
  align-items: center;
}
.s2e__chip {
  width: 14px;
  height: 14px;
  border-radius: 4px;
  box-sizing: border-box;
  flex: none;
}
.s2e__chip--on    { background: var(--gala-tinta); }
.s2e__chip--maybe {
  background: #FDF0CC;
  border: 1.5px dashed var(--gala-araw);
}

.s2e__hint { margin: 12px 20px 0; }

.s2e__footer {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 12px 20px 22px;
  background: linear-gradient(transparent, var(--gala-papel) 22%);
}
</style>
