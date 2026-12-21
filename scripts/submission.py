"""Read factual metadata without executing contributor scripts."""
import json
from html.parser import HTMLParser


class Metadata(HTMLParser):
    def __init__(self):
        super().__init__()
        self.capture = False
        self.resources = []

    def handle_starttag(self, tag, attrs):
        self.capture = tag == 'script' and dict(attrs).get('type', '').lower() == 'application/ld+json'

    def handle_endtag(self, tag):
        self.capture = False

    def handle_data(self, data):
        if self.capture:
            try:
                self.collect(json.loads(data))
            except (ValueError, RecursionError):
                pass

    def collect(self, value):
        if isinstance(value, list):
            for item in value:
                self.collect(item)
        elif isinstance(value, dict):
            types = value.get('@type')
            if 'LearningResource' in (types if isinstance(types, list) else [types]):
                self.resources.append(value)
            if '@graph' in value:
                self.collect(value['@graph'])


def metadata(fields, html):
    record = fields
    if fields['format'] == 'HTML':
        parser = Metadata()
        parser.feed(html)
        parser.close()
        if len(parser.resources) != 1:
            raise ValueError('Expected one embedded LearningResource')
        record = parser.resources[0]
    result = {}
    for key in ('name', 'description'):
        if not isinstance(record.get(key), str) or not record[key].strip():
            raise ValueError('Missing metadata field ' + key)
        result[key] = record[key].strip()
    return result
