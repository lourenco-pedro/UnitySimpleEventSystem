/* eslint-disable @typescript-eslint/no-unused-vars */
const Tween = {
    AnimateNumber(duration: number, startValue: number, targetValue: number, onFrame: (value : number) => void) {
        const startTime = Date.now();
        const startPosition = startValue;

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const currentValue = startPosition + (targetValue - startPosition) * progress;

            onFrame(currentValue);

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        animate();
    }
};

export default Tween;