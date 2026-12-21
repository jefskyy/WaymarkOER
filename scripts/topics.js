const { disciplines, topics } = require('../data/topics.json');

for (const [id, topic] of Object.entries(topics)) {
  for (const discipline of topic.disciplines) {
    if (!Object.hasOwn(disciplines, discipline)) {
      throw Error(`Unknown discipline for ${id}: ${discipline}`);
    }
  }
}

function resolveSubjects(tool) {
  if (!Array.isArray(tool.subjects) || !tool.subjects.length) {
    throw Error(`Missing subjects for ${tool.id}`);
  }
  const seen = new Set();
  return tool.subjects.map(pair => {
    const { discipline, topic } = pair ?? {};
    if (typeof topic !== 'string' || !Object.hasOwn(topics, topic)) {
      throw Error(`Unknown topic for ${tool.id}: ${topic}`);
    }
    if (typeof discipline !== 'string' || !Object.hasOwn(disciplines, discipline)) {
      throw Error(`Unknown discipline for ${tool.id}: ${discipline}`);
    }
    const key = discipline + '/' + topic;
    if (!topics[topic].disciplines.includes(discipline)) {
      throw Error(`Unapproved pair for ${tool.id}: ${key}`);
    }
    if (seen.has(key)) throw Error(`Duplicate pair for ${tool.id}: ${key}`);
    seen.add(key);
    return { topic: topics[topic].name, discipline: disciplines[discipline] };
  });
}

module.exports = { resolveSubjects };
