/**
 * One quiet sine tone through WebAudio for DopplerLab.astro. It starts only from a press of a button; gain 0,1 at most,
 * fades of about 50 мс, so there are no clicks. (ToneLab.astro of «Звук» keeps its larger version, with overtones,
 * inside its own script, so it cannot be imported.)
 */
const GAIN = 0.1;
const FADE = 0.015; // s, time constant

export const newTone = () => {
	let ctx: AudioContext | null = null;
	let osc: OscillatorNode | null = null;
	let gain: GainNode | null = null;
	return {
		/** Starts the tone of frequency nu, or glides to it when it sounds already. */
		play(nu: number) {
			if (!window.AudioContext) return;
			ctx ??= new AudioContext();
			void ctx.resume();
			if (osc) {
				osc.frequency.setTargetAtTime(nu, ctx.currentTime, 0.03);
				return;
			}
			osc = ctx.createOscillator();
			gain = ctx.createGain();
			gain.gain.value = 0;
			osc.frequency.value = nu;
			osc.connect(gain).connect(ctx.destination);
			osc.start();
			gain.gain.setTargetAtTime(GAIN, ctx.currentTime, FADE);
		},
		stop() {
			if (!ctx || !osc || !gain) return;
			gain.gain.setTargetAtTime(0, ctx.currentTime, FADE);
			osc.stop(ctx.currentTime + 0.12);
			osc = null;
			gain = null;
		},
	};
};
