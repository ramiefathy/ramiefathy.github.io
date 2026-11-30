// Fail-closed ES module loader for the deduplicated 79-finding dermatopathology reference dataset.
let loadAttempt = 0;

async function loadDermData(bustCache = false) {
    loadAttempt += 1;
    const moduleUrl = bustCache
        ? `./dermatopathology-differentials-data-deduplicated.js?retry=${loadAttempt}-${Date.now()}`
        : './dermatopathology-differentials-data-deduplicated.js';
    try {
        const module = await import(moduleUrl);
        const rows = module?.dermDifferentialDataDeduplicated;
        if (!Array.isArray(rows) || rows.length === 0) {
            throw new Error('Dermatopathology reference dataset is empty or malformed.');
        }
        window.dermDifferentialData = rows;
        window.deduplicationSummary = module.deduplicationSummary || null;
        window.dermDataError = null;
    } catch (error) {
        console.error('Failed to load dermatopathology differential data:', error);
        window.dermDifferentialData = [];
        window.dermDataError = error?.message || 'Unable to load reference data.';
    }
    window.dispatchEvent(new Event('dermDataLoaded'));
}

window.reloadDermData = () => loadDermData(true);
loadDermData(false);
