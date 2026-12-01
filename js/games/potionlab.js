/**
 * Mirna's Magic Potion Lab (مختبر الجرعات السحرية)
 * Pure Logic Thinking Water Sort Puzzle
 * Integrated Wrapper Module for Mirna's Learning App
 */

const PotionLabGame = (() => {
    let container = null;

    function init() {
        container = document.getElementById('potion-lab-container');
        if (!container) return;

        container.innerHTML = `
            <iframe 
                id="potion-lab-frame" 
                src="mirna_potion_lab.html" 
                style="width: 100%; height: 100%; border: none; border-radius: 24px; box-shadow: 0 10px 40px rgba(0,0,0,0.5);"
                allow="autoplay; fullscreen"
                title="مختبر الجرعات السحرية">
            </iframe>
        `;
    }

    function cleanup() {
        if (container) {
            container.innerHTML = '';
        }
    }

    return {
        init,
        cleanup
    };
})();
