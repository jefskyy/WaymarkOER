import unittest
from scripts.submission import metadata


class Submission(unittest.TestCase):
    def test_html(self):
        html = """<script type="application/ld+json">
        {"@graph":[{"@type":"LearningResource","name":"Beam","description":"Loads"}]}</script>"""
        self.assertEqual(metadata({'format': 'HTML'}, html)['name'], 'Beam')
        with self.assertRaises(ValueError):
            metadata({'format': 'HTML', 'name': 'Override'}, '')

    def test_pdf(self):
        fields = dict(format='PDF', name='Beam', description='Loads')
        self.assertEqual(metadata(fields, '')['description'], 'Loads')
        with self.assertRaisesRegex(ValueError, 'description'):
            metadata(dict(fields, description=' '), '')

class Checks(unittest.TestCase):
    fields = dict(url='https://fixture.invalid/sample', format='PDF', name='Beam', description='Loads')

    def run_check(self, responses, url=None):
        from scripts.submission import report

        def resolve(host, port, **kwargs):
            return [(2, 1, 6, '', ('8.8.8.8' if host == 'fixture.invalid' else host, port))]

        def fetch(parts, address):
            self.assertEqual(address, '8.8.8.8')
            response = responses.pop(0)
            if response == 'timeout':
                raise TimeoutError
            return response

        return report(dict(self.fields, url=url or self.fields['url']), fetch, resolve)

    def test_results(self):
        ok = (200, None, b'')
        self.assertIn('Manual title', self.run_check([ok]))
        self.assertIn('301 · HTTP 200', self.run_check([(301, '/new', b''), ok]))
        self.assertIn('timed out', self.run_check(['timeout']))
        self.assertIn('404', self.run_check([(404, None, b'')]))
        self.fields = dict(self.fields, format='HTML')
        self.assertIn('Expected one embedded', self.run_check([ok]))

    def test_reject_before_connecting(self):
        for url in ['http://fixture.invalid', 'https://127.0.0.1', 'https://[::1]',
                    'https://169.254.169.254', 'https://10.0.0.1', 'https://[::ffff:7f00:1]']:
            for result in [self.run_check([], url), self.run_check([(302, url, b'')])]:
                self.assertIn('public', result)

