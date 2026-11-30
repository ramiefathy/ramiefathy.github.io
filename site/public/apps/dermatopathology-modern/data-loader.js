// Fail-closed ES module loader for the deduplicated 79-finding dermatopathology reference dataset.
async function loadDermData() {
    try {
        const module = await import('./dermatopathology-differentials-data-deduplicated.js');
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

window.reloadDermData = loadDermData;
loadDermData();
