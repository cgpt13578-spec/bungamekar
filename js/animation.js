import gsap from 'gsap';

/**
 * Orchestrates the 5-scene Tulip Bouquet animation using GSAP:
 *
 * Scene 01 — Batang & Daun Tumbuh   (Stems grow smoothly from base, leaves unfurl, buds emerge)
 * Scene 02 — Proses Mekar           (Tulips bloom one by one, outer tepals then inner tepals)
 * Scene 03 — Buket Mekar Sempurna   (Full luminous tulip bouquet swaying gently)
 * Scene 04 — Kelopak Beterbangan    (3D tulip petals detach & float in the breeze)
 * Scene 05 — Animasi Berulang       (Continuous gentle sway & looping floating petals)
 */
export function createBouquetAnimation({
  bouquet,
  particles,
  onSceneChange = () => {},
  onProgress = () => {},
  onPlayStateChange = () => {},
}) {
  const state = {
    paused: false,
    emission: 0,
    swayIntensity: 0.25,
  };

  let masterTl = null;
  let currentSceneName = '';

  function notifyScene(label) {
    if (currentSceneName !== label) {
      currentSceneName = label;
      onSceneChange(label);
    }
  }

  function buildTimeline() {
    if (masterTl) {
      masterTl.kill();
    }

    bouquet.resetAll();
    particles.reset();
    state.emission = 0;
    state.swayIntensity = 0.25;

    const tl = gsap.timeline({
      paused: true,
      onUpdate: () => {
        onProgress(tl.progress());
      },
      onComplete: () => {
        notifyScene('Scene 05 — Animasi Berulang');
      },
    });

    const tulips = bouquet.tulipsByOrder;

    // =========================================================================
    // SCENE 01 — Batang & Daun Tumbuh (Fast, smooth upward growth from base)
    // =========================================================================
    tl.call(() => notifyScene('Scene 01 — Batang & Daun Tumbuh'), [], 0);

    let latestBudReady = 0;

    tulips.forEach((tulip, idx) => {
      const stemStart = idx * 0.065;
      const stemDuration = 0.85 + (idx % 3) * 0.08;
      const stemProxy = { value: 0 };

      tl.to(
        stemProxy,
        {
          value: 1,
          duration: stemDuration,
          ease: 'power2.out',
          onUpdate: () => {
            tulip.setStemGrowth(stemProxy.value);
          },
        },
        stemStart
      );

      // As stem nears top, closed tulip bud swells quickly & smoothly at the stem tip
      const budStart = stemStart + stemDuration * 0.7;
      const budDuration = 0.48;
      const budProxy = { value: 0 };

      tl.to(
        budProxy,
        {
          value: 1,
          duration: budDuration,
          ease: 'power2.out',
          onUpdate: () => {
            tulip.setBudGrowth(budProxy.value);
          },
        },
        budStart
      );

      latestBudReady = Math.max(latestBudReady, budStart + budDuration);
    });

    // =========================================================================
    // SCENE 02 — Proses Mekar (Snappy staggered blooming one by one)
    // =========================================================================
    const bloomStart = Math.max(0.8, latestBudReady - 0.35);
    tl.call(() => notifyScene('Scene 02 — Proses Mekar'), [], bloomStart);

    tl.to(
      state,
      {
        swayIntensity: 0.9,
        duration: 1.2,
        ease: 'sine.inOut',
      },
      bloomStart
    );

    let latestBloomEnd = bloomStart;

    tulips.forEach((tulip, idx) => {
      const startTime = bloomStart + idx * 0.14 + ((idx * 13) % 4) * 0.02;
      const duration = 1.05 + (idx % 3) * 0.12;
      const bloomProxy = { value: 0 };

      tl.to(
        bloomProxy,
        {
          value: 1,
          duration,
          ease: 'power2.inOut',
          onUpdate: () => {
            tulip.setBloom(bloomProxy.value);
          },
        },
        startTime
      );

      latestBloomEnd = Math.max(latestBloomEnd, startTime + duration);
    });

    // =========================================================================
    // SCENE 03 — Buket Mekar Sempurna
    // =========================================================================
    const showcaseStart = latestBloomEnd + 0.05;
    tl.call(() => notifyScene('Scene 03 — Buket Mekar Sempurna'), [], showcaseStart);

    tl.to(
      state,
      {
        swayIntensity: 1.0,
        duration: 0.6,
        ease: 'sine.inOut',
      },
      showcaseStart
    );

    // =========================================================================
    // SCENE 04 — Kelopak Beterbangan
    // =========================================================================
    const petalsStart = showcaseStart + 0.55;
    tl.call(() => notifyScene('Scene 04 — Kelopak Beterbangan'), [], petalsStart);

    tl.to(
      state,
      {
        emission: 1,
        duration: 1.4,
        ease: 'sine.inOut',
        onUpdate: () => {
          particles.setEmissionStrength(state.emission);
        },
      },
      petalsStart
    );

    tl.to({}, { duration: 0.6 }, petalsStart + 1.4);

    masterTl = tl;
    return tl;
  }

  buildTimeline();

  function play() {
    state.paused = false;
    if (masterTl) masterTl.play();
    onPlayStateChange(true);
  }

  function pause() {
    state.paused = true;
    if (masterTl) masterTl.pause();
    onPlayStateChange(false);
  }

  function replay() {
    state.paused = false;
    buildTimeline();
    masterTl.play(0);
    onPlayStateChange(true);
  }

  return {
    play,
    pause,
    replay,
    isPaused: () => state.paused,
    getSwayIntensity: () => state.swayIntensity,
  };
}
