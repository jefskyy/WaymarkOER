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
