"""Read factual metadata without executing contributor scripts."""
import http.client
import ipaddress
import json
import os
import socket
import ssl
import subprocess
from urllib.parse import urljoin, urlsplit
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


def destination(url, resolve):
    if any(char.isspace() or ord(char) < 32 for char in url):
        raise ValueError('Invalid HTTPS URL')
    parts = urlsplit(url)
    if (parts.scheme != 'https' or not parts.hostname or parts.username is not None
            or parts.port not in (None, 443) or '%' in parts.netloc or '\\' in url):
        raise ValueError('Expected a public HTTPS destination on port 443')
    addresses = resolve(parts.hostname, 443, type=socket.SOCK_STREAM)
    for family, _, _, _, address in addresses:
        ip = ipaddress.ip_address(address[0])
        if (not ip.is_global or ip in ipaddress.ip_network('192.0.0.0/24') or ip.is_multicast or ip.is_reserved or
                (ip.version == 6 and (ip.sixtofour or ip.teredo or ip.ipv4_mapped
                                     or ip not in ipaddress.ip_network('2000::/3')))):
            raise ValueError('Blocked non-public destination')
    if not addresses:
        raise ValueError('No destination address')
    return parts, addresses[0][4][0]


def request(parts, address):
    # Pin the checked IP while retaining the original TLS identity and Host header.
    context = ssl.create_default_context()
    conn = http.client.HTTPSConnection(parts.hostname, timeout=6, context=context)
    try:
        raw = socket.create_connection((address, 443), timeout=6)
        conn.sock = context.wrap_socket(raw, server_hostname=parts.hostname)
        path = parts.path or '/'
        conn.request('GET', path + ('?' + parts.query if parts.query else ''))
        response = conn.getresponse()
        return response.status, response.getheader('Location'), response.read(1_000_000)
    finally:
        conn.close()


def report(fields, fetch=request, resolve=socket.getaddrinfo):
    url = fields['url']
    results = ['Submission check · human approval required.']
    try:
        for hop in range(6):
            status, location, body = fetch(*destination(url, resolve))
            results.append('HTTP ' + str(status))
            if status in (301, 302, 303, 307, 308):
                if not location or hop == 5:
                    raise ValueError('Missing redirect location or too many redirects')
                url = urljoin(url, location)
                continue
            if 200 <= status < 300:
                metadata(fields, body.decode('utf-8', errors='replace'))
                source = 'Embedded LearningResource' if fields['format'] == 'HTML' else 'Manual'
                results.append(source + ' title and description present.')
            break
    except TimeoutError:
        results.append('Request timed out.')
    except (OSError, http.client.HTTPException, UnicodeError):
        results.append('Connection or response error.')
    except ValueError as error:
        # Parser exceptions can contain untrusted issue text. Only expose fixed diagnostics.
        reason = str(error)
        safe = ('Expected a public HTTPS destination on port 443', 'Blocked non-public destination',
                'No destination address', 'Missing redirect location or too many redirects',
                'Expected one embedded LearningResource', 'Missing metadata field name',
                'Missing metadata field description')
        results.append(reason if reason in safe else 'Invalid URL or metadata.')
    return ' · '.join(results)


if __name__ == '__main__':
    with open(os.environ['GITHUB_EVENT_PATH'], encoding='utf8') as event:
        issue = json.load(event)['issue']
    parsed = subprocess.run(['node', 'scripts/read-issue.js'], input=issue['body'] or '',
                            text=True, encoding='utf8', capture_output=True)
    message = report(json.loads(parsed.stdout)) if not parsed.returncode else parsed.stdout
    with open('submission-report.txt', 'w', encoding='utf8') as output:
        output.write(message)
