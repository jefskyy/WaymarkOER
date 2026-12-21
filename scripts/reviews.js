// Each group follows docs/rubric.md. Only curator records supply findings.
const criteria = {
  listed: ['https', 'freeWithoutLogin', 'clearOutcome', 'publicContact', 'licenses', 'noTrackingOrAds', 'proofread'],
  classroom: ['statedOutcome', 'reset', 'guidingQuestions', 'screenFit'],
  adoptable: ['adaptable', 'creditAndDate', 'editableSource', 'dependencies'],
  access: ['keyboard', 'contrastAndCues', 'namesAndUpdates', 'motionAndFlashing'],
};

function assess(review) {
  const date = review?.date;
  const valid = review?.human === true && typeof date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)) &&
    new Date(date).toISOString().startsWith(date);

  function passes(keys) {
    const results = keys.map(key => review?.findings?.[key]);
    return valid && results.includes('Pass') &&
      results.every(value => value === 'Pass' || value === 'Not Applicable');
  }

  const listed = passes(criteria.listed);
  const classroom = listed && passes(criteria.classroom);
  const adoptable = classroom && passes(criteria.adoptable);
  return {
    date: valid ? date : null,
    quality: adoptable ? 'Adoptable OER' : classroom ? 'Classroom Ready' : listed ? 'Listed' : null,
    accessVerified: passes(criteria.access)
  };
}

module.exports = { assess, criteria };
